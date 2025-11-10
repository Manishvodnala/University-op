import React from 'react';
import { Typography, Paper, Box } from '@mui/material';

function Grades() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Grade Management
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Grade management interface coming soon. This will allow you to:
        </Typography>
        <ul>
          <li>View student grades</li>
          <li>Enter grades for assessments</li>
          <li>Calculate GPA</li>
          <li>Generate transcripts</li>
          <li>View grade statistics</li>
        </ul>
      </Paper>
    </Box>
  );
}

export default Grades;
