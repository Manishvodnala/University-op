const pool = require('../config/database');

// Create faculty profile
const createFaculty = async (req, res) => {
  try {
    const {
      user_id,
      faculty_id,
      department,
      designation,
      specialization,
      joining_date,
      office_location,
      office_hours
    } = req.body;

    if (!user_id || !faculty_id || !department || !designation || !joining_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO faculty (user_id, faculty_id, department, designation, specialization, joining_date, office_location, office_hours)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [user_id, faculty_id, department, designation, specialization, joining_date, office_location, office_hours]
    );

    res.status(201).json({
      message: 'Faculty profile created successfully',
      faculty: result.rows[0]
    });
  } catch (error) {
    console.error('Create faculty error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Faculty ID already exists' });
    }
    res.status(500).json({ error: 'Failed to create faculty profile' });
  }
};

// Get all faculty
const getAllFaculty = async (req, res) => {
  try {
    const { department, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT f.*, u.first_name, u.last_name, u.email, u.phone
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (department) {
      query += ` AND f.department = $${paramCount}`;
      params.push(department);
      paramCount++;
    }

    query += ` ORDER BY u.last_name, u.first_name LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({ faculty: result.rows });
  } catch (error) {
    console.error('Get faculty error:', error);
    res.status(500).json({ error: 'Failed to get faculty' });
  }
};

// Get faculty by ID
const getFacultyById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT f.*, u.first_name, u.last_name, u.email, u.phone
       FROM faculty f
       JOIN users u ON f.user_id = u.id
       WHERE f.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    res.json({ faculty: result.rows[0] });
  } catch (error) {
    console.error('Get faculty error:', error);
    res.status(500).json({ error: 'Failed to get faculty' });
  }
};

// Update faculty
const updateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const { department, designation, specialization, office_location, office_hours } = req.body;

    const result = await pool.query(
      `UPDATE faculty
       SET department = COALESCE($1, department),
           designation = COALESCE($2, designation),
           specialization = COALESCE($3, specialization),
           office_location = COALESCE($4, office_location),
           office_hours = COALESCE($5, office_hours),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [department, designation, specialization, office_location, office_hours, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    res.json({
      message: 'Faculty updated successfully',
      faculty: result.rows[0]
    });
  } catch (error) {
    console.error('Update faculty error:', error);
    res.status(500).json({ error: 'Failed to update faculty' });
  }
};

// Get faculty courses
const getFacultyCourses = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT ca.*, c.course_code, c.course_name, c.semester, c.academic_year
       FROM course_assignments ca
       JOIN courses c ON ca.course_id = c.id
       WHERE ca.faculty_id = $1
       ORDER BY c.semester, c.course_code`,
      [id]
    );

    res.json({ courses: result.rows });
  } catch (error) {
    console.error('Get faculty courses error:', error);
    res.status(500).json({ error: 'Failed to get faculty courses' });
  }
};

module.exports = {
  createFaculty,
  getAllFaculty,
  getFacultyById,
  updateFaculty,
  getFacultyCourses
};
