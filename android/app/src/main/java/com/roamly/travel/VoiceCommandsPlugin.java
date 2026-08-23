package com.roamly.travel;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.ArrayList;
import java.util.Locale;
import java.util.UUID;

@CapacitorPlugin(
    name = "VoiceCommands",
    permissions = {
        @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = VoiceCommandsPlugin.MICROPHONE_PERMISSION)
    }
)
public class VoiceCommandsPlugin extends Plugin {
    static final String MICROPHONE_PERMISSION = "microphone";

    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    private SpeechRecognizer speechRecognizer;
    private PluginCall activeRecognitionCall;
    private PluginCall pendingPermissionCall;

    private TextToSpeech textToSpeech;
    private PluginCall activeSpeakCall;
    private String activeUtteranceId;
    private boolean ttsInitializing;

    /**
     * Listens for one utterance and resolves with Android's ordered matches.
     * This deliberately does not restart itself or listen in the background.
     */
    @PluginMethod
    public void startListening(PluginCall call) {
        if (getPermissionState(MICROPHONE_PERMISSION) != PermissionState.GRANTED) {
            if (pendingPermissionCall != null) {
                call.reject("A microphone permission request is already in progress.", "permission_request_in_progress");
                return;
            }

            pendingPermissionCall = call;
            requestPermissionForAlias(MICROPHONE_PERMISSION, call, "microphonePermissionResult");
            return;
        }

        runOnMainThread(() -> beginListening(call));
    }

    @PermissionCallback
    private void microphonePermissionResult(PluginCall call) {
        if (call == null || call != pendingPermissionCall) {
            return;
        }

        pendingPermissionCall = null;
        if (getPermissionState(MICROPHONE_PERMISSION) != PermissionState.GRANTED) {
            call.reject("Microphone permission is required for voice commands.", "permission_denied");
            return;
        }

        runOnMainThread(() -> beginListening(call));
    }

    private void beginListening(PluginCall call) {
        if (activeRecognitionCall != null || speechRecognizer != null) {
            call.reject("Voice recognition is already listening.", "recognition_in_progress");
            return;
        }

        if (activeSpeakCall != null) {
            call.reject("Wait for the spoken prompt to finish before listening.", "speech_in_progress");
            return;
        }

        if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
            call.reject("No speech recognition service is available on this device.", "recognizer_unavailable");
            return;
        }

        try {
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(getContext().getApplicationContext());
            activeRecognitionCall = call;
            speechRecognizer.setRecognitionListener(new OneShotRecognitionListener());

            String language = normalizeLanguageTag(call.getString("language", Locale.getDefault().toLanguageTag()));
            Integer requestedMaxResults = call.getInt("maxResults", 3);
            int maxResults = Math.max(1, Math.min(requestedMaxResults == null ? 3 : requestedMaxResults, 5));

            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, maxResults);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
            intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
            speechRecognizer.startListening(intent);
        } catch (RuntimeException exception) {
            cleanupRecognizer();
            activeRecognitionCall = null;
            call.reject("Could not start Android voice recognition.", "recognizer_start_failed", exception);
        }
    }

    @PluginMethod
    public void stopListening(PluginCall call) {
        runOnMainThread(() -> {
            if (pendingPermissionCall != null) {
                PluginCall pendingCall = pendingPermissionCall;
                pendingPermissionCall = null;
                pendingCall.reject("Voice recognition was stopped.", "cancelled");
            }

            rejectActiveRecognition("Voice recognition was stopped.", "cancelled");
            stopActiveSpeech("The spoken prompt was stopped.", "speech_cancelled");

            JSObject result = new JSObject();
            result.put("stopped", true);
            call.resolve(result);
        });
    }

    /**
     * Speaks a short prompt and resolves after the utterance completes.
     */
    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");
        if (text == null || text.trim().isEmpty()) {
            call.reject("Text is required.", "invalid_text");
            return;
        }
        if (text.length() > TextToSpeech.getMaxSpeechInputLength()) {
            call.reject("Text is too long for Android text-to-speech.", "text_too_long");
            return;
        }

        runOnMainThread(() -> beginSpeaking(call));
    }

    private void beginSpeaking(PluginCall call) {
        if (activeSpeakCall != null) {
            call.reject("A spoken prompt is already in progress.", "speech_in_progress");
            return;
        }
        if (activeRecognitionCall != null || speechRecognizer != null) {
            call.reject("Stop voice recognition before playing a spoken prompt.", "recognition_in_progress");
            return;
        }

        activeSpeakCall = call;
        if (textToSpeech != null) {
            speakWithInitializedEngine(call);
            return;
        }

        ttsInitializing = true;
        try {
            textToSpeech = new TextToSpeech(
                getContext().getApplicationContext(),
                status -> runOnMainThread(() -> handleTtsInitialized(status))
            );
        } catch (RuntimeException exception) {
            ttsInitializing = false;
            textToSpeech = null;
            rejectActiveSpeech("Could not initialize Android text-to-speech.", "tts_initialization_failed", exception);
        }
    }

    private void handleTtsInitialized(int status) {
        ttsInitializing = false;
        if (status != TextToSpeech.SUCCESS || textToSpeech == null) {
            rejectActiveSpeech("Android text-to-speech is unavailable.", "tts_unavailable", null);
            shutdownTtsEngine();
            return;
        }

        textToSpeech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {}

            @Override
            public void onDone(String utteranceId) {
                runOnMainThread(() -> finishSpeech(utteranceId));
            }

            @Override
            @SuppressWarnings("deprecation")
            public void onError(String utteranceId) {
                runOnMainThread(() -> failSpeech(utteranceId));
            }

            @Override
            public void onError(String utteranceId, int errorCode) {
                runOnMainThread(() -> failSpeech(utteranceId));
            }

            @Override
            public void onStop(String utteranceId, boolean interrupted) {
                runOnMainThread(() -> {
                    if (utteranceId != null && utteranceId.equals(activeUtteranceId)) {
                        rejectActiveSpeech("The spoken prompt was stopped.", "speech_cancelled", null);
                    }
                });
            }
        });

        if (activeSpeakCall != null) {
            speakWithInitializedEngine(activeSpeakCall);
        }
    }

    private void speakWithInitializedEngine(PluginCall call) {
        if (textToSpeech == null || call != activeSpeakCall) {
            return;
        }

        String language = normalizeLanguageTag(call.getString("language", Locale.getDefault().toLanguageTag()));
        int languageResult = textToSpeech.setLanguage(Locale.forLanguageTag(language));
        if (languageResult == TextToSpeech.LANG_MISSING_DATA || languageResult == TextToSpeech.LANG_NOT_SUPPORTED) {
            rejectActiveSpeech("The requested text-to-speech language is not available.", "tts_language_unavailable", null);
            return;
        }

        activeUtteranceId = UUID.randomUUID().toString();
        Bundle parameters = new Bundle();
        int result = textToSpeech.speak(
            call.getString("text", ""),
            TextToSpeech.QUEUE_FLUSH,
            parameters,
            activeUtteranceId
        );
        if (result == TextToSpeech.ERROR) {
            rejectActiveSpeech("Android could not play the spoken prompt.", "tts_speak_failed", null);
        }
    }

    private void finishSpeech(String utteranceId) {
        if (activeSpeakCall == null || utteranceId == null || !utteranceId.equals(activeUtteranceId)) {
            return;
        }

        PluginCall call = activeSpeakCall;
        activeSpeakCall = null;
        activeUtteranceId = null;

        JSObject result = new JSObject();
        result.put("completed", true);
        call.resolve(result);
    }

    private void failSpeech(String utteranceId) {
        if (utteranceId != null && utteranceId.equals(activeUtteranceId)) {
            rejectActiveSpeech("Android could not finish the spoken prompt.", "tts_speak_failed", null);
        }
    }

    private void resolveRecognition(ArrayList<String> matches) {
        PluginCall call = activeRecognitionCall;
        activeRecognitionCall = null;
        cleanupRecognizer();
        if (call == null) {
            return;
        }

        if (matches == null || matches.isEmpty()) {
            call.reject("No speech was recognized.", "no_match");
            return;
        }

        JSObject result = new JSObject();
        result.put("matches", new JSArray(matches));
        call.resolve(result);
    }

    private void rejectRecognitionError(int error) {
        String code;
        String message;
        switch (error) {
            case SpeechRecognizer.ERROR_AUDIO:
                code = "audio_error";
                message = "The microphone could not record audio.";
                break;
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                code = "permission_denied";
                message = "Microphone permission is required for voice commands.";
                break;
            case SpeechRecognizer.ERROR_NETWORK:
                code = "network_error";
                message = "Speech recognition could not reach the network.";
                break;
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                code = "network_timeout";
                message = "Speech recognition timed out while using the network.";
                break;
            case SpeechRecognizer.ERROR_NO_MATCH:
                code = "no_match";
                message = "No speech was recognized. Please try again.";
                break;
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                code = "recognizer_busy";
                message = "Android speech recognition is busy. Please try again.";
                break;
            case SpeechRecognizer.ERROR_SERVER:
                code = "server_error";
                message = "The speech recognition service returned an error.";
                break;
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                code = "speech_timeout";
                message = "No speech was heard. Please try again.";
                break;
            case SpeechRecognizer.ERROR_TOO_MANY_REQUESTS:
                code = "too_many_requests";
                message = "Too many speech requests were made. Please wait and try again.";
                break;
            case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
                code = "language_not_supported";
                message = "The requested speech recognition language is not supported.";
                break;
            case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:
                code = "language_unavailable";
                message = "The requested speech recognition language is unavailable.";
                break;
            case SpeechRecognizer.ERROR_SERVER_DISCONNECTED:
                code = "server_disconnected";
                message = "The speech recognition service disconnected.";
                break;
            case SpeechRecognizer.ERROR_CLIENT:
            default:
                code = "recognition_error";
                message = "Android could not complete voice recognition.";
                break;
        }

        rejectActiveRecognition(message, code);
    }

    private void rejectActiveRecognition(String message, String code) {
        PluginCall call = activeRecognitionCall;
        activeRecognitionCall = null;
        cleanupRecognizer();
        if (call != null) {
            call.reject(message, code);
        }
    }

    private void cleanupRecognizer() {
        SpeechRecognizer recognizer = speechRecognizer;
        speechRecognizer = null;
        if (recognizer == null) {
            return;
        }

        try {
            recognizer.setRecognitionListener(null);
            recognizer.cancel();
        } catch (RuntimeException ignored) {
            // The service may already be disconnected; destroy still releases local resources.
        }
        try {
            recognizer.destroy();
        } catch (RuntimeException ignored) {
            // Nothing else can be released if Android has already torn the recognizer down.
        }
    }

    private void rejectActiveSpeech(String message, String code, Exception exception) {
        PluginCall call = activeSpeakCall;
        activeSpeakCall = null;
        activeUtteranceId = null;
        if (call == null) {
            return;
        }

        if (exception == null) {
            call.reject(message, code);
        } else {
            call.reject(message, code, exception);
        }
    }

    private void stopActiveSpeech(String message, String code) {
        PluginCall call = activeSpeakCall;
        activeSpeakCall = null;
        activeUtteranceId = null;
        if (textToSpeech != null) {
            textToSpeech.stop();
        }
        if (call != null) {
            call.reject(message, code);
        }
    }

    private void shutdownTtsEngine() {
        ttsInitializing = false;
        TextToSpeech engine = textToSpeech;
        textToSpeech = null;
        if (engine != null) {
            engine.stop();
            engine.shutdown();
        }
    }

    private String normalizeLanguageTag(String language) {
        if (language == null || language.trim().isEmpty()) {
            return Locale.getDefault().toLanguageTag();
        }
        return language.trim().replace('_', '-');
    }

    private void runOnMainThread(Runnable runnable) {
        if (Looper.myLooper() == Looper.getMainLooper()) {
            runnable.run();
        } else {
            mainHandler.post(runnable);
        }
    }

    @Override
    protected void handleOnStop() {
        super.handleOnStop();
        rejectActiveRecognition("Voice recognition stopped because Roamly left the foreground.", "app_in_background");
        stopActiveSpeech("The spoken prompt stopped because Roamly left the foreground.", "app_in_background");
    }

    @Override
    protected void handleOnDestroy() {
        pendingPermissionCall = null;
        activeRecognitionCall = null;
        cleanupRecognizer();
        activeSpeakCall = null;
        activeUtteranceId = null;
        shutdownTtsEngine();
        mainHandler.removeCallbacksAndMessages(null);
        super.handleOnDestroy();
    }

    private final class OneShotRecognitionListener implements RecognitionListener {
        @Override
        public void onReadyForSpeech(Bundle params) {}

        @Override
        public void onBeginningOfSpeech() {}

        @Override
        public void onRmsChanged(float rmsdB) {}

        @Override
        public void onBufferReceived(byte[] buffer) {}

        @Override
        public void onEndOfSpeech() {}

        @Override
        public void onError(int error) {
            runOnMainThread(() -> rejectRecognitionError(error));
        }

        @Override
        public void onResults(Bundle results) {
            ArrayList<String> matches = results == null
                ? null
                : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            runOnMainThread(() -> resolveRecognition(matches));
        }

        @Override
        public void onPartialResults(Bundle partialResults) {}

        @Override
        public void onEvent(int eventType, Bundle params) {}
    }
}
