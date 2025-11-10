const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Admin and faculty can create announcements
router.post('/', checkRole('admin', 'faculty'), announcementController.createAnnouncement);

// All authenticated users can view announcements
router.get('/', announcementController.getAllAnnouncements);
router.get('/:id', announcementController.getAnnouncementById);

// Admin and faculty can update/delete
router.put('/:id', checkRole('admin', 'faculty'), announcementController.updateAnnouncement);
router.delete('/:id', checkRole('admin'), announcementController.deleteAnnouncement);

module.exports = router;
