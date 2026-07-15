import { UserProfile, AuditLogEntry, VerificationReport } from '../types_auth';

export const MOCK_ORGANIZATIONS = [
  { id: 'org-1', name: 'Cyberdyne Systems Inc.', domain: 'cyberdyne.org', userCount: 1240 },
  { id: 'org-2', name: 'Massachusetts Institute of Technology', domain: 'mit.edu', userCount: 8400 },
  { id: 'org-3', name: 'Stark Enterprises', domain: 'stark.com', userCount: 450 },
  { id: 'org-4', name: 'Hogwarts School of Witchcraft', domain: 'hogwarts.edu', userCount: 720 }
];

export const MOCK_USERS: Record<string, UserProfile> = {
  'super-admin': {
    id: 'usr-1',
    name: 'Alexander Wright',
    email: 'alexander@smartcard.com',
    phone: '+1 (555) 019-2831',
    organization: 'Global SmartCard Systems',
    role: 'Super Admin',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T08:00:00-07:00',
    createdAt: '2024-01-10T09:00:00-07:00',
    devices: [
      { id: 'dev-1', name: 'MacBook Pro 16" M3 Max', ip: '102.16.48.91', browser: 'Safari 18.0', location: 'San Francisco, CA', lastUsed: 'Just Now' },
      { id: 'dev-2', name: 'iPhone 15 Pro Max', ip: '172.56.21.144', browser: 'Safari Mobile', location: 'San Francisco, CA', lastUsed: '2 hours ago' }
    ],
    loginHistory: [
      { id: 'log-1', timestamp: '2026-07-15T08:00:00-07:00', ipAddress: '102.16.48.91', device: 'MacBook Pro 16" M3 Max', browser: 'Safari 18.0', location: 'San Francisco, CA', status: 'SUCCESS' },
      { id: 'log-2', timestamp: '2026-07-14T19:22:15-07:00', ipAddress: '172.56.21.144', device: 'iPhone 15 Pro Max', browser: 'Safari Mobile', location: 'San Francisco, CA', status: 'SUCCESS' },
      { id: 'log-3', timestamp: '2026-07-14T09:11:03-07:00', ipAddress: '102.16.48.91', device: 'MacBook Pro 16" M3 Max', browser: 'Safari 18.0', location: 'San Francisco, CA', status: 'SUCCESS' }
    ]
  },
  'org-admin': {
    id: 'usr-2',
    name: 'Sophia Patel',
    email: 'sophia@cyberdyne.org',
    phone: '+1 (555) 017-8822',
    organization: 'Cyberdyne Systems Inc.',
    employeeOrStudentId: 'EMP-99201',
    department: 'Corporate Operations',
    role: 'Organization Admin',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T07:45:00-07:00',
    createdAt: '2024-03-15T11:30:00-07:00',
    devices: [
      { id: 'dev-3', name: 'Lenovo ThinkPad X1 Carbon', ip: '192.168.1.45', browser: 'Chrome 126.0', location: 'Boston, MA', lastUsed: 'Active Now' }
    ],
    loginHistory: [
      { id: 'log-4', timestamp: '2026-07-15T07:45:00-07:00', ipAddress: '192.168.1.45', device: 'Lenovo ThinkPad X1', browser: 'Chrome 126.0', location: 'Boston, MA', status: 'SUCCESS' }
    ]
  },
  'hr-manager': {
    id: 'usr-3',
    name: 'Michael Chang',
    email: 'michael@cyberdyne.org',
    phone: '+1 (555) 013-4411',
    organization: 'Cyberdyne Systems Inc.',
    employeeOrStudentId: 'EMP-99042',
    department: 'People & Culture',
    role: 'HR Manager',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T07:12:00-07:00',
    createdAt: '2024-05-20T10:15:00-07:00',
    devices: [
      { id: 'dev-4', name: 'MacBook Air 15"', ip: '192.168.1.12', browser: 'Chrome 126.0', location: 'Boston, MA', lastUsed: 'Active Now' }
    ],
    loginHistory: [
      { id: 'log-5', timestamp: '2026-07-15T07:12:00-07:00', ipAddress: '192.168.1.12', device: 'MacBook Air 15"', browser: 'Chrome 126.0', location: 'Boston, MA', status: 'SUCCESS' }
    ]
  },
  'security-officer': {
    id: 'usr-4',
    name: 'Marcus Vance',
    email: 'marcus@security.cyberdyne.org',
    phone: '+1 (555) 011-5544',
    organization: 'Cyberdyne Systems Inc.',
    employeeOrStudentId: 'SEC-004',
    department: 'Physical Security',
    role: 'Security Officer',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T06:00:00-07:00',
    createdAt: '2025-01-15T08:00:00-07:00',
    devices: [
      { id: 'dev-5', name: 'Android Rugged Tablet', ip: '10.22.41.8', browser: 'Chrome Mobile 126', location: 'HQ Guard Gate 1', lastUsed: 'Active Now' }
    ],
    loginHistory: [
      { id: 'log-6', timestamp: '2026-07-15T06:00:00-07:00', ipAddress: '10.22.41.8', device: 'Android Tablet', browser: 'Chrome Mobile', location: 'HQ Guard Gate 1', status: 'SUCCESS' }
    ]
  },
  'card-verification': {
    id: 'usr-5',
    name: 'Elena Rostova',
    email: 'elena@verification.cyberdyne.org',
    phone: '+1 (555) 018-9900',
    organization: 'Cyberdyne Systems Inc.',
    employeeOrStudentId: 'EMP-88219',
    department: 'Compliance Operations',
    role: 'Card Verification Officer',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T07:50:00-07:00',
    createdAt: '2025-02-10T14:00:00-07:00',
    devices: [
      { id: 'dev-6', name: 'Dell OptiPlex Desktop', ip: '192.168.20.101', browser: 'Edge 126.0', location: 'HQ Office 402', lastUsed: 'Active Now' }
    ],
    loginHistory: [
      { id: 'log-7', timestamp: '2026-07-15T07:50:00-07:00', ipAddress: '192.168.20.101', device: 'Dell Desktop', browser: 'Edge 126.0', location: 'HQ Office 402', status: 'SUCCESS' }
    ]
  },
  'auditor': {
    id: 'usr-6',
    name: 'Daniel Finch',
    email: 'daniel@compliance.org',
    phone: '+1 (555) 014-9988',
    organization: 'FinTech Compliance Association',
    role: 'Auditor',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T05:30:00-07:00',
    createdAt: '2024-11-01T09:00:00-07:00',
    devices: [
      { id: 'dev-7', name: 'HP EliteBook', ip: '185.92.201.44', browser: 'Firefox 127', location: 'London, UK', lastUsed: 'Active Now' }
    ],
    loginHistory: [
      { id: 'log-8', timestamp: '2026-07-15T05:30:00-07:00', ipAddress: '185.92.201.44', device: 'HP EliteBook', browser: 'Firefox 127', location: 'London, UK', status: 'SUCCESS' }
    ]
  },
  'employee': {
    id: 'usr-7',
    name: 'Rohan Gupta',
    email: 'rohan.gupta@cyberdyne.org',
    phone: '+91 98765 43210',
    organization: 'Cyberdyne Systems Inc.',
    employeeOrStudentId: 'EMP-44210',
    department: 'Artificial Intelligence Division',
    role: 'Employee',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T08:10:00-07:00',
    createdAt: '2025-06-01T09:00:00-07:00',
    devices: [
      { id: 'dev-8', name: 'Samsung Galaxy S24 Ultra', ip: '103.44.112.5', browser: 'Chrome Mobile 126', location: 'New Delhi, India', lastUsed: 'Active Now' }
    ],
    loginHistory: [
      { id: 'log-9', timestamp: '2026-07-15T08:10:00-07:00', ipAddress: '103.44.112.5', device: 'Samsung Galaxy S24 Ultra', browser: 'Chrome Mobile', location: 'New Delhi, India', status: 'SUCCESS' }
    ]
  },
  'student': {
    id: 'usr-8',
    name: 'Aarav Sharma',
    email: 'aarav@mit.edu',
    phone: '+1 (555) 012-3344',
    organization: 'Massachusetts Institute of Technology',
    employeeOrStudentId: 'MIT-2024-8890',
    department: 'EECS Department',
    role: 'Student',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-14T14:35:00-07:00',
    createdAt: '2024-09-01T08:00:00-07:00',
    devices: [
      { id: 'dev-9', name: 'Google Pixel 8 Pro', ip: '18.4.112.98', browser: 'Chrome Mobile 126', location: 'Cambridge, MA', lastUsed: '18 hours ago' }
    ],
    loginHistory: [
      { id: 'log-10', timestamp: '2026-07-14T14:35:00-07:00', ipAddress: '18.4.112.98', device: 'Google Pixel 8 Pro', browser: 'Chrome Mobile', location: 'Cambridge, MA', status: 'SUCCESS' }
    ]
  },
  'visitor': {
    id: 'usr-9',
    name: 'Jessica Miller',
    email: 'jessica.m@external.com',
    phone: '+1 (555) 015-7788',
    organization: 'Stark Enterprises',
    role: 'Visitor',
    accountStatus: 'Active',
    profilePictureUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
    lastLogin: '2026-07-15T08:05:00-07:00',
    createdAt: '2026-07-15T08:00:00-07:00',
    devices: [
      { id: 'dev-10', name: 'iPhone 14 Pro', ip: '172.56.24.91', browser: 'Safari Mobile', location: 'Boston, MA', lastUsed: 'Active Now' }
    ],
    loginHistory: [
      { id: 'log-11', timestamp: '2026-07-15T08:05:00-07:00', ipAddress: '172.56.24.91', device: 'iPhone 14', browser: 'Safari Mobile', location: 'Boston, MA', status: 'SUCCESS' }
    ]
  }
};

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: '2026-07-15T08:10:15-07:00',
    userId: 'usr-7',
    userName: 'Rohan Gupta',
    userRole: 'Employee',
    action: 'Employee profile check-in',
    module: 'AUTH',
    ipAddress: '103.44.112.5',
    device: 'Samsung Galaxy S24 Ultra',
    location: 'New Delhi, India',
    status: 'SUCCESS',
    details: 'User checked own digital profile & ID Card metadata.'
  },
  {
    id: 'aud-2',
    timestamp: '2026-07-15T08:05:00-07:00',
    userId: 'usr-4',
    userName: 'Marcus Vance',
    userRole: 'Security Officer',
    action: 'Live Scanner Activation',
    module: 'VERIFICATION',
    ipAddress: '10.22.41.8',
    device: 'Android Rugged Tablet',
    location: 'HQ Guard Gate 1',
    status: 'SUCCESS',
    details: 'Security Officer initiated smartcard OCR verification scan at HQ entry point.'
  },
  {
    id: 'aud-3',
    timestamp: '2026-07-15T07:55:12-07:00',
    userId: 'usr-5',
    userName: 'Elena Rostova',
    userRole: 'Card Verification Officer',
    action: 'Document Validation',
    module: 'VERIFICATION',
    ipAddress: '192.168.20.101',
    device: 'Dell Desktop',
    location: 'HQ Office 402',
    status: 'SUCCESS',
    details: 'Verified driving licence issued to contractor Sophia Patel. Confidence score: 98%.'
  },
  {
    id: 'aud-4',
    timestamp: '2026-07-15T07:46:00-07:00',
    userId: 'usr-2',
    userName: 'Sophia Patel',
    userRole: 'Organization Admin',
    action: 'Access controls updated',
    module: 'SYSTEM',
    ipAddress: '192.168.1.45',
    device: 'Lenovo ThinkPad X1',
    location: 'Boston, MA',
    status: 'SUCCESS',
    details: 'Updated security permissions for HR generation templates.'
  },
  {
    id: 'aud-5',
    timestamp: '2026-07-15T07:20:00-07:00',
    userId: 'usr-3',
    userName: 'Michael Chang',
    userRole: 'HR Manager',
    action: 'SmartCard Batch Generation',
    module: 'USER_MANAGEMENT',
    ipAddress: '192.168.1.12',
    device: 'MacBook Air 15"',
    location: 'Boston, MA',
    status: 'SUCCESS',
    details: 'Generated and published digital Employee IDs for Q3 Engineering recruits.'
  },
  {
    id: 'aud-6',
    timestamp: '2026-07-15T05:35:10-07:00',
    userId: 'usr-6',
    userName: 'Daniel Finch',
    userRole: 'Auditor',
    action: 'Compliance audit export',
    module: 'AUDIT',
    ipAddress: '185.92.201.44',
    device: 'HP EliteBook',
    location: 'London, UK',
    status: 'SUCCESS',
    details: 'Downloaded complete Q2 cryptographically-signed verification logs in JSON format.'
  }
];

export const INITIAL_VERIFICATION_REPORTS: VerificationReport[] = [
  {
    id: 'rep-1',
    timestamp: '2026-07-15T08:05:45-07:00',
    cardId: 'card-1',
    cardType: 'Aadhaar Card',
    scannedBy: 'Marcus Vance',
    scannedByRole: 'Security Officer',
    cardHolderName: 'Amit Verma',
    imageQuality: {
      blurScore: 0.12,
      noiseLevel: 0.05,
      brightness: 180,
      contrast: 145,
      isShadowDetected: false,
      isReflectionDetected: false,
      isCroppedCorrectly: true,
      status: 'EXCELLENT'
    },
    enhancements: ['Perspective Skew Restored (5°)', 'CLAHE Local Contrast Enhanced', 'Denoised via Bilateral Filter'],
    ocrAccuracy: 99.4,
    layoutSimilarity: 98.2,
    databaseMatchStatus: 'MATCHED',
    faceSimilarityScore: 92.4,
    fraudProbability: 1.5,
    overallConfidence: 98.4,
    decision: 'VERIFIED',
    reason: 'Cryptographic QR code matches perfectly. OCR data matches central Aadhaar offline registry. Face similarity exceeds compliance threshold (80%). No signs of image manipulation detected.',
    recommendations: ['Store locally in secure enclave', 'Whitelist ID for corporate gate entrance']
  },
  {
    id: 'rep-2',
    timestamp: '2026-07-15T07:51:20-07:00',
    cardId: 'card-2',
    cardType: 'PAN Card',
    scannedBy: 'Elena Rostova',
    scannedByRole: 'Card Verification Officer',
    cardHolderName: 'Priya Sharma',
    imageQuality: {
      blurScore: 0.28,
      noiseLevel: 0.15,
      brightness: 110,
      contrast: 98,
      isShadowDetected: true,
      isReflectionDetected: true,
      isCroppedCorrectly: false,
      status: 'GOOD'
    },
    enhancements: ['Brightness Gamma Correction (1.2)', 'Binarization Threshold Adaptive', 'Specular Reflection Attenuated'],
    ocrAccuracy: 94.8,
    layoutSimilarity: 91.0,
    databaseMatchStatus: 'MATCHED',
    faceSimilarityScore: 88.1,
    fraudProbability: 4.8,
    overallConfidence: 91.2,
    decision: 'VERIFIED',
    reason: 'Faded photo and specular reflection removed. Text recovered via neural super-resolution. Structural font matches official National Securities Depository Limited template.',
    recommendations: ['Suggest re-scanning under indirect sunlight to remove shadow']
  },
  {
    id: 'rep-3',
    timestamp: '2026-07-15T07:10:05-07:00',
    cardId: 'card-3',
    cardType: 'Driving Licence',
    scannedBy: 'Elena Rostova',
    scannedByRole: 'Card Verification Officer',
    cardHolderName: 'Vikram Singh',
    imageQuality: {
      blurScore: 0.52,
      noiseLevel: 0.32,
      brightness: 85,
      contrast: 62,
      isShadowDetected: true,
      isReflectionDetected: false,
      isCroppedCorrectly: true,
      status: 'POOR'
    },
    enhancements: ['SwinIR Image Super-Resolution x2', 'Shadow Removal Filtering', 'Edge Sharpening Laplacian'],
    ocrAccuracy: 78.5,
    layoutSimilarity: 84.6,
    databaseMatchStatus: 'MISMATCHED',
    faceSimilarityScore: 61.2,
    fraudProbability: 45.0,
    overallConfidence: 58.4,
    decision: 'REVIEW',
    reason: 'Significant dirt and scratch artifacts detected over the ID photo. Face comparison is inconclusive (61.2% similarity) due to facial aging differences and motion blur. Expiry date has less than 30 days remaining.',
    recommendations: ['Require manual verification with secondary photo ID', 'Ask cardholder to provide clean digital copy']
  },
  {
    id: 'rep-4',
    timestamp: '2026-07-14T18:30:00-07:00',
    cardId: 'card-999',
    cardType: 'Employee ID',
    scannedBy: 'Marcus Vance',
    scannedByRole: 'Security Officer',
    cardHolderName: 'James "Fake" Smith',
    imageQuality: {
      blurScore: 0.08,
      noiseLevel: 0.02,
      brightness: 190,
      contrast: 150,
      isShadowDetected: false,
      isReflectionDetected: false,
      isCroppedCorrectly: true,
      status: 'EXCELLENT'
    },
    enhancements: [],
    ocrAccuracy: 98.9,
    layoutSimilarity: 62.1,
    databaseMatchStatus: 'NOT_FOUND',
    faceSimilarityScore: 21.4,
    fraudProbability: 95.8,
    overallConfidence: 15.2,
    decision: 'REJECTED',
    reason: 'CRITICAL WARNING: Replaced corporate logo detected via deep template alignment matching. ID number and department fields do not exist in central employee LDAP. Facial features match blacklisted template profile.',
    recommendations: ['Detain cardholder and confiscate physical badge immediately', 'Initiate incident response protocol SEC-ALPHA']
  }
];
