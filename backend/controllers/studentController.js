const pool = require('../config/database');

// Create student profile
const createStudent = async (req, res) => {
  try {
    const {
      user_id,
      student_id,
      department,
      program,
      year_of_study,
      enrollment_date
    } = req.body;

    if (!user_id || !student_id || !department || !program || !year_of_study || !enrollment_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO students (user_id, student_id, department, program, year_of_study, enrollment_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [user_id, student_id, department, program, year_of_study, enrollment_date]
    );

    res.status(201).json({
      message: 'Student profile created successfully',
      student: result.rows[0]
    });
  } catch (error) {
    console.error('Create student error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Student ID already exists' });
    }
    res.status(500).json({ error: 'Failed to create student profile' });
  }
};

// Get all students
const getAllStudents = async (req, res) => {
  try {
    const { department, program, status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT s.*, u.first_name, u.last_name, u.email, u.phone
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (department) {
      query += ` AND s.department = $${paramCount}`;
      params.push(department);
      paramCount++;
    }

    if (program) {
      query += ` AND s.program = $${paramCount}`;
      params.push(program);
      paramCount++;
    }

    if (status) {
      query += ` AND s.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    query += ` ORDER BY s.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM students s WHERE 1=1';
    const countParams = [];
    let countParamIndex = 1;

    if (department) {
      countQuery += ` AND s.department = $${countParamIndex}`;
      countParams.push(department);
      countParamIndex++;
    }

    if (program) {
      countQuery += ` AND s.program = $${countParamIndex}`;
      countParams.push(program);
      countParamIndex++;
    }

    if (status) {
      countQuery += ` AND s.status = $${countParamIndex}`;
      countParams.push(status);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      students: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ error: 'Failed to get students' });
  }
};

// Get student by ID
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT s.*, u.first_name, u.last_name, u.email, u.phone, u.address, u.date_of_birth, u.gender
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE s.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ student: result.rows[0] });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ error: 'Failed to get student' });
  }
};

// Update student
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { department, program, year_of_study, status, gpa, credits_completed } = req.body;

    const result = await pool.query(
      `UPDATE students
       SET department = COALESCE($1, department),
           program = COALESCE($2, program),
           year_of_study = COALESCE($3, year_of_study),
           status = COALESCE($4, status),
           gpa = COALESCE($5, gpa),
           credits_completed = COALESCE($6, credits_completed),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [department, program, year_of_study, status, gpa, credits_completed, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({
      message: 'Student updated successfully',
      student: result.rows[0]
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ error: 'Failed to update student' });
  }
};

// Delete student
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM students WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ error: 'Failed to delete student' });
  }
};

// Get student's enrolled courses
const getStudentCourses = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT e.*, c.course_code, c.course_name, c.credits, c.semester
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.student_id = $1
       ORDER BY e.enrollment_date DESC`,
      [id]
    );

    res.json({ courses: result.rows });
  } catch (error) {
    console.error('Get student courses error:', error);
    res.status(500).json({ error: 'Failed to get student courses' });
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getStudentCourses
};
