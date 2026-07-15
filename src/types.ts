export type DocumentSuperCategory = 
  | 'Government Documents'
  | 'Business Cards'
  | 'Company ID'
  | 'Student ID'
  | 'Bank Cards'
  | 'Insurance Cards'
  | 'Health Cards'
  | 'Membership Cards'
  | 'Event Passes'
  | 'Other Documents';

export type CardCategory =
  | 'Aadhaar Card'
  | 'PAN Card'
  | 'Driving Licence'
  | 'Passport'
  | 'Voter ID'
  | 'Employee ID'
  | 'Student ID'
  | 'Business Card'
  | 'Credit/Debit Card'
  | 'Health Card'
  | 'Insurance Card'
  | 'Membership Card'
  | 'Library Card'
  | 'Event Pass'
  | 'Custom ID';

export interface CardItem {
  id: string;
  superCategory?: DocumentSuperCategory;
  cardType: CardCategory;
  fullName: string;
  fatherName?: string;
  motherName?: string;
  spouseName?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  companyOrOrg?: string;
  designation?: string;
  department?: string;
  industry?: string;
  gstNumber?: string;
  manager?: string;
  officeLocation?: string;
  joiningDate?: string;
  schoolOrCollegeName?: string;
  rollNumber?: string;
  className?: string;
  division?: string;
  course?: string;
  semester?: string;
  academicYear?: string;
  guardianName?: string;
  emergencyContact?: string;
  phoneNumber?: string;
  officePhone?: string;
  email?: string;
  website?: string;
  linkedIn?: string;
  socialMedia?: string;
  address?: string;
  branch?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  district?: string;
  idNumber: string;
  issueDate?: string;
  expiryDate?: string;
  issuingAuthority?: string;
  vehicleClasses?: string;
  bloodGroup?: string;
  bankName?: string;
  cardNetwork?: string;
  status?: string;
  hasQrCode?: boolean;
  hasBarcode?: boolean;
  hasSignature?: boolean;
  hasPhotograph?: boolean;
  tags: string[];
  additionalNotes?: string;
  confidenceScore: number;
  fieldConfidences?: Record<string, number>;
  imageUrl: string;
  croppedImageUrl?: string;
  ocrText?: string;
  isFavorite: boolean;
  isTrash: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab = 'planning' | 'simulator';
export type PlanningSubTab = 'prd' | 'userflow' | 'architecture' | 'folders' | 'database' | 'screens' | 'roadmap';

