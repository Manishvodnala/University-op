const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/libraryController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Admin and faculty can manage books
router.post('/books', checkRole('admin', 'faculty'), libraryController.addBook);
router.get('/books', libraryController.getAllBooks);

// Issue and return books
router.post('/issue', checkRole('admin', 'faculty'), libraryController.issueBook);
router.post('/return', checkRole('admin', 'faculty'), libraryController.returnBook);

// Get transactions
router.get('/transactions/:user_id', libraryController.getUserTransactions);

module.exports = router;
