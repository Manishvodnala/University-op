const pool = require('../config/database');

// Create fee record
const createFee = async (req, res) => {
  try {
    const {
      student_id,
      fee_type,
      amount,
      due_date,
      academic_year,
      semester
    } = req.body;

    if (!student_id || !fee_type || !amount || !due_date || !academic_year) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO fees (student_id, fee_type, amount, due_date, academic_year, semester)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [student_id, fee_type, amount, due_date, academic_year, semester]
    );

    res.status(201).json({
      message: 'Fee record created successfully',
      fee: result.rows[0]
    });
  } catch (error) {
    console.error('Create fee error:', error);
    res.status(500).json({ error: 'Failed to create fee record' });
  }
};

// Get student fees
const getStudentFees = async (req, res) => {
  try {
    const { student_id } = req.params;
    const { status, academic_year } = req.query;

    let query = 'SELECT * FROM fees WHERE student_id = $1';
    const params = [student_id];
    let paramCount = 2;

    if (status) {
      query += ` AND status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (academic_year) {
      query += ` AND academic_year = $${paramCount}`;
      params.push(academic_year);
    }

    query += ' ORDER BY due_date DESC';

    const result = await pool.query(query, params);

    res.json({ fees: result.rows });
  } catch (error) {
    console.error('Get student fees error:', error);
    res.status(500).json({ error: 'Failed to get student fees' });
  }
};

// Record payment
const recordPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paid_amount, payment_method, transaction_id } = req.body;

    if (!paid_amount || !payment_method) {
      return res.status(400).json({ error: 'Payment amount and method required' });
    }

    // Get current fee
    const feeResult = await pool.query('SELECT * FROM fees WHERE id = $1', [id]);

    if (feeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Fee record not found' });
    }

    const fee = feeResult.rows[0];
    const totalPaid = parseFloat(fee.paid_amount) + parseFloat(paid_amount);
    const amount = parseFloat(fee.amount);

    let status = 'partial';
    if (totalPaid >= amount) {
      status = 'paid';
    } else if (new Date() > new Date(fee.due_date)) {
      status = 'overdue';
    }

    const result = await pool.query(
      `UPDATE fees
       SET paid_amount = $1,
           payment_date = CURRENT_DATE,
           payment_method = $2,
           transaction_id = $3,
           status = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [totalPaid, payment_method, transaction_id, status, id]
    );

    res.json({
      message: 'Payment recorded successfully',
      fee: result.rows[0]
    });
  } catch (error) {
    console.error('Record payment error:', error);
    res.status(500).json({ error: 'Failed to record payment' });
  }
};

// Get fee statistics
const getFeeStats = async (req, res) => {
  try {
    const { academic_year } = req.query;

    let query = `
      SELECT
        COUNT(*) as total_records,
        SUM(amount) as total_amount,
        SUM(paid_amount) as total_paid,
        SUM(amount - paid_amount) as total_pending,
        SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_count,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN status = 'overdue' THEN 1 ELSE 0 END) as overdue_count
      FROM fees
      WHERE 1=1
    `;
    const params = [];

    if (academic_year) {
      query += ' AND academic_year = $1';
      params.push(academic_year);
    }

    const result = await pool.query(query, params);

    res.json({ statistics: result.rows[0] });
  } catch (error) {
    console.error('Get fee stats error:', error);
    res.status(500).json({ error: 'Failed to get fee statistics' });
  }
};

module.exports = {
  createFee,
  getStudentFees,
  recordPayment,
  getFeeStats
};
