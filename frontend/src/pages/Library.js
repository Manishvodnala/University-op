import React from 'react';
import { Typography, Paper, Box } from '@mui/material';

function Library() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Library Management
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Library management interface coming soon. This will allow you to:
        </Typography>
        <ul>
          <li>Browse book catalog</li>
          <li>Issue and return books</li>
          <li>Track book availability</li>
          <li>Manage fines</li>
          <li>View transaction history</li>
        </ul>
      </Paper>
    </Box>
  );
}

export default Library;
