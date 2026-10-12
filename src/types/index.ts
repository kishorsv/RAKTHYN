export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Bombay (hh)';

export type UserRole = 'user' | 'donor' | 'admin' | 'patient' | 'doctor';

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
  displayName?: string;
  preferredLanguage?: string;
  bloodGroup: BloodGroup;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other' | string;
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

export type UrgencyLevel = 'Critical' | 'Urgent' | 'Standard' | string;

export type EmergencyStatus = 'active' | 'in_progress' | 'fulfilled' | 'cancelled' | 'Urgent' | 'In Progress' | 'Fulfilled' | string;

export interface EmergencyRequest {
  id: string;
  requesterId?: string;
  requesterName?: string;
  requesterPhone?: string;
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  hospitalName: string;
  hospitalAddress?: string;
  city: string;
  state?: string;
  urgencyLevel?: UrgencyLevel;
  urgency?: UrgencyLevel;
  attendantName?: string;
  attendantPhone?: string;
  medicalReason?: string;
  reason?: string;
  status: EmergencyStatus;
  donorResponses?: number | any[];
  createdBy?: string;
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
  'Bombay (hh)': {
    give: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Bombay (hh)'],
    receive: ['Bombay (hh)'],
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
  | 'Specialty'
  | string;

export type HospitalOwnership =
  | 'Government / Public'
  | 'Autonomous Central Institute'
  | 'Private / Corporate'
  | 'Charitable Trust / NGO'
  | string;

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
  | 'Organ Transplant'
  | string;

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
  | 'Hematology'
  | string;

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
  verificationStatus: VerificationStatus | string;
  verifiedAt?: string;
  dataSource?: string;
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
  stockAvailability: Partial<Record<BloodGroup, BloodStockItem>>;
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

export type DoctorSpecialty =
  | 'General Medicine'
  | 'Pediatrics'
  | 'Dermatology'
  | 'Cardiology'
  | 'Orthopedics'
  | 'Gynecology'
  | 'Ophthalmology'
  | 'ENT'
  | 'Dentistry'
  | 'Hematology'
  | 'Nephrology'
  | 'Neurology'
  | 'Oncology'
  | 'Other'
  | string;

export interface Doctor {
  id: string;
  name: string;
  specialty: DoctorSpecialty;
  qualifications?: string;
  registrationNumber?: string;
  clinicOrHospital?: string;
  hospitalAffiliation?: string;
  rating?: number;
  consultationTimings?: string;
  languages?: string[];
  address?: string;
  city: string;
  state: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  emergencyPhone?: string;
  email?: string;
  website?: string;
  bookingUrl?: string;
  isVerified?: boolean;
  verificationSource?: string;
  lastVerifiedAt?: string;
  experienceYears?: number;
  consultationFee?: number;
  availableDays?: string[];
  distanceKm?: number;
  sourceType?: 'verified_directory' | 'places_discovery' | string;
}

export interface DoctorContactEnquiry {
  id: string;
  doctorId: string;
  doctorName: string;
  userId?: string;
  senderName: string;
  senderPhone: string;
  senderEmail?: string;
  message: string;
  preferredDate?: string;
  createdAt: string;
  status: 'Pending' | 'Delivered';
}

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  preferredLanguage?: string;
  phoneNumber?: string;
  role: 'donor' | 'patient' | 'admin' | 'doctor';
  isVerified?: boolean;
  emailVerified?: boolean;
  photoURL?: string;
}

export interface Donor {
  id: string;
  userId?: string;
  name: string;
  fullName?: string;
  displayName?: string;
  preferredLanguage?: string;
  bloodGroup: BloodGroup;
  age: number;
  gender: string;
  weight?: number;
  city: string;
  district?: string;
  state: string;
  pincode?: string;
  phone: string;
  email?: string;
  lastDonationDate?: string;
  totalDonations?: number;
  donationCount?: number;
  isAvailable: boolean;
  isVerified?: boolean;
  emergencyDonor?: boolean;
  badge?: string;
  registeredAt?: string;
  distance?: number;
}

export type PageView =
  | 'home'
  | 'find-donors'
  | 'register-donor'
  | 'emergency'
  | 'hospitals'
  | 'find-doctors'
  | 'how-it-works'
  | 'about'
  | 'ai'
  | 'ai-assistant'
  | 'dashboard'
  | 'admin'
  | 'notifications'
  | 'login'
  | 'register';





