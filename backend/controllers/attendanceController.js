const pool = require('../config/database');

// Mark attendance
const markAttendance = async (req, res) => {
  try {
    const { enrollment_id, attendance_date, status, remarks } = req.body;

    if (!enrollment_id || !attendance_date || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO attendance (enrollment_id, attendance_date, status, remarks, marked_by)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (enrollment_id, attendance_date)
       DO UPDATE SET status = $3, remarks = $4, marked_by = $5
       RETURNING *`,
      [enrollment_id, attendance_date, status, remarks, req.user.id]
    );

    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance: result.rows[0]
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
};

// Bulk mark attendance
const bulkMarkAttendance = async (req, res) => {
  try {
    const { records } = req.body; // Array of {enrollment_id, attendance_date, status, remarks}

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'Invalid attendance records' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const results = [];
      for (const record of records) {
        const result = await client.query(
          `INSERT INTO attendance (enrollment_id, attendance_date, status, remarks, marked_by)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (enrollment_id, attendance_date)
           DO UPDATE SET status = $3, remarks = $4, marked_by = $5
           RETURNING *`,
          [record.enrollment_id, record.attendance_date, record.status, record.remarks, req.user.id]
        );
        results.push(result.rows[0]);
      }

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Bulk attendance marked successfully',
        count: results.length,
        attendance: results
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Bulk mark attendance error:', error);
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
};

// Get attendance for enrollment
const getAttendanceByEnrollment = async (req, res) => {
  try {
    const { enrollment_id } = req.params;
    const { start_date, end_date } = req.query;

    let query = 'SELECT * FROM attendance WHERE enrollment_id = $1';
    const params = [enrollment_id];

    if (start_date) {
      query += ' AND attendance_date >= $2';
      params.push(start_date);
    }

    if (end_date) {
      const endDateParam = start_date ? '$3' : '$2';
      query += ` AND attendance_date <= ${endDateParam}`;
      params.push(end_date);
    }

    query += ' ORDER BY attendance_date DESC';

    const result = await pool.query(query, params);

    res.json({ attendance: result.rows });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Failed to get attendance' });
  }
};

// Get student attendance
const getStudentAttendance = async (req, res) => {
  try {
    const { student_id } = req.params;

    const result = await pool.query(
      `SELECT a.*, e.course_id, c.course_code, c.course_name
       FROM attendance a
       JOIN enrollments e ON a.enrollment_id = e.id
       JOIN courses c ON e.course_id = c.id
       WHERE e.student_id = $1
       ORDER BY a.attendance_date DESC`,
      [student_id]
    );

    res.json({ attendance: result.rows });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({ error: 'Failed to get student attendance' });
  }
};

// Get attendance statistics
const getAttendanceStats = async (req, res) => {
  try {
    const { student_id, course_id } = req.query;

    if (!student_id) {
      return res.status(400).json({ error: 'Student ID required' });
    }

    let query = `
      SELECT
        e.id as enrollment_id,
        c.course_code,
        c.course_name,
        COUNT(*) as total_classes,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_count,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_count,
        ROUND((SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END)::numeric / COUNT(*)::numeric) * 100, 2) as attendance_percentage
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN attendance a ON a.enrollment_id = e.id
      WHERE e.student_id = $1
    `;
    const params = [student_id];

    if (course_id) {
      query += ' AND e.course_id = $2';
      params.push(course_id);
    }

    query += ' GROUP BY e.id, c.course_code, c.course_name';

    const result = await pool.query(query, params);

    res.json({ statistics: result.rows });
  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json({ error: 'Failed to get attendance statistics' });
  }
};

module.exports = {
  markAttendance,
  bulkMarkAttendance,
  getAttendanceByEnrollment,
  getStudentAttendance,
  getAttendanceStats
};
