export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UserRole = 'user' | 'donor' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: UserRole;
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
