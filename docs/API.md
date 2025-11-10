# University Operating System - API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Auth Endpoints

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "student|faculty|admin",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "address": "123 Main St",
  "date_of_birth": "2000-01-01",
  "gender": "Male"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "student",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

#### POST /auth/login
Login user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "student",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

#### GET /auth/profile
Get current user profile (requires authentication).

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "student",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890",
    "address": "123 Main St",
    "date_of_birth": "2000-01-01",
    "gender": "Male"
  }
}
```

#### PUT /auth/profile
Update user profile (requires authentication).

#### POST /auth/change-password
Change password (requires authentication).

---

## Students

### GET /students
Get all students (paginated).

**Query Parameters:**
- `department` - Filter by department
- `program` - Filter by program
- `status` - Filter by status (active, graduated, suspended, withdrawn)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

**Permissions:** All authenticated users

### POST /students
Create a new student profile.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "user_id": "uuid",
  "student_id": "STU2024001",
  "department": "Computer Science",
  "program": "Bachelor of Science",
  "year_of_study": 1,
  "enrollment_date": "2024-09-01"
}
```

### GET /students/:id
Get student by ID.

### PUT /students/:id
Update student information.

**Permissions:** Admin, Faculty

### DELETE /students/:id
Delete student.

**Permissions:** Admin only

### GET /students/:id/courses
Get student's enrolled courses.

---

## Courses

### GET /courses
Get all courses.

**Query Parameters:**
- `department` - Filter by department
- `semester` - Filter by semester
- `academic_year` - Filter by academic year
- `page` - Page number
- `limit` - Items per page

### POST /courses
Create a new course.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "course_code": "CS101",
  "course_name": "Introduction to Computer Science",
  "description": "Fundamentals of computer science",
  "department": "Computer Science",
  "credits": 3,
  "semester": "Fall",
  "academic_year": "2024-2025",
  "max_capacity": 50,
  "prerequisites": ["MATH101"]
}
```

### GET /courses/:id
Get course by ID.

### PUT /courses/:id
Update course.

**Permissions:** Admin, Faculty

### DELETE /courses/:id
Delete course.

**Permissions:** Admin only

### POST /courses/enroll
Enroll student in course.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "course_id": "uuid",
  "student_id": "uuid"
}
```

### GET /courses/:id/students
Get enrolled students in a course.

---

## Faculty

### GET /faculty
Get all faculty members.

**Query Parameters:**
- `department` - Filter by department
- `page` - Page number
- `limit` - Items per page

### POST /faculty
Create faculty profile.

**Permissions:** Admin only

**Request Body:**
```json
{
  "user_id": "uuid",
  "faculty_id": "FAC2024001",
  "department": "Computer Science",
  "designation": "Associate Professor",
  "specialization": "Artificial Intelligence",
  "joining_date": "2020-08-01",
  "office_location": "Building A, Room 301",
  "office_hours": "Mon-Fri 2-4 PM"
}
```

### GET /faculty/:id
Get faculty by ID.

### PUT /faculty/:id
Update faculty information.

**Permissions:** Admin, Faculty (own profile)

### GET /faculty/:id/courses
Get faculty's assigned courses.

---

## Grades

### POST /grades
Add grade for student assessment.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "enrollment_id": "uuid",
  "assessment_type": "assignment|quiz|midterm|final|project|practical",
  "assessment_name": "Midterm Exam 1",
  "max_marks": 100,
  "obtained_marks": 85,
  "weightage": 30,
  "assessment_date": "2024-10-15",
  "remarks": "Good performance"
}
```

### GET /grades/enrollment/:enrollment_id
Get all grades for an enrollment.

### GET /grades/student/:student_id
Get all grades for a student.

### PUT /grades/:id
Update grade.

**Permissions:** Admin, Faculty

### DELETE /grades/:id
Delete grade.

**Permissions:** Admin, Faculty

---

## Attendance

### POST /attendance
Mark attendance for a student.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "enrollment_id": "uuid",
  "attendance_date": "2024-11-10",
  "status": "present|absent|late|excused",
  "remarks": "Optional remarks"
}
```

### POST /attendance/bulk
Mark attendance for multiple students.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "records": [
    {
      "enrollment_id": "uuid",
      "attendance_date": "2024-11-10",
      "status": "present"
    },
    {
      "enrollment_id": "uuid2",
      "attendance_date": "2024-11-10",
      "status": "absent"
    }
  ]
}
```

### GET /attendance/enrollment/:enrollment_id
Get attendance records for an enrollment.

**Query Parameters:**
- `start_date` - Filter from date
- `end_date` - Filter to date

### GET /attendance/student/:student_id
Get all attendance records for a student.

### GET /attendance/stats
Get attendance statistics.

**Query Parameters:**
- `student_id` - Required
- `course_id` - Optional

---

## Library

### POST /library/books
Add a new book to library.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "isbn": "978-0-123456-78-9",
  "title": "Introduction to Algorithms",
  "author": "Thomas H. Cormen",
  "publisher": "MIT Press",
  "publication_year": 2009,
  "category": "Computer Science",
  "total_copies": 5,
  "shelf_location": "CS-A-101",
  "description": "Comprehensive textbook on algorithms"
}
```

### GET /library/books
Get all books.

**Query Parameters:**
- `category` - Filter by category
- `search` - Search in title, author, or ISBN
- `page` - Page number
- `limit` - Items per page

### POST /library/issue
Issue a book to user.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "book_id": "uuid",
  "user_id": "uuid",
  "due_date": "2024-12-10"
}
```

### POST /library/return
Return a book.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "transaction_id": "uuid"
}
```

### GET /library/transactions/:user_id
Get user's library transactions.

---

## Fees

### POST /fees
Create fee record for student.

**Permissions:** Admin only

**Request Body:**
```json
{
  "student_id": "uuid",
  "fee_type": "Tuition Fee",
  "amount": 5000,
  "due_date": "2024-12-31",
  "academic_year": "2024-2025",
  "semester": "Fall"
}
```

### GET /fees/student/:student_id
Get student's fee records.

**Query Parameters:**
- `status` - Filter by status (pending, paid, partial, overdue, waived)
- `academic_year` - Filter by academic year

### POST /fees/:id/payment
Record payment for fee.

**Permissions:** Admin only

**Request Body:**
```json
{
  "paid_amount": 2500,
  "payment_method": "Credit Card",
  "transaction_id": "TXN123456"
}
```

### GET /fees/stats
Get fee statistics.

**Permissions:** Admin only

**Query Parameters:**
- `academic_year` - Filter by academic year

---

## Timetable

### POST /timetable
Create timetable entry.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "course_id": "uuid",
  "day_of_week": "Monday",
  "start_time": "09:00",
  "end_time": "10:30",
  "room_number": "A-101",
  "building": "Main Building",
  "class_type": "lecture|lab|tutorial|seminar"
}
```

### GET /timetable/course/:course_id
Get timetable for a course.

### GET /timetable/student/:student_id
Get student's timetable.

### GET /timetable/faculty/:faculty_id
Get faculty's timetable.

### PUT /timetable/:id
Update timetable entry.

**Permissions:** Admin, Faculty

### DELETE /timetable/:id
Delete timetable entry.

**Permissions:** Admin only

---

## Announcements

### POST /announcements
Create announcement.

**Permissions:** Admin, Faculty

**Request Body:**
```json
{
  "title": "Important Notice",
  "content": "Classes will resume on Monday",
  "target_audience": "all|students|faculty|department",
  "department": "Computer Science",
  "priority": "low|normal|high|urgent",
  "expiry_date": "2024-12-31T23:59:59"
}
```

### GET /announcements
Get all announcements.

**Query Parameters:**
- `target_audience` - Filter by audience
- `department` - Filter by department
- `priority` - Filter by priority
- `page` - Page number
- `limit` - Items per page

### GET /announcements/:id
Get announcement by ID.

### PUT /announcements/:id
Update announcement.

**Permissions:** Admin, Faculty

### DELETE /announcements/:id
Delete announcement.

**Permissions:** Admin only

---

## Error Responses

All endpoints may return the following error responses:

**400 Bad Request**
```json
{
  "error": "Missing required fields"
}
```

**401 Unauthorized**
```json
{
  "error": "No token provided"
}
```

**403 Forbidden**
```json
{
  "error": "Access denied. Insufficient permissions."
}
```

**404 Not Found**
```json
{
  "error": "Resource not found"
}
```

**500 Internal Server Error**
```json
{
  "error": "Internal server error"
}
```
