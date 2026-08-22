import type { StateStorage } from 'zustand/middleware';

const DATABASE_NAME = 'roamly-database';
const DATABASE_SCHEMA_VERSION = 1;
const TRIPS_STORE = 'trips';
const SAVED_PLACES_STORE = 'saved-places';
const PREFERENCES_STORE = 'preferences';
const METADATA_STORE = 'metadata';
const APP_PREFERENCES_KEY = 'app';
const ZUSTAND_METADATA_KEY = 'zustand';

/** Keep the original key so existing installations can migrate without data loss. */
export const ROAMLY_STORAGE_KEY = 'roamly-store-v1';

type JsonObject = Record<string, unknown>;

type StoredTrip = {
  position: number;
  value: unknown;
};

type StoredSavedPlace = {
  position: number;
  slug: string;
};

type StoredPreferences = {
  key: typeof APP_PREFERENCES_KEY;
  values: JsonObject;
};

type StoredMetadata = {
  key: typeof ZUSTAND_METADATA_KEY;
  formatVersion: 1;
  normalizedFields: string[];
  extraState: JsonObject;
  zustandVersion?: number;
};

type PersistedEnvelope = {
  state: JsonObject;
  version?: number;
};

let databasePromise: Promise<IDBDatabase> | null = null;
const memoryFallback = new Map<string, string>();

function hasOwn(value: JsonObject, key: string) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function canUseIndexedDb() {
  return typeof globalThis !== 'undefined' && 'indexedDB' in globalThis;
}

function openDatabase(): Promise<IDBDatabase> {
  if (!canUseIndexedDb()) {
    return Promise.reject(new Error('IndexedDB is not available in this environment.'));
  }

  if (databasePromise) return databasePromise;

  databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = globalThis.indexedDB.open(DATABASE_NAME, DATABASE_SCHEMA_VERSION);
    let wasBlocked = false;

    request.onupgradeneeded = (event) => {
      const database = request.result;
      const previousVersion = event.oldVersion;

      if (previousVersion < 1) {
        database.createObjectStore(TRIPS_STORE, { keyPath: 'position' });
        database.createObjectStore(SAVED_PLACES_STORE, { keyPath: 'position' });
        database.createObjectStore(PREFERENCES_STORE, { keyPath: 'key' });
        database.createObjectStore(METADATA_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      if (wasBlocked) {
        request.result.close();
        return;
      }

      const database = request.result;
      database.onversionchange = () => {
        database.close();
        databasePromise = null;
      };
      resolve(database);
    };

    request.onerror = () => {
      databasePromise = null;
      reject(request.error ?? new Error('Could not open the Roamly database.'));
    };

    request.onblocked = () => {
      wasBlocked = true;
      databasePromise = null;
      reject(new Error('Opening the Roamly database was blocked by another tab.'));
    };
  });

  return databasePromise;
}

function parseEnvelope(value: string): PersistedEnvelope {
  const parsed: unknown = JSON.parse(value);
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !('state' in parsed) ||
    !parsed.state ||
    typeof parsed.state !== 'object' ||
    Array.isArray(parsed.state)
  ) {
    throw new Error('The persisted Roamly state has an invalid shape.');
  }

  const envelope = parsed as { state: JsonObject; version?: unknown };
  return {
    state: envelope.state,
    ...(typeof envelope.version === 'number' ? { version: envelope.version } : {}),
  };
}

async function readFromDatabase(): Promise<string | null> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      [TRIPS_STORE, SAVED_PLACES_STORE, PREFERENCES_STORE, METADATA_STORE],
      'readonly',
    );
    const tripsRequest = transaction.objectStore(TRIPS_STORE).getAll();
    const savedRequest = transaction.objectStore(SAVED_PLACES_STORE).getAll();
    const preferencesRequest = transaction
      .objectStore(PREFERENCES_STORE)
      .get(APP_PREFERENCES_KEY);
    const metadataRequest = transaction.objectStore(METADATA_STORE).get(ZUSTAND_METADATA_KEY);

    transaction.oncomplete = () => {
      const metadata = metadataRequest.result as StoredMetadata | undefined;
      if (!metadata) {
        resolve(null);
        return;
      }
      if (metadata.formatVersion !== 1) {
        reject(new Error('This Roamly database format is not supported.'));
        return;
      }

      const normalizedFields = new Set(metadata.normalizedFields);
      const state: JsonObject = { ...metadata.extraState };

      if (normalizedFields.has('trips')) {
        state.trips = (tripsRequest.result as StoredTrip[])
          .sort((left, right) => left.position - right.position)
          .map((trip) => trip.value);
      }

      if (normalizedFields.has('saved')) {
        state.saved = (savedRequest.result as StoredSavedPlace[])
          .sort((left, right) => left.position - right.position)
          .map((place) => place.slug);
      }

      const preferences = preferencesRequest.result as StoredPreferences | undefined;
      for (const field of ['accessibilityMode', 'accessNeeds']) {
        if (normalizedFields.has(field) && preferences && hasOwn(preferences.values, field)) {
          state[field] = preferences.values[field];
        }
      }

      resolve(
        JSON.stringify({
          state,
          ...(typeof metadata.zustandVersion === 'number'
            ? { version: metadata.zustandVersion }
            : {}),
        }),
      );
    };

    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Could not read the Roamly database.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Reading the Roamly database was cancelled.'));
  });
}

async function writeToDatabase(value: string): Promise<void> {
  const envelope = parseEnvelope(value);
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      [TRIPS_STORE, SAVED_PLACES_STORE, PREFERENCES_STORE, METADATA_STORE],
      'readwrite',
    );

    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Could not save to the Roamly database.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Saving to the Roamly database was cancelled.'));

    try {
      const tripsStore = transaction.objectStore(TRIPS_STORE);
      const savedStore = transaction.objectStore(SAVED_PLACES_STORE);
      const preferencesStore = transaction.objectStore(PREFERENCES_STORE);
      const metadataStore = transaction.objectStore(METADATA_STORE);
      const normalizedFields: string[] = [];
      const extraState: JsonObject = { ...envelope.state };
      const preferences: JsonObject = {};

      tripsStore.clear();
      savedStore.clear();

      if (Array.isArray(envelope.state.trips)) {
        normalizedFields.push('trips');
        delete extraState.trips;
        envelope.state.trips.forEach((trip, position) => {
          tripsStore.put({ position, value: trip } satisfies StoredTrip);
        });
      }

      if (
        Array.isArray(envelope.state.saved) &&
        envelope.state.saved.every((slug) => typeof slug === 'string')
      ) {
        normalizedFields.push('saved');
        delete extraState.saved;
        envelope.state.saved.forEach((slug, position) => {
          savedStore.put({ position, slug } satisfies StoredSavedPlace);
        });
      }

      for (const field of ['accessibilityMode', 'accessNeeds']) {
        if (hasOwn(envelope.state, field)) {
          normalizedFields.push(field);
          preferences[field] = envelope.state[field];
          delete extraState[field];
        }
      }

      preferencesStore.put({
        key: APP_PREFERENCES_KEY,
        values: preferences,
      } satisfies StoredPreferences);
      metadataStore.put({
        key: ZUSTAND_METADATA_KEY,
        formatVersion: 1,
        normalizedFields,
        extraState,
        ...(typeof envelope.version === 'number' ? { zustandVersion: envelope.version } : {}),
      } satisfies StoredMetadata);
    } catch (error) {
      transaction.abort();
      reject(error);
    }
  });
}

async function removeFromDatabase(): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      [TRIPS_STORE, SAVED_PLACES_STORE, PREFERENCES_STORE, METADATA_STORE],
      'readwrite',
    );

    transaction.objectStore(TRIPS_STORE).clear();
    transaction.objectStore(SAVED_PLACES_STORE).clear();
    transaction.objectStore(PREFERENCES_STORE).clear();
    transaction.objectStore(METADATA_STORE).clear();
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Could not clear the Roamly database.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Clearing the Roamly database was cancelled.'));
  });
}

function readFallbackValue(key: string): string | null {
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage.getItem(key) ?? memoryFallback.get(key) ?? null;
    }
  } catch {
    // Some privacy modes expose localStorage but throw when it is accessed.
  }

  return memoryFallback.get(key) ?? null;
}

function writeFallbackValue(key: string, value: string) {
  memoryFallback.set(key, value);
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      globalThis.localStorage.setItem(key, value);
    }
  } catch {
    // The in-memory copy keeps the current session usable when storage is blocked.
  }
}

function removeFallbackValue(key: string) {
  memoryFallback.delete(key);
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      globalThis.localStorage.removeItem(key);
    }
  } catch {
    // The compatibility store is already unavailable, so nothing else is needed.
  }
}

/**
 * IndexedDB-backed Zustand storage with an atomic localStorage migration.
 *
 * A remaining localStorage value is treated as newer fallback data: it is
 * committed to IndexedDB before being removed. This also performs the one-time
 * migration for existing `roamly-store-v1` installations.
 */
export const roamlyDatabaseStorage: StateStorage<Promise<void>> = {
  async getItem(key) {
    const fallbackValue = readFallbackValue(key);
    if (fallbackValue !== null) {
      try {
        parseEnvelope(fallbackValue);
      } catch {
        // Ignore a corrupt legacy value without destroying it or blocking startup.
        return null;
      }

      try {
        await writeToDatabase(fallbackValue);
        removeFallbackValue(key);
      } catch {
        // Keep the fallback copy until a future launch can complete migration.
      }
      return fallbackValue;
    }

    try {
      return await readFromDatabase();
    } catch {
      return null;
    }
  },

  async setItem(key, value) {
    try {
      await writeToDatabase(value);
      removeFallbackValue(key);
    } catch {
      writeFallbackValue(key, value);
    }
  },

  async removeItem(key) {
    try {
      await removeFromDatabase();
    } catch {
      // Clearing the compatibility copy still gives blocked WebViews a reset path.
    }
    removeFallbackValue(key);
  },
};
