export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface EmergencyUnit {
  id: string;
  name: string;
  type: 'AMBULANCE' | 'HOSPITAL' | 'FIRST_RESPONDER';
  coordinates: Coordinates;
  distanceInMeters?: number;
  isAvailable: boolean;
}

export interface HospitalItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  coordinates: Coordinates;
  distanceInMeters?: number;
  formattedDistance?: string;
}