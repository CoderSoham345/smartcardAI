export type UserRole =
  | 'Super Admin'
  | 'Organization Admin'
  | 'HR Manager'
  | 'Security Officer'
  | 'Card Verification Officer'
  | 'Auditor'
  | 'Employee'
  | 'Student'
  | 'Visitor';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  employeeOrStudentId?: string;
  department?: string;
  role: UserRole;
  accountStatus: 'Active' | 'Suspended' | 'Pending Verification';
  profilePictureUrl: string;
  lastLogin: string;
  createdAt: string;
  devices: DeviceInfo[];
  loginHistory: LoginHistoryEntry[];
}

export interface DeviceInfo {
  id: string;
  name: string;
  ip: string;
  browser: string;
  location: string;
  lastUsed: string;
}

export interface LoginHistoryEntry {
  id: string;
  timestamp: string;
  ipAddress: string;
  device: string;
  browser: string;
  location: string;
  status: 'SUCCESS' | 'FAILED_PASSWORD' | 'MFA_PENDING' | 'BLOCKED';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  module: 'AUTH' | 'VERIFICATION' | 'ORGANIZATION' | 'USER_MANAGEMENT' | 'SYSTEM' | 'AUDIT';
  ipAddress: string;
  device: string;
  location: string;
  status: 'SUCCESS' | 'FAILURE';
  details: string;
}

export interface VerificationReport {
  id: string;
  timestamp: string;
  cardId: string;
  cardType: string;
  scannedBy: string;
  scannedByRole: UserRole;
  cardHolderName: string;
  imageQuality: {
    blurScore: number;
    noiseLevel: number;
    brightness: number;
    contrast: number;
    isShadowDetected: boolean;
    isReflectionDetected: boolean;
    isCroppedCorrectly: boolean;
    status: 'EXCELLENT' | 'GOOD' | 'POOR';
  };
  enhancements: string[];
  ocrAccuracy: number;
  layoutSimilarity: number;
  databaseMatchStatus: 'MATCHED' | 'MISMATCHED' | 'NOT_FOUND';
  faceSimilarityScore: number;
  fraudProbability: number;
  overallConfidence: number;
  decision: 'VERIFIED' | 'REVIEW' | 'REJECTED';
  reason: string;
  recommendations: string[];
}
