export interface EmergencyContact {
  id?: string;
  _id?: string;
  name: string;
  mobile: string;
  relationship?: string;
  email?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SosContactsData {
  contacts: EmergencyContact[];
  canAddMore?: boolean;
  sosStatus?: 'incomplete' | 'complete' | string;
  relationships?: string[];
}

export interface AddEmergencyContactPayload {
  name: string;
  mobile: string;
  relationship?: string;
  email?: string;
}

export interface UpdateEmergencyContactPayload {
  name?: string;
  mobile?: string;
  relationship?: string;
  email?: string;
}

export interface SosHelplineData {
  title?: string;
  number: string;
  description?: string;
}

export interface TriggerSosPayload {
  latitude?: number;
  longitude?: number;
  message?: string;
}

export interface TriggerSosData {
  contactsAlerted?: number;
  helpline?: SosHelplineData | string;
  alreadyActive?: boolean;
  message?: string;
  name?: string;
  mobile?: string;
  contacts?: EmergencyContact[];
  smsEnabled?: boolean;
}

