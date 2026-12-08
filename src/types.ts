export type UserRole = 'admin' | 'staff' | 'customer';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export type PropertyEstate = 'Ziy Estate' | 'Amariya Estate';

export type PropertyCategory = 
  | 'Semi-Detached Terrace (Luxury)'
  | 'Semi-Detached Terrace (Legendary)'
  | 'Semi-Detached Terrace (Premium)'
  | 'Luxury Apartments'
  | 'Shops';

export type PropertyStatus = 'available' | 'pending' | 'sold';

export interface BuildingType {
  name: string;
  size?: string;
  description: string;
}

export interface Estate {
  id: string;
  name: string;
  description: string;
  location: string;
  image: string;
  images?: string[];
  features: string[];
  amenities?: string[];
  locationDescription?: string;
  nearbyLandmarks?: string[];
  buildingIntro?: string;
  buildingTypes?: BuildingType[];
  brochureUrl?: string;
  totalUnits: number;
  status: string;
}

export interface Property {
  id: string;
  title: string;
  estate: PropertyEstate;
  category: PropertyCategory;
  bedrooms: number;
  description: string;
  location: string;
  images: string[];
  price: number;
  status: PropertyStatus;
  totalUnits?: number;
  soldUnits?: number;
  features: string[];
  createdAt: string;
}

export type ApplicationStatus = 'pending' | 'verified' | 'approved' | 'rejected';
export type PaymentPlan = '100% payment' | 'Installment';

export interface Application {
  id: string;
  applicationNumber: string;
  userId: string;
  propertyId: string;
  paymentPlan: PaymentPlan;
  status: ApplicationStatus;
  personalInfo: {
    fullName: string;
    gender: string;
    stateOfOrigin: string;
    residentialAddress: string;
    mobileNumber: string;
    email: string;
  };
  createdAt: string;
}

export interface Payment {
  id: string;
  applicationId: string;
  amount: number;
  paymentDate: string;
  proofUrl: string;
  status: 'pending' | 'verified' | 'failed';
}
