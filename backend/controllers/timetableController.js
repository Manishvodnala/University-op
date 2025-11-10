const pool = require('../config/database');

// Create timetable entry
const createTimetableEntry = async (req, res) => {
  try {
    const {
      course_id,
      day_of_week,
      start_time,
      end_time,
      room_number,
      building,
      class_type
    } = req.body;

    if (!course_id || !day_of_week || !start_time || !end_time || !room_number) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO timetable (course_id, day_of_week, start_time, end_time, room_number, building, class_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [course_id, day_of_week, start_time, end_time, room_number, building, class_type]
    );

    res.status(201).json({
      message: 'Timetable entry created successfully',
      timetable: result.rows[0]
    });
  } catch (error) {
    console.error('Create timetable error:', error);
    res.status(500).json({ error: 'Failed to create timetable entry' });
  }
};

// Get timetable for a course
const getCourseTimetable = async (req, res) => {
  try {
    const { course_id } = req.params;

    const result = await pool.query(
      `SELECT t.*, c.course_code, c.course_name
       FROM timetable t
       JOIN courses c ON t.course_id = c.id
       WHERE t.course_id = $1
       ORDER BY
         CASE day_of_week
           WHEN 'Monday' THEN 1
           WHEN 'Tuesday' THEN 2
           WHEN 'Wednesday' THEN 3
           WHEN 'Thursday' THEN 4
           WHEN 'Friday' THEN 5
           WHEN 'Saturday' THEN 6
           WHEN 'Sunday' THEN 7
         END,
         t.start_time`,
      [course_id]
    );

    res.json({ timetable: result.rows });
  } catch (error) {
    console.error('Get course timetable error:', error);
    res.status(500).json({ error: 'Failed to get timetable' });
  }
};

// Get timetable for a student
const getStudentTimetable = async (req, res) => {
  try {
    const { student_id } = req.params;

    const result = await pool.query(
      `SELECT t.*, c.course_code, c.course_name
       FROM timetable t
       JOIN courses c ON t.course_id = c.id
       JOIN enrollments e ON e.course_id = c.id
       WHERE e.student_id = $1 AND e.status = 'enrolled'
       ORDER BY
         CASE day_of_week
           WHEN 'Monday' THEN 1
           WHEN 'Tuesday' THEN 2
           WHEN 'Wednesday' THEN 3
           WHEN 'Thursday' THEN 4
           WHEN 'Friday' THEN 5
           WHEN 'Saturday' THEN 6
           WHEN 'Sunday' THEN 7
         END,
         t.start_time`,
      [student_id]
    );

    res.json({ timetable: result.rows });
  } catch (error) {
    console.error('Get student timetable error:', error);
    res.status(500).json({ error: 'Failed to get student timetable' });
  }
};

// Get timetable for faculty
const getFacultyTimetable = async (req, res) => {
  try {
    const { faculty_id } = req.params;

    const result = await pool.query(
      `SELECT t.*, c.course_code, c.course_name
       FROM timetable t
       JOIN courses c ON t.course_id = c.id
       JOIN course_assignments ca ON ca.course_id = c.id
       WHERE ca.faculty_id = $1
       ORDER BY
         CASE day_of_week
           WHEN 'Monday' THEN 1
           WHEN 'Tuesday' THEN 2
           WHEN 'Wednesday' THEN 3
           WHEN 'Thursday' THEN 4
           WHEN 'Friday' THEN 5
           WHEN 'Saturday' THEN 6
           WHEN 'Sunday' THEN 7
         END,
         t.start_time`,
      [faculty_id]
    );

    res.json({ timetable: result.rows });
  } catch (error) {
    console.error('Get faculty timetable error:', error);
    res.status(500).json({ error: 'Failed to get faculty timetable' });
  }
};

// Update timetable entry
const updateTimetableEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const { day_of_week, start_time, end_time, room_number, building, class_type } = req.body;

    const result = await pool.query(
      `UPDATE timetable
       SET day_of_week = COALESCE($1, day_of_week),
           start_time = COALESCE($2, start_time),
           end_time = COALESCE($3, end_time),
           room_number = COALESCE($4, room_number),
           building = COALESCE($5, building),
           class_type = COALESCE($6, class_type),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [day_of_week, start_time, end_time, room_number, building, class_type, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Timetable entry not found' });
    }

    res.json({
      message: 'Timetable updated successfully',
      timetable: result.rows[0]
    });
  } catch (error) {
    console.error('Update timetable error:', error);
    res.status(500).json({ error: 'Failed to update timetable' });
  }
};

// Delete timetable entry
const deleteTimetableEntry = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM timetable WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Timetable entry not found' });
    }

    res.json({ message: 'Timetable entry deleted successfully' });
  } catch (error) {
    console.error('Delete timetable error:', error);
    res.status(500).json({ error: 'Failed to delete timetable entry' });
  }
};

module.exports = {
  createTimetableEntry,
  getCourseTimetable,
  getStudentTimetable,
  getFacultyTimetable,
  updateTimetableEntry,
  deleteTimetableEntry
};
