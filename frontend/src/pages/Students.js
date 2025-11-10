import React from 'react';
import { Typography, Paper, Box } from '@mui/material';

function Students() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Students Management
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Student management interface coming soon. This will allow you to:
        </Typography>
        <ul>
          <li>View all students</li>
          <li>Add new students</li>
          <li>Edit student information</li>
          <li>View student academic records</li>
          <li>Manage student enrollments</li>
        </ul>
      </Paper>
    </Box>
  );
}

export default Students;
