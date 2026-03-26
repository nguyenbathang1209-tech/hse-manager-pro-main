#!/usr/bin/env node

const express = require('express');
const path = require('path');
const { spawn } = require('child_process');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from dist/public
app.use(express.static(path.join(__dirname, 'dist', 'public')));

// Handle client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'public', 'index.html'));
});

const server = app.listen(PORT, () => {
  console.log(`HSE Manager Pro is running on http://localhost:${PORT}`);
  
  // Auto-open browser
  const platform = os.platform();
  const url = `http://localhost:${PORT}`;
  
  if (platform === 'win32') {
    spawn('start', [url], { shell: true });
  } else if (platform === 'darwin') {
    spawn('open', [url]);
  } else {
    spawn('xdg-open', [url]);
  }
});

process.on('SIGINT', () => {
  console.log('\nShutting down...');
  server.close(() => {
    process.exit(0);
  });
});
