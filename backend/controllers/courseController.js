const pool = require('../config/database');

// Create course
const createCourse = async (req, res) => {
  try {
    const {
      course_code,
      course_name,
      description,
      department,
      credits,
      semester,
      academic_year,
      max_capacity,
      prerequisites
    } = req.body;

    if (!course_code || !course_name || !department || !credits || !semester || !academic_year) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO courses (course_code, course_name, description, department, credits, semester, academic_year, max_capacity, prerequisites)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [course_code, course_name, description, department, credits, semester, academic_year, max_capacity, prerequisites]
    );

    res.status(201).json({
      message: 'Course created successfully',
      course: result.rows[0]
    });
  } catch (error) {
    console.error('Create course error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    res.status(500).json({ error: 'Failed to create course' });
  }
};

// Get all courses
const getAllCourses = async (req, res) => {
  try {
    const { department, semester, academic_year, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM courses WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (department) {
      query += ` AND department = $${paramCount}`;
      params.push(department);
      paramCount++;
    }

    if (semester) {
      query += ` AND semester = $${paramCount}`;
      params.push(semester);
      paramCount++;
    }

    if (academic_year) {
      query += ` AND academic_year = $${paramCount}`;
      params.push(academic_year);
      paramCount++;
    }

    query += ` ORDER BY course_code LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({ courses: result.rows });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to get courses' });
  }
};

// Get course by ID
const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('SELECT * FROM courses WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course: result.rows[0] });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Failed to get course' });
  }
};

// Update course
const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      course_name,
      description,
      department,
      credits,
      semester,
      academic_year,
      max_capacity,
      prerequisites
    } = req.body;

    const result = await pool.query(
      `UPDATE courses
       SET course_name = COALESCE($1, course_name),
           description = COALESCE($2, description),
           department = COALESCE($3, department),
           credits = COALESCE($4, credits),
           semester = COALESCE($5, semester),
           academic_year = COALESCE($6, academic_year),
           max_capacity = COALESCE($7, max_capacity),
           prerequisites = COALESCE($8, prerequisites),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [course_name, description, department, credits, semester, academic_year, max_capacity, prerequisites, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({
      message: 'Course updated successfully',
      course: result.rows[0]
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
};

// Delete course
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM courses WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
};

// Enroll student in course
const enrollStudent = async (req, res) => {
  try {
    const { course_id, student_id } = req.body;

    if (!course_id || !student_id) {
      return res.status(400).json({ error: 'Course ID and Student ID required' });
    }

    const result = await pool.query(
      'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) RETURNING *',
      [student_id, course_id]
    );

    res.status(201).json({
      message: 'Student enrolled successfully',
      enrollment: result.rows[0]
    });
  } catch (error) {
    console.error('Enroll student error:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Student already enrolled in this course' });
    }
    res.status(500).json({ error: 'Failed to enroll student' });
  }
};

// Get enrolled students in a course
const getEnrolledStudents = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT e.*, s.student_id, u.first_name, u.last_name, u.email
       FROM enrollments e
       JOIN students s ON e.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE e.course_id = $1
       ORDER BY u.last_name, u.first_name`,
      [id]
    );

    res.json({ students: result.rows });
  } catch (error) {
    console.error('Get enrolled students error:', error);
    res.status(500).json({ error: 'Failed to get enrolled students' });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  enrollStudent,
  getEnrolledStudents
};
