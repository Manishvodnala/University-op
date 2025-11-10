import React from 'react';
import { Typography, Paper, Box } from '@mui/material';

function Faculty() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Faculty Management
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Faculty management interface coming soon. This will allow you to:
        </Typography>
        <ul>
          <li>View all faculty members</li>
          <li>Add new faculty</li>
          <li>Edit faculty information</li>
          <li>View faculty course assignments</li>
          <li>Manage office hours</li>
        </ul>
      </Paper>
    </Box>
  );
}

export default Faculty;
