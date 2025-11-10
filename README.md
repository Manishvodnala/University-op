# University Operating System

A comprehensive university management platform for managing students, faculty, courses, grades, attendance, and more.

## Features

### Core Modules
- **User Authentication & Authorization** - Role-based access control (Admin, Faculty, Student)
- **Student Management** - Student profiles, enrollment, academic records
- **Course Management** - Course creation, scheduling, enrollment system
- **Faculty Management** - Faculty profiles, course assignments
- **Grade Management** - Grade entry, GPA calculation, transcripts
- **Attendance Tracking** - Daily attendance monitoring and reports
- **Library Management** - Book catalog, issue/return tracking
- **Fee Management** - Fee structure, payment tracking, receipts
- **Timetable Management** - Class scheduling and timetable generation
- **Announcements** - System-wide and targeted notifications
- **Reports & Analytics** - Comprehensive reporting dashboard

## Technology Stack

### Backend
- Node.js with Express.js
- PostgreSQL database
- JWT authentication
- RESTful API architecture

### Frontend
- React.js with modern hooks
- Material-UI for design
- Redux for state management
- Axios for API calls

## Project Structure

```
University-op/
├── backend/                 # Backend Node.js application
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   └── server.js           # Entry point
│
├── frontend/               # React frontend application
│   ├── public/            # Static files
│   └── src/
│       ├── components/    # Reusable components
│       ├── pages/         # Page components
│       ├── services/      # API services
│       ├── redux/         # State management
│       ├── utils/         # Utility functions
│       └── App.js         # Main app component
│
├── database/              # Database scripts
│   └── schema.sql        # Database schema
│
└── docs/                 # Documentation
    └── API.md           # API documentation

```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure your database and environment variables in .env
npm run migrate
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/university_db
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

## API Documentation

See [API Documentation](docs/API.md) for detailed API endpoints and usage.

## Default Admin Credentials

```
Email: admin@university.edu
Password: admin123
```

**Important:** Change the default admin password after first login.

## Database Schema

The system uses the following main tables:
- users (authentication and profiles)
- students (student-specific data)
- faculty (faculty-specific data)
- courses (course information)
- enrollments (student-course relationships)
- grades (academic performance)
- attendance (attendance records)
- library_books (library catalog)
- fees (fee structure and payments)
- timetable (class scheduling)
- announcements (notifications)

## User Roles

1. **Admin** - Full system access, user management, system configuration
2. **Faculty** - Course management, grade entry, attendance marking
3. **Student** - View courses, grades, attendance, library access

## Development

```bash
# Run backend in development mode
cd backend
npm run dev

# Run frontend in development mode
cd frontend
npm start

# Run tests
npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License

## Support

For issues and questions, please create an issue in the repository or contact support@university.edu
