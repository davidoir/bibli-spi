# Phase 1: Parish Library Management Application - Technical Specification

## 1. Overview

This document outlines the technical specification for Phase 1 of the parish library management application. The application is designed to manage a parish library's collection of books, including borrowing, returning, and cataloging, with a focus on accessibility for non-technical users (volunteers and parishioners).

### Key Features:
- Mobile-first, responsive design
- ISBN scanning with fallback options
- Book cataloging and management
- Borrowing and returning functionality
- Notifications for due dates and library events
- User management with distinct roles and permissions

## 2. Global Architecture

### 2.1 Technology Stack

#### Frontend:
- Framework: Next.js 15
- Language: TypeScript
- Styling: Tailwind CSS 4
- UI Components: shadcn/ui + Radix UI
- State Management: React Context API with useReducer
- HTTP Client: axios
- Scanning: react-qr-reader (for ISBN scanning)
- Notifications: react-hot-toast

#### Backend:
- Framework: Next.js API Routes (built-in)
- Database: SQLite (with Prisma ORM)
- Authentication: NextAuth.js
- Validation: Zod
- Email: Resend (or similar email service)

#### Database:
- SQLite (local development/production)
- Prisma ORM for data modeling and queries

### 2.2 System Architecture Diagram

```mermaid
graph TD
    A[User Device] -->|HTTP/HTTPS| B[Next.js App Router]
    B -->|Static Assets| C[Client Components]
    B -->|API Routes| D[Server Components & API]
    D -->|Database Queries| E[SQLite Database]
    D -->|Authentication| F[NextAuth.js]
    D -->|Email Notifications| G[Resend API]
```

### 2.3 Deployment Architecture

- **Development**: Local Next.js dev server with SQLite
- **Production**: Vercel (or similar) with SQLite or PostgreSQL
- **Storage**: Local file system (for book covers and attachments)

## 3. Detailed Data Model

### 3.1 Entities

#### 3.1.1 User
```typescript
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  role          Role      @default(USER)
  phone         String?
  address       String?
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  // Relations
  borrows       Borrow[]
  notifications Notification[]
}

enum Role {
  ADMIN
  VOLUNTEER
  USER
}
```

#### 3.1.2 Book
```typescript
model Book {
  id            String    @id @default(cuid())
  isbn10        String?   @unique
  isbn13        String?   @unique
  title         String
  subtitle      String?
  authors       String    // Comma-separated list
  publisher     String?
  publicationDate DateTime?
  description   String?
  coverUrl      String?
  pageCount     Int?
  language      String?   @default("fr")
  category      String?
  location      String?   // Shelf location
  status        BookStatus @default(AVAILABLE)
  internalId    String?   // For books without ISBN
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  // Relations
  borrows       Borrow[]
  bookCopies    BookCopy[]
}

enum BookStatus {
  AVAILABLE
  BORROWED
  RESERVED
  MAINTENANCE
  LOST
}
```

#### 3.1.3 BookCopy
```typescript
model BookCopy {
  id            String    @id @default(cuid())
  bookId        String
  copyNumber    Int
  status        BookStatus @default(AVAILABLE)
  barcode       String?
  condition     String?   // Excellent, Good, Fair, Poor
  purchaseDate  DateTime?
  notes         String?
  
  // Relations
  book          Book      @relation(fields: [bookId], references: [id], onDelete: Cascade)
  borrows       Borrow[]
  
  @@unique([bookId, copyNumber])
}
```

#### 3.1.4 Borrow
```typescript
model Borrow {
  id            String    @id @default(cuid())
  userId        String
  bookId        String
  bookCopyId    String?
  borrowDate    DateTime  @default(now())
  dueDate       DateTime
  returnDate    DateTime?
  status        BorrowStatus @default(ACTIVE)
  notes         String?
  
  // Relations
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  book          Book      @relation(fields: [bookId], references: [id], onDelete: Cascade)
  bookCopy      BookCopy? @relation(fields: [bookCopyId], references: [id], onDelete: SetNull)
  notifications Notification[]
}

enum BorrowStatus {
  ACTIVE
  RETURNED
  OVERDUE
  LOST
}
```

#### 3.1.5 Notification
```typescript
model Notification {
  id            String    @id @default(cuid())
  userId        String
  type          NotificationType
  message       String
  isRead        Boolean   @default(false)
  borrowId      String?
  sentAt        DateTime  @default(now())
  
  // Relations
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  borrow        Borrow?   @relation(fields: [borrowId], references: [id], onDelete: SetNull)
}

enum NotificationType {
  DUE_DATE_REMINDER
  OVERDUE
  BOOK_AVAILABLE
  BORROW_CONFIRMATION
  RETURN_CONFIRMATION
  ADMIN_ALERT
}
```

#### 3.1.6 Setting
```typescript
model Setting {
  id            String    @id @default(cuid())
  key           String    @unique
  value         String
  description   String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}
```

### 3.2 Database Schema

The application uses Prisma ORM with SQLite database. The schema will be defined in `prisma/schema.prisma` file.

## 4. User Roles and Permissions

### 4.1 Role Definitions

#### 4.1.1 Admin
- **Responsibilities**: Full system management and oversight
- **Permissions**:
  - Manage users (create, edit, delete, assign roles)
  - Manage books (add, edit, delete, import)
  - Manage borrows (check out, check in, extend due dates)
  - View all borrowing history
  - Manage settings and configurations
  - View and manage notifications
  - Generate reports

#### 4.1.2 Volunteer
- **Responsibilities**: Assist with daily library operations
- **Permissions**:
  - Manage books (add, edit, delete)
  - Manage borrows (check out, check in, extend due dates)
  - View user information (limited)
  - View borrowing history
  - Send notifications
  - Search and browse catalog

#### 4.1.3 Parishioner (User)
- **Responsibilities**: Borrow and return books
- **Permissions**:
  - Browse and search catalog
  - View own borrowing history
  - Request book reservations
  - Receive notifications
  - Update personal information
  - View due dates and reminders

### 4.2 Authentication

- **Method**: Email/password authentication with NextAuth.js
- **Session Management**: Secure HTTP-only cookies
- **Password Recovery**: Email-based password reset
- **Guest Access**: Limited access to browse catalog without authentication

## 5. Functional Flows

### 5.1 Book Management

#### 5.1.1 Add Book via ISBN Scanning
```mermaid
graph TD
    A[Start] --> B[Scan ISBN]
    B --> C{Valid ISBN?}
    C -->|No| D[Manual Entry]
    C -->|Yes| E[Fetch Book Details]
    E --> F{API Response?}
    F -->|No| D
    F -->|Yes| G[Review & Edit Details]
    G --> H[Add to Catalog]
    H --> I[End]
```

**Key Features**:
- ISBN-10 and ISBN-13 support
- Fallback to manual entry
- Auto-fill book details from Open Library API
- Support for books without standard ISBN (internal ID)
- Multiple formats: print, ebook, audiobook

#### 5.1.2 Book Search and Filtering
```mermaid
graph TD
    A[Start] --> B[Search Input]
    B --> C{Search Type}
    C -->|Keyword| D[Search Title/Author/ISBN]
    C -->|Filter| E[Filter by Category/Status/Language]
    D --> F[Display Results]
    E --> F
    F --> G[End]
```

**Search Options**:
- Keyword search (title, author, ISBN)
- Filter by category, status, language
- Sort by title, author, publication date
- Advanced search (combination of filters)

### 5.2 Borrow Management

#### 5.2.1 Borrow a Book
```mermaid
graph TD
    A[Start] --> B[Find Book]
    B --> C{Available?}
    C -->|No| D[Check Availability Date]
    C -->|Yes| E[Select Copy]
    E --> F[Enter User Information]
    F --> G[Confirm Borrow]
    G --> H[Update Status]
    H --> I[Send Confirmation]
    I --> J[End]
```

**Key Features**:
- Check book availability
- Select specific copy
- Link to user account
- Auto-calculate due date
- Send borrow confirmation

#### 5.2.2 Return a Book
```mermaid
graph TD
    A[Start] --> B[Scan or Select Book]
    B --> C[Verify Borrow Record]
    C --> D[Check for Damages]
    D --> E[Confirm Return]
    E --> F[Update Status]
    F --> G[Send Confirmation]
    G --> H[End]
```

**Key Features**:
- Quick scan for return
- Damage assessment
- Late fee calculation (if applicable)
- Return confirmation

### 5.3 Notification System

#### 5.3.1 Due Date Reminder
```mermaid
graph TD
    A[Cron Job] --> B[Check Due Dates]
    B --> C{Due in < 3 days?}
    C -->|Yes| D{Notification Sent?}
    D -->|No| E[Send Email/SMS]
    E --> F[Record Notification]
    F --> G[End]
```

**Notification Types**:
- Due date reminders (3 days before)
- Overdue notifications
- Book available alerts (for reservations)
- Borrow/return confirmations
- Admin alerts (e.g., lost books, maintenance)

## 6. Parish-Specific Constraints

### 6.1 Accessibility Requirements
- WCAG 2.1 AA compliance
- High contrast mode support
- Screen reader compatibility
- Simple, intuitive navigation
- Large text and button sizes for mobile
- Clear visual feedback

### 6.2 User-Friendly Design
- Minimal learning curve for non-technical users
- Visual cues and help text
- Step-by-step instructions for complex tasks
- Avoid jargon and technical terms

### 6.3 Offline Functionality (Future Enhancement)
- Currently not in Phase 1
- Will be considered for Phase 2

### 6.4 Localization
- French language support (primary)
- English language support (secondary)
- Date/time formats (DD/MM/YYYY)
- Currency: Euro (€)

### 6.5 Data Privacy
- GDPR compliance
- Anonymization of user data
- Data retention policies
- Access logs for audit purposes

### 6.6 Device Compatibility
- Mobile-first responsive design
- iOS and Android support
- Tablet and desktop optimization
- Camera access for scanning ISBNs

## 7. Technical Implementation Details

### 7.1 Folder Structure
```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Dashboard routes (admin/volunteer)
│   ├── catalog/           # Public catalog pages
│   ├── profile/           # User profile pages
│   └── layout.tsx         # Root layout
├── components/            # Reusable React components
│   ├── ui/               # shadcn/ui components
│   └── shared/           # Shared components
├── lib/                  # Utility functions
│   ├── prisma.ts         # Prisma client
│   ├── auth.ts           # Authentication helpers
│   ├── validation.ts     # Validation schemas
│   └── utils.ts          # General utilities
├── hooks/                # Custom React hooks
│   ├── useAuth.ts        # Authentication hooks
│   ├── useBooks.ts       # Book management hooks
│   └── useBorrows.ts     # Borrow management hooks
└── types/                # TypeScript type definitions
```

### 7.2 API Routes
- `GET /api/books` - List all books
- `GET /api/books/[id]` - Get book details
- `POST /api/books` - Add new book
- `PUT /api/books/[id]` - Update book
- `DELETE /api/books/[id]` - Delete book
- `POST /api/books/scan` - Scan ISBN
- `GET /api/borrows` - List all borrows
- `POST /api/borrows` - Create new borrow
- `PUT /api/borrows/[id]` - Update borrow (return)
- `GET /api/notifications` - List user notifications
- `PUT /api/notifications/[id]/read` - Mark as read

### 7.3 Validation
- Server-side validation with Zod
- Client-side validation for better UX
- Input sanitization
- Error message localization

## 8. Phase 1 Scope and Deliverables

### 8.1 In Scope
- User authentication (login, registration)
- Book catalog management
- ISBN scanning with fallback
- Borrowing and returning functionality
- Notification system (email)
- User management (admin)
- Search and filtering
- Mobile-first responsive design

### 8.2 Out of Scope (Phase 1)
- Offline functionality
- SMS notifications
- Advanced reporting
- Book reservations
- Digital content management
- Multi-branch support

### 8.3 Deliverables
- Complete frontend application
- Backend API routes
- Database schema
- Documentation (API, user guide)
- Test coverage (basic)

## 9. Timeline (Conceptual)

1. **Setup and Foundation** - 2 weeks
   - Project initialization
   - Database setup
   - Authentication implementation

2. **Core Features** - 4 weeks
   - Book management
   - Borrow management
   - Search and filtering

3. **UI/UX Implementation** - 3 weeks
   - Responsive design
   - Mobile optimization
   - Accessibility features

4. **Testing and Optimization** - 2 weeks
   - Unit testing
   - Integration testing
   - Performance optimization

5. **Deployment** - 1 week
   - Production build
   - Environment configuration
   - Monitoring setup

## 10. Success Criteria

- Application is mobile-first and responsive
- ISBN scanning works with fallback options
- Non-technical users can easily navigate and use the system
- All core features are implemented and functional
- Application is accessible and compliant with WCAG standards
- System is stable and performs well under typical load

## 11. Risks and Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| ISBN API reliability | Failed book lookups | Implement manual entry fallback |
| User adoption | Low engagement | Conduct user testing with volunteers |
| Performance | Slow response times | Optimize database queries, use caching |
| Data privacy | Non-compliance | Follow GDPR guidelines, anonymize data |

---

**Version**: 1.0  
**Date**: [Current Date]  
**Status**: Draft
