#!/usr/bin/env node

const { execSync } = require('child_process');
const os = require('os');

console.log('Installing Ollama for local AI integration...');

const platform = os.platform();

try {
  if (platform === 'win32') {
    // Windows
    console.log('Downloading Ollama for Windows...');
    execSync('curl -fsSL https://ollama.ai/install.sh | sh', { stdio: 'inherit' });
  } else if (platform === 'darwin') {
    // macOS
    console.log('Downloading Ollama for macOS...');
    execSync('curl -fsSL https://ollama.ai/install.sh | sh', { stdio: 'inherit' });
  } else if (platform === 'linux') {
    // Linux
    console.log('Downloading Ollama for Linux...');
    execSync('curl -fsSL https://ollama.ai/install.sh | sh', { stdio: 'inherit' });
  } else {
    throw new Error(`Unsupported platform: ${platform}`);
  }

  console.log('Ollama installed successfully!');
  console.log('Pulling llama3 model...');
  execSync('ollama pull llama3', { stdio: 'inherit' });

  console.log('Ollama setup complete!');
  console.log('Start Ollama server with: ollama serve');
} catch (error) {
  console.error('Failed to install Ollama:', error.message);
  process.exit(1);
}