const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, checkRole } = require('../middleware/auth');

// All routes require authentication
router.use(verifyToken);

// Admin and faculty can create students
router.post('/', checkRole('admin', 'faculty'), studentController.createStudent);

// All authenticated users can view students
router.get('/', studentController.getAllStudents);
router.get('/:id', studentController.getStudentById);
router.get('/:id/courses', studentController.getStudentCourses);

// Admin and faculty can update students
router.put('/:id', checkRole('admin', 'faculty'), studentController.updateStudent);

// Only admin can delete students
router.delete('/:id', checkRole('admin'), studentController.deleteStudent);

module.exports = router;
