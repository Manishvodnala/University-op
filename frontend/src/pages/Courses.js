import React from 'react';
import { Typography, Paper, Box } from '@mui/material';

function Courses() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Course Management
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Course management interface coming soon. This will allow you to:
        </Typography>
        <ul>
          <li>View all courses</li>
          <li>Create new courses</li>
          <li>Edit course details</li>
          <li>Manage course enrollments</li>
          <li>Assign faculty to courses</li>
        </ul>
      </Paper>
    </Box>
  );
}

export default Courses;
