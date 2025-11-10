const pool = require('../config/database');

// Create announcement
const createAnnouncement = async (req, res) => {
  try {
    const {
      title,
      content,
      target_audience,
      department,
      priority,
      expiry_date
    } = req.body;

    if (!title || !content || !target_audience) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO announcements (title, content, created_by, target_audience, department, priority, expiry_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [title, content, req.user.id, target_audience, department, priority, expiry_date]
    );

    res.status(201).json({
      message: 'Announcement created successfully',
      announcement: result.rows[0]
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ error: 'Failed to create announcement' });
  }
};

// Get all announcements
const getAllAnnouncements = async (req, res) => {
  try {
    const { target_audience, department, priority, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT a.*, u.first_name, u.last_name
      FROM announcements a
      JOIN users u ON a.created_by = u.id
      WHERE a.is_active = true
        AND (a.expiry_date IS NULL OR a.expiry_date > CURRENT_TIMESTAMP)
    `;
    const params = [];
    let paramCount = 1;

    if (target_audience) {
      query += ` AND (a.target_audience = $${paramCount} OR a.target_audience = 'all')`;
      params.push(target_audience);
      paramCount++;
    }

    if (department) {
      query += ` AND (a.department = $${paramCount} OR a.department IS NULL)`;
      params.push(department);
      paramCount++;
    }

    if (priority) {
      query += ` AND a.priority = $${paramCount}`;
      params.push(priority);
      paramCount++;
    }

    query += ` ORDER BY
      CASE priority
        WHEN 'urgent' THEN 1
        WHEN 'high' THEN 2
        WHEN 'normal' THEN 3
        WHEN 'low' THEN 4
      END,
      a.publish_date DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({ announcements: result.rows });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({ error: 'Failed to get announcements' });
  }
};

// Get announcement by ID
const getAnnouncementById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT a.*, u.first_name, u.last_name, u.email
       FROM announcements a
       JOIN users u ON a.created_by = u.id
       WHERE a.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({ announcement: result.rows[0] });
  } catch (error) {
    console.error('Get announcement error:', error);
    res.status(500).json({ error: 'Failed to get announcement' });
  }
};

// Update announcement
const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, target_audience, department, priority, expiry_date, is_active } = req.body;

    const result = await pool.query(
      `UPDATE announcements
       SET title = COALESCE($1, title),
           content = COALESCE($2, content),
           target_audience = COALESCE($3, target_audience),
           department = COALESCE($4, department),
           priority = COALESCE($5, priority),
           expiry_date = COALESCE($6, expiry_date),
           is_active = COALESCE($7, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [title, content, target_audience, department, priority, expiry_date, is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({
      message: 'Announcement updated successfully',
      announcement: result.rows[0]
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({ error: 'Failed to update announcement' });
  }
};

// Delete announcement
const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM announcements WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
};

module.exports = {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement
};
