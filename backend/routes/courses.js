const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Admin and faculty can manage courses
router.post('/', checkRole('admin', 'faculty'), courseController.createCourse);
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);
router.put('/:id', checkRole('admin', 'faculty'), courseController.updateCourse);
router.delete('/:id', checkRole('admin'), courseController.deleteCourse);

// Enrollment management
router.post('/enroll', checkRole('admin', 'faculty'), courseController.enrollStudent);
router.get('/:id/students', courseController.getEnrolledStudents);

module.exports = router;
