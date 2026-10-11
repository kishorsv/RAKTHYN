export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UserRole = 'user' | 'donor' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: UserRole;
  preferredLanguage?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DonorProfile {
  id: string;
  userId: string;
  fullName: string;
  bloodGroup: BloodGroup;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  phone: string;
  maskedPhone?: string;
  email?: string;
  city: string;
  state: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  isAvailable: boolean;
  lastDonationDate?: string;
  donationCount?: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt?: string;
  distanceKm?: number;
}

export type UrgencyLevel = 'Critical' | 'Urgent' | 'Standard';

export type EmergencyStatus = 'active' | 'in_progress' | 'fulfilled' | 'cancelled';

export interface EmergencyRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterPhone: string;
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  hospitalName: string;
  hospitalAddress?: string;
  city: string;
  state?: string;
  urgencyLevel?: UrgencyLevel;
  reason?: string;
  status: EmergencyStatus;
  fulfilledAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export type ContactRequestStatus = 'pending' | 'accepted' | 'declined';

export interface ContactRequest {
  id: string;
  requesterId: string;
  requesterName?: string;
  requesterPhone?: string;
  donorId: string;
  donorUserId: string;
  reason?: string;
  status: ContactRequestStatus;
  responseNote?: string;
  createdAt: string;
  updatedAt?: string;
  donorName?: string;
  donorBloodGroup?: BloodGroup;
  donorPhone?: string; // revealed upon status === 'accepted'
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'emergency' | 'contact_request' | 'system' | 'verification';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorEmail?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: string;
  timestamp: string;
}

export interface BloodCompatibility {
  give: BloodGroup[];
  receive: BloodGroup[];
}

export const BLOOD_COMPATIBILITY: Record<BloodGroup, BloodCompatibility> = {
  'O-': {
    give: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // Universal donor
    receive: ['O-'],
  },
  'O+': {
    give: ['O+', 'A+', 'B+', 'AB+'],
    receive: ['O+', 'O-'],
  },
  'A-': {
    give: ['A+', 'A-', 'AB+', 'AB-'],
    receive: ['A-', 'O-'],
  },
  'A+': {
    give: ['A+', 'AB+'],
    receive: ['A+', 'A-', 'O+', 'O-'],
  },
  'B-': {
    give: ['B+', 'B-', 'AB+', 'AB-'],
    receive: ['B-', 'O-'],
  },
  'B+': {
    give: ['B+', 'AB+'],
    receive: ['B+', 'B-', 'O+', 'O-'],
  },
  'AB-': {
    give: ['AB+', 'AB-'],
    receive: ['AB-', 'A-', 'B-', 'O-'],
  },
  'AB+': {
    give: ['AB+'],
    receive: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // Universal recipient
  },
};

export const ALL_BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Healthcare & Hospital Discovery Types
export type HospitalCategory =
  | 'Government'
  | 'Public'
  | 'Private'
  | 'Charitable'
  | 'Teaching / Medical College'
  | 'Multispecialty'
  | 'Specialty';

export type HospitalOwnership =
  | 'Government / Public'
  | 'Autonomous Central Institute'
  | 'Private / Corporate'
  | 'Charitable Trust / NGO';

export type HospitalFacility =
  | '24x7 Emergency'
  | 'ICU'
  | 'Blood Bank'
  | 'Ambulance'
  | 'Maternity & Neonatal'
  | 'Pediatrics'
  | 'Dialysis Unit'
  | 'Laboratory'
  | 'Pharmacy'
  | 'Radiology / CT / MRI'
  | 'Cardiac Catheterization Lab'
  | 'Organ Transplant';

export type HospitalSpecialty =
  | 'Cardiology'
  | 'Neurology & Neurosurgery'
  | 'Orthopedics'
  | 'Oncology'
  | 'Nephrology'
  | 'Gastroenterology'
  | 'Pediatrics'
  | 'Trauma & Emergency Care'
  | 'Pulmonology'
  | 'Obstetrics & Gynecology'
  | 'Urology'
  | 'General Surgery'
  | 'Organ Transplant'
  | 'Hematology';

export type VerificationStatus =
  | 'Verified'
  | 'Provider-sourced'
  | 'Community-reported'
  | 'Pending Verification';

export interface Hospital {
  id: string;
  name: string;
  category: HospitalCategory;
  ownership: HospitalOwnership;
  state: string;
  district: string;
  city: string;
  pincode: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  emergencyPhone: string;
  website?: string;
  email?: string;
  whatsapp?: string;
  isWhatsappVerified?: boolean;
  rating?: number;
  reviewCount?: number;
  googlePlaceId?: string;
  mapsUrl?: string;
  hasBloodBank: boolean;
  bloodBankId?: string;
  facilities: HospitalFacility[];
  specialties: HospitalSpecialty[];
  bedCount?: number;
  icuBeds?: number;
  emergency24x7: boolean;
  schemesSupported: string[];
  verificationStatus: VerificationStatus;
  verifiedAt: string;
  dataSource: string;
  openingHours?: string;
  distanceKm?: number;
}

export type BloodStockStatus = 'Available' | 'Low Stock' | 'Critical Need' | 'Call to Confirm' | 'Unknown';

export type BloodComponentType =
  | 'Whole Blood'
  | 'Packed Red Blood Cells'
  | 'Platelets'
  | 'Fresh Frozen Plasma'
  | 'Cryoprecipitate';

export interface BloodStockItem {
  status: BloodStockStatus;
  lastUpdated: string;
  unitsEstimate?: number;
}

export interface BloodBank {
  id: string;
  name: string;
  hospitalId?: string;
  hospitalName?: string;
  category: 'Government' | 'Private' | 'Red Cross' | 'Charitable Trust';
  state: string;
  district: string;
  city: string;
  pincode: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  emergencyPhone: string;
  email?: string;
  whatsapp?: string;
  isWhatsappVerified?: boolean;
  licenseNumber?: string;
  operatingHours: string;
  hasApheresis: boolean;
  componentsSupported: BloodComponentType[];
  stockAvailability: Record<BloodGroup, BloodStockItem>;
  verificationStatus: VerificationStatus;
  verifiedAt: string;
  dataSource: string;
  distanceKm?: number;
}

export interface HospitalChangeReport {
  id: string;
  hospitalId: string;
  hospitalName: string;
  userId?: string;
  reporterName: string;
  reporterPhone: string;
  issueType: 'Incorrect Phone' | 'Incorrect Address' | 'Closed Facility' | 'Wrong Blood Bank Status' | 'Other';
  details: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export interface HospitalReview {
  id: string;
  hospitalId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  feedback: string;
  createdAt: string;
}

export interface HospitalAppointment {
  id: string;
  hospitalId: string;
  hospitalName: string;
  userId: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  appointmentType: 'Blood Donation Consultation' | 'Blood Component Pickup' | 'Health Checkup' | 'Plasma Donation' | 'General Consultation';
  appointmentDate: string;
  timeSlot: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  createdAt: string;
}



