import { AccessNeed, ChecklistItem } from './types';

const internationalChecklist: ChecklistItem[] = [
  { id: 'entry-passport', category: 'Entry documents', label: 'Check passport validity and blank-page requirements', completed: false },
  { id: 'entry-visa', category: 'Entry documents', label: 'Check visa, ETA, transit and official entry requirements', completed: false },
  { id: 'entry-copies', category: 'Entry documents', label: 'Save offline and separate copies of bookings and important documents', completed: false },
  { id: 'money-exchange', category: 'Money & payments', label: 'Add a bank, authorised money exchange or ATM as an arrival stop', completed: false },
  { id: 'money-cards', category: 'Money & payments', label: 'Check overseas card activation, fees, limits and a backup payment method', completed: false },
  { id: 'insurance-cover', category: 'Insurance', label: 'Confirm travel, medical, evacuation and activity coverage', completed: false },
  { id: 'connectivity', category: 'Connectivity', label: 'Choose roaming, eSIM or local SIM and download offline maps', completed: false },
  { id: 'arrival-transfer', category: 'Arrival & transport', label: 'Plan the airport or station transfer and save a backup route', completed: false },
  { id: 'health-medicine', category: 'Health & safety', label: 'Check health guidance and medicine rules; carry prescriptions if needed', completed: false },
  { id: 'emergency-contacts', category: 'Health & safety', label: 'Save local emergency, embassy, insurer and bank contacts offline', completed: false },
];

export function createInternationalChecklist(accessNeeds: AccessNeed[] = []) {
  const items = internationalChecklist.map((item) => ({ ...item }));
  if (accessNeeds.length) {
    items.push(
      { id: 'access-assistance', category: 'Accessibility', label: 'Request and confirm accessibility assistance with each travel provider', completed: false },
      { id: 'access-equipment', category: 'Accessibility', label: 'Confirm accessible rooms, transfers and assistive-equipment arrangements', completed: false },
    );
  }
  return items;
}
