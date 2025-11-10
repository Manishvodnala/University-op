const express = require('express');
const router = express.Router();
const facultyController = require('../controllers/facultyController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

router.post('/', checkRole('admin'), facultyController.createFaculty);
router.get('/', facultyController.getAllFaculty);
router.get('/:id', facultyController.getFacultyById);
router.put('/:id', checkRole('admin', 'faculty'), facultyController.updateFaculty);
router.get('/:id/courses', facultyController.getFacultyCourses);

module.exports = router;
