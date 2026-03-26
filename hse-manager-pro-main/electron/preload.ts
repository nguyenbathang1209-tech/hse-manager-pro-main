// Preload script for Electron
// This script runs in the renderer process before the web page loads
// It can safely expose APIs to the renderer process

import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  app: {
    name: 'HSE Manager Pro',
    version: '1.0.0',
  },
});
