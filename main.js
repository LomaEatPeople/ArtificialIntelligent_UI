const { app, BrowserWindow, ipcMain } = require('electron');
const pty = require('node-pty');
const path = require('path');
const { execSync } = require('child_process');

let ptyProcess = null;
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  mainWindow.loadFile('index.html');
}

ipcMain.handle('open-agent', async (event) => {
  if (ptyProcess) return "Running";

  let env = { ...process.env };
  delete env.npm_config_prefix;
  delete env.PREFIX;

  ptyProcess = pty.spawn('bash', ['-i', '-l'], {
    name: 'xterm-color',
    cols: 120,
    rows: 40,
    cwd: process.cwd(),
    env: env
  });

  ptyProcess.onData((data) => {
    if (mainWindow) {
      mainWindow.webContents.send('agent-response', data);
    }
  });

  setTimeout(() => {
    if (ptyProcess) {
      ptyProcess.write('unset npm_config_prefix\r');

      setTimeout(() => {
        ptyProcess.write('oc\r');// command เริ่มต้นของ Agent ที่จะรันอยู่

        setTimeout(() => {
          ptyProcess.write('\r');
        }, 2000); 
      }, 500);
    }
  }, 1000);

  return "Started";
});

ipcMain.on('send-to-agent', (event, text) => {
  if (ptyProcess) ptyProcess.write(text + '\r');
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (ptyProcess) ptyProcess.kill();
  app.quit();
});