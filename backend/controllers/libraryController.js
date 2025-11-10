const pool = require('../config/database');

// Add book
const addBook = async (req, res) => {
  try {
    const {
      isbn,
      title,
      author,
      publisher,
      publication_year,
      category,
      total_copies,
      shelf_location,
      description
    } = req.body;

    if (!title || !author) {
      return res.status(400).json({ error: 'Title and author required' });
    }

    const available_copies = total_copies || 1;

    const result = await pool.query(
      `INSERT INTO library_books (isbn, title, author, publisher, publication_year, category, total_copies, available_copies, shelf_location, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [isbn, title, author, publisher, publication_year, category, total_copies, available_copies, shelf_location, description]
    );

    res.status(201).json({
      message: 'Book added successfully',
      book: result.rows[0]
    });
  } catch (error) {
    console.error('Add book error:', error);
    res.status(500).json({ error: 'Failed to add book' });
  }
};

// Get all books
const getAllBooks = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM library_books WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (category) {
      query += ` AND category = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (search) {
      query += ` AND (title ILIKE $${paramCount} OR author ILIKE $${paramCount} OR isbn ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    query += ` ORDER BY title LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({ books: result.rows });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ error: 'Failed to get books' });
  }
};

// Issue book
const issueBook = async (req, res) => {
  try {
    const { book_id, user_id, due_date } = req.body;

    if (!book_id || !user_id || !due_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if book is available
    const bookResult = await pool.query(
      'SELECT available_copies FROM library_books WHERE id = $1',
      [book_id]
    );

    if (bookResult.rows.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    if (bookResult.rows[0].available_copies <= 0) {
      return res.status(400).json({ error: 'Book not available' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Issue book
      const issueResult = await client.query(
        `INSERT INTO library_transactions (book_id, user_id, due_date)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [book_id, user_id, due_date]
      );

      // Update available copies
      await client.query(
        'UPDATE library_books SET available_copies = available_copies - 1 WHERE id = $1',
        [book_id]
      );

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Book issued successfully',
        transaction: issueResult.rows[0]
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Issue book error:', error);
    res.status(500).json({ error: 'Failed to issue book' });
  }
};

// Return book
const returnBook = async (req, res) => {
  try {
    const { transaction_id } = req.body;

    if (!transaction_id) {
      return res.status(400).json({ error: 'Transaction ID required' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Get transaction
      const transResult = await client.query(
        'SELECT * FROM library_transactions WHERE id = $1',
        [transaction_id]
      );

      if (transResult.rows.length === 0) {
        throw new Error('Transaction not found');
      }

      const transaction = transResult.rows[0];

      if (transaction.status === 'returned') {
        throw new Error('Book already returned');
      }

      // Calculate fine if overdue
      const returnDate = new Date();
      const dueDate = new Date(transaction.due_date);
      let fineAmount = 0;

      if (returnDate > dueDate) {
        const daysOverdue = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
        fineAmount = daysOverdue * 5; // $5 per day
      }

      // Update transaction
      const updateResult = await client.query(
        `UPDATE library_transactions
         SET return_date = CURRENT_DATE,
             fine_amount = $1,
             status = 'returned'
         WHERE id = $2
         RETURNING *`,
        [fineAmount, transaction_id]
      );

      // Update available copies
      await client.query(
        'UPDATE library_books SET available_copies = available_copies + 1 WHERE id = $1',
        [transaction.book_id]
      );

      await client.query('COMMIT');

      res.json({
        message: 'Book returned successfully',
        transaction: updateResult.rows[0]
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ error: error.message || 'Failed to return book' });
  }
};

// Get user transactions
const getUserTransactions = async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await pool.query(
      `SELECT lt.*, lb.title, lb.author, lb.isbn
       FROM library_transactions lt
       JOIN library_books lb ON lt.book_id = lb.id
       WHERE lt.user_id = $1
       ORDER BY lt.issue_date DESC`,
      [user_id]
    );

    res.json({ transactions: result.rows });
  } catch (error) {
    console.error('Get user transactions error:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
};

module.exports = {
  addBook,
  getAllBooks,
  issueBook,
  returnBook,
  getUserTransactions
};
