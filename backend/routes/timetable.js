const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Admin and faculty can manage timetable
router.post('/', checkRole('admin', 'faculty'), timetableController.createTimetableEntry);
router.get('/course/:course_id', timetableController.getCourseTimetable);
router.get('/student/:student_id', timetableController.getStudentTimetable);
router.get('/faculty/:faculty_id', timetableController.getFacultyTimetable);
router.put('/:id', checkRole('admin', 'faculty'), timetableController.updateTimetableEntry);
router.delete('/:id', checkRole('admin'), timetableController.deleteTimetableEntry);

module.exports = router;
