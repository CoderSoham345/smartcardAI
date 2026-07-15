export interface PlanningDocSection {
  id: string;
  title: string;
  subtitle: string;
  iconName: string;
  content: string;
}

export const PLANNING_SECTIONS: PlanningDocSection[] = [
  {
    id: 'prd',
    title: '1. Product Requirement Document (PRD)',
    subtitle: 'Comprehensive product vision, target audience, and functional specifications for SmartCard AI.',
    iconName: 'FileText',
    content: `# Product Requirement Document: SmartCard AI

## 1. Executive Summary
SmartCard AI is an enterprise-grade, offline-first Android application designed to digitize, classify, organize, and query 15+ physical card types using CameraX, Google ML Kit OCR, and Gemini AI.

## 2. Target Audience
- **Professionals & Executives**: Managing 100+ business cards and networking contacts.
- **Compliance & Document Holders**: Storing Aadhaar, PAN, Driving Licence, Passports securely.
- **Frequent Shoppers & Members**: Organizing loyalty, membership, and health insurance cards in one digital wallet.

## 3. Core Functional Requirements
1. **Multi-Type Card Recognition**: Support 15 distinct card categories with auto-classification.
2. **AI Scanning Pipeline**: CameraX auto-capture -> Perspective correction -> ML Kit OCR -> Gemini AI entity extraction.
3. **Structured Entity Extraction**: Automatically extracts Name, Company, Title, Phone, Email, Address, ID Number, Expiry, and Custom Tags.
4. **Smart Search & Filtering**: Full-text search across all extracted fields with instant category filters and favorite sorting.
5. **Secure Local & Cloud Sync**: Encrypted Room SQLite database with Firebase Firestore sync and Firebase Auth.
6. **Export & Sharing**: Export single or bulk cards as vCard (.vcf), JSON, or formatted PDF summary.
7. **Privacy & Masking**: Automatic masking for sensitive numbers (Debit/Credit cards, Aadhaar IDs).`
  },
  {
    id: 'userflow',
    title: '2. User Flow',
    subtitle: 'Step-by-step user journey from camera capture to smart organization and export.',
    iconName: 'Workflow',
    content: `# End-to-End User Flow

## Step 1: Launch & Dashboard
- User opens SmartCard AI.
- Authenticated via Firebase Auth (Biometric / Google Sign-In).
- Dashboard displays Recent Scans, Category Quick Filters, and Quick Action FAB ("Scan Card").

## Step 2: Camera Capture (CameraX)
- User taps Scan Card FAB.
- Camera viewfinder opens with real-time card edge detection overlay.
- Auto-capture triggers when stable, or manual shutter tap.

## Step 3: AI Processing Pipeline
- Image is cropped and perspective-warped.
- ML Kit extracts raw text block.
- Payload is sent to Gemini AI API for structured entity extraction.

## Step 4: Review & Edit
- Extracted fields are displayed in an intuitive Material 3 editing form.
- User can verify confidence scores, adjust fields, or add custom tags.

## Step 5: Save & Organize
- Card is saved to encrypted Room database and queued for Firestore cloud sync.
- User can search, tag, favorite, export to vCard, or share contact details instantly.`
  },
  {
    id: 'architecture',
    title: '3. App Architecture',
    subtitle: 'MVVM Architecture, Repository Pattern, Hilt Dependency Injection, and Clean Domain boundaries.',
    iconName: 'Cpu',
    content: `# App Architecture: MVVM + Clean Architecture

## 1. Architectural Layers
- **UI Layer (Jetpack Compose + ViewModels)**:
  - Observes StateFlows from ViewModels.
  - Composes reactive Material 3 screens.
- **Domain Layer (Use Cases / Interactors)**:
  - \`ScanCardUseCase\`: Coordinates CameraX, ML Kit, and Gemini API.
  - \`SyncCardsUseCase\`: Manages Room ⇄ Firestore bi-directional synchronization.
- **Data Layer (Repositories + Data Sources)**:
  - \`CardRepositoryImpl\`: Single source of truth abstracting Local (Room) and Remote (Firestore) data sources.
  - \`GeminiService\`: Retrofit/Ktor client interfacing with Gemini API.

## 2. Dependency Injection (Hilt)
- Modules provide Singletons for \`AppDatabase\`, \`FirebaseFirestore\`, \`FirebaseAuth\`, and \`GeminiApiClient\`.

## 3. Asynchronous Processing
- Kotlin Coroutines & Flow for reactive data streams.
- WorkManager for reliable background cloud backup and offline queue syncing.`
  },
  {
    id: 'folders',
    title: '4. Folder Structure',
    subtitle: 'Scalable Android project package hierarchy following official Google architecture guidelines.',
    iconName: 'FolderTree',
    content: `# Android Project Folder Structure

\`\`\`text
com.smartcard.ai/
│
├── di/                   # Hilt Dependency Injection modules
│   ├── AppModule.kt
│   ├── DatabaseModule.kt
│   └── NetworkModule.kt
│
├── data/                 # Data Layer
│   ├── local/            # Room Database
│   │   ├── AppDatabase.kt
│   │   ├── CardDao.kt
│   │   └── entity/CardEntity.kt
│   ├── remote/           # Firebase & Gemini API
│   │   ├── FirestoreDataSource.kt
│   │   └── GeminiApiService.kt
│   └── repository/       # Repository implementations
│       └── CardRepositoryImpl.kt
│
├── domain/               # Domain Layer (Business Logic)
│   ├── model/CardModel.kt
│   ├── repository/CardRepository.kt
│   └── usecase/
│       ├── ScanAndExtractCardUseCase.kt
│       └── SyncCardsUseCase.kt
│
├── presentation/         # UI Layer (Jetpack Compose)
│   ├── ui/
│   │   ├── theme/        # Material 3 ColorScheme & Typography
│   │   ├── dashboard/    # DashboardScreen & ViewModel
│   │   ├── scanner/      # CameraXScannerScreen & ViewModel
│   │   ├── detail/       # CardDetailScreen & ViewModel
│   │   ├── search/       # SearchScreen & ViewModel
│   │   └── settings/     # SettingsScreen & ViewModel
│   └── MainActivity.kt
│
└── workers/              # WorkManager Background Tasks
    └── CloudSyncWorker.kt
\`\`\`
`
  },
  {
    id: 'database',
    title: '5. Database Design',
    subtitle: 'Room SQLite Schema and Firestore Collection mapping with offline-first synchronization.',
    iconName: 'Database',
    content: `# Database Design (Room & Firestore)

## 1. Room Entity: \`cards_table\`
- \`id\`: TEXT (Primary Key, UUID)
- \`cardType\`: TEXT (Business Card, Aadhaar, PAN, etc.)
- \`fullName\`: TEXT
- \`companyOrOrg\`: TEXT
- \`designation\`: TEXT
- \`phoneNumber\`: TEXT
- \`email\`: TEXT
- \`website\`: TEXT
- \`address\`: TEXT
- \`idNumber\`: TEXT (Encrypted / Masked)
- \`expiryDate\`: TEXT
- \`issueDate\`: TEXT
- \`tags\`: TEXT (JSON serialized array)
- \`additionalNotes\`: TEXT
- \`confidenceScore\`: REAL
- \`imageUrl\`: TEXT (Local cached path + Cloud URL)
- \`isFavorite\`: INTEGER (Boolean)
- \`isTrash\`: INTEGER (Boolean)
- \`syncStatus\`: TEXT (SYNCED, PENDING_UPLOAD, PENDING_DELETE)
- \`createdAt\`: INTEGER (Timestamp)
- \`updatedAt\`: INTEGER (Timestamp)

## 2. Firestore Collection: \`users/{userId}/cards/{cardId}\`
- Mirrors Room schema with server-side security rules ensuring row-level multi-tenant user isolation.`
  },
  {
    id: 'screens',
    title: '6. Screen List',
    subtitle: 'Complete catalog of Jetpack Compose screens and navigational hierarchy.',
    iconName: 'Layout',
    content: `# Screen List & Navigation Architecture

1. **AuthScreen**: Firebase Google Sign-In & Phone OTP authentication entry.
2. **DashboardScreen**: Central hub with search bar, category horizontal chips, recent cards list, and Floating Action Button (FAB) for scanning.
3. **CameraScannerScreen**: Real-time CameraX preview with ML Kit bounding box overlays and capture shutter.
4. **CardReviewEditScreen**: AI extraction preview with editable text fields, confidence score indicators, and tag manager.
5. **CardDetailScreen**: Full-screen card viewer with high-res zoom, quick action buttons (Call, Email, Navigate, Copy), and vCard export.
6. **SearchFilterScreen**: Advanced multi-facet filtering by category, date range, tags, and favorites.
7. **SettingsScreen**: Dark mode toggle, cloud backup status, biometric security lock, and storage management.`
  },
  {
    id: 'roadmap',
    title: '7. Development Roadmap',
    subtitle: 'Sprint-based implementation plan for building SmartCard AI from scratch to production release.',
    iconName: 'MapPin',
    content: `# Development Roadmap (5 Sprints)

- **Sprint 1: Architecture & Foundation (Days 1-3)**
  - Setup multi-module Gradle structure, Hilt DI, Room Database schema, and Material 3 theme.
- **Sprint 2: CameraX & ML Kit OCR (Days 4-7)**
  - Integrate CameraX preview, image analyzer, and Google ML Kit text recognition detector.
- **Sprint 3: Gemini AI Pipeline (Days 8-11)**
  - Implement Gemini 2.5 Flash API service, prompt engineering for 15 card types, and JSON parsing.
- **Sprint 4: UI & Local Management (Days 12-16)**
  - Build Jetpack Compose Dashboard, Scanner viewfinder, Edit/Review form, and Room DAO queries.
- **Sprint 5: Cloud Sync, Security & Polish (Days 17-21)**
  - Integrate Firebase Auth, Firestore sync, WorkManager background backup, biometric lock, and release candidate testing.`
  }
];
