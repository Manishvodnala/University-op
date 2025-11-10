const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Faculty and admin can mark attendance
router.post('/', checkRole('admin', 'faculty'), attendanceController.markAttendance);
router.post('/bulk', checkRole('admin', 'faculty'), attendanceController.bulkMarkAttendance);

// Get attendance records
router.get('/enrollment/:enrollment_id', attendanceController.getAttendanceByEnrollment);
router.get('/student/:student_id', attendanceController.getStudentAttendance);
router.get('/stats', attendanceController.getAttendanceStats);

module.exports = router;
