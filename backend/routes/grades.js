const express = require('express');
const router = express.Router();
const gradeController = require('../controllers/gradeController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Faculty and admin can manage grades
router.post('/', checkRole('admin', 'faculty'), gradeController.addGrade);
router.get('/enrollment/:enrollment_id', gradeController.getGradesByEnrollment);
router.get('/student/:student_id', gradeController.getStudentGrades);
router.put('/:id', checkRole('admin', 'faculty'), gradeController.updateGrade);
router.delete('/:id', checkRole('admin', 'faculty'), gradeController.deleteGrade);

module.exports = router;
