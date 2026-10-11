export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Bombay (hh)';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  role: 'donor' | 'patient' | 'doctor' | 'hospital' | 'admin';
  createdAt?: string;
  isVerified?: boolean;
}

export interface Donor {
  id: string;
  userId?: string;
  name: string;
  bloodGroup: BloodGroup;
  age: number;
  gender: 'male' | 'female' | 'other';
  weight: number;
  city: string;
  district: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  lastDonationDate?: string;
  totalDonations: number;
  isAvailable: boolean;
  isVerified: boolean;
  emergencyDonor: boolean;
  badge: 'Bronze' | 'Silver' | 'Gold' | 'Lifesaver Legend';
  registeredAt: string;
}

export interface Hospital {
  id: string;
  name: string;
  category: string;
  ownership: string;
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
  rating: number;
  reviewCount: number;
  mapsUrl: string;
  hasBloodBank: boolean;
  bloodBankId?: string;
  facilities: string[];
  specialties: string[];
  bedCount: number;
  icuBeds: number;
  emergency24x7: boolean;
  schemesSupported: string[];
  verificationStatus: 'Verified' | 'Pending' | 'Partner';
  openingHours: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  hospitalAffiliation: string;
  city: string;
  state: string;
  experienceYears: number;
  registrationNumber: string;
  consultationTimings: string;
  phone: string;
  email: string;
  isVerified: boolean;
  languages: string[];
  rating: number;
  availableDays: string[];
}

export interface EmergencyRequest {
  id: string;
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  hospitalName: string;
  hospitalAddress: string;
  city: string;
  state: string;
  urgency: 'Immediate' | 'Within 2 Hours' | 'Within 6 Hours' | 'Today';
  attendantName: string;
  attendantPhone: string;
  medicalReason?: string;
  status: 'Urgent' | 'In Progress' | 'Fulfilled' | 'Closed';
  createdAt: string;
  createdBy?: string;
  donorResponses?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'emergency' | 'verification' | 'system' | 'reminder';
  createdAt: string;
  isRead: boolean;
  bloodGroup?: BloodGroup;
  city?: string;
  link?: string;
}

export type PageView =
  | 'home'
  | 'about'
  | 'find-donors'
  | 'hospitals'
  | 'find-doctors'
  | 'emergency'
  | 'ai-assistant'
  | 'resources'
  | 'how-it-works'
  | 'register-donor'
  | 'dashboard'
  | 'profile'
  | 'notifications'
  | 'admin'
  | 'login'
  | 'register';
