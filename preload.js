const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  openAgent: () => ipcRenderer.invoke('open-agent'),
  sendToAgent: (text) => ipcRenderer.send('send-to-agent', text),
  onAgentResponse: (callback) => ipcRenderer.on('agent-response', (event, data) => callback(data))
});