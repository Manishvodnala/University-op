const pool = require('../config/database');

// Add grade
const addGrade = async (req, res) => {
  try {
    const {
      enrollment_id,
      assessment_type,
      assessment_name,
      max_marks,
      obtained_marks,
      weightage,
      assessment_date,
      remarks
    } = req.body;

    if (!enrollment_id || !assessment_type || !assessment_name || !max_marks || obtained_marks === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO grades (enrollment_id, assessment_type, assessment_name, max_marks, obtained_marks, weightage, assessment_date, remarks)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [enrollment_id, assessment_type, assessment_name, max_marks, obtained_marks, weightage, assessment_date, remarks]
    );

    res.status(201).json({
      message: 'Grade added successfully',
      grade: result.rows[0]
    });
  } catch (error) {
    console.error('Add grade error:', error);
    res.status(500).json({ error: 'Failed to add grade' });
  }
};

// Get grades for an enrollment
const getGradesByEnrollment = async (req, res) => {
  try {
    const { enrollment_id } = req.params;

    const result = await pool.query(
      'SELECT * FROM grades WHERE enrollment_id = $1 ORDER BY assessment_date DESC',
      [enrollment_id]
    );

    res.json({ grades: result.rows });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({ error: 'Failed to get grades' });
  }
};

// Get student grades
const getStudentGrades = async (req, res) => {
  try {
    const { student_id } = req.params;

    const result = await pool.query(
      `SELECT g.*, e.course_id, c.course_code, c.course_name
       FROM grades g
       JOIN enrollments e ON g.enrollment_id = e.id
       JOIN courses c ON e.course_id = c.id
       WHERE e.student_id = $1
       ORDER BY g.assessment_date DESC`,
      [student_id]
    );

    res.json({ grades: result.rows });
  } catch (error) {
    console.error('Get student grades error:', error);
    res.status(500).json({ error: 'Failed to get student grades' });
  }
};

// Update grade
const updateGrade = async (req, res) => {
  try {
    const { id } = req.params;
    const { obtained_marks, weightage, remarks } = req.body;

    const result = await pool.query(
      `UPDATE grades
       SET obtained_marks = COALESCE($1, obtained_marks),
           weightage = COALESCE($2, weightage),
           remarks = COALESCE($3, remarks),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [obtained_marks, weightage, remarks, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Grade not found' });
    }

    res.json({
      message: 'Grade updated successfully',
      grade: result.rows[0]
    });
  } catch (error) {
    console.error('Update grade error:', error);
    res.status(500).json({ error: 'Failed to update grade' });
  }
};

// Delete grade
const deleteGrade = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM grades WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Grade not found' });
    }

    res.json({ message: 'Grade deleted successfully' });
  } catch (error) {
    console.error('Delete grade error:', error);
    res.status(500).json({ error: 'Failed to delete grade' });
  }
};

module.exports = {
  addGrade,
  getGradesByEnrollment,
  getStudentGrades,
  updateGrade,
  deleteGrade
};
