const { app, BrowserWindow, ipcMain } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

app.commandLine.appendSwitch('enable-unsafe-swiftshader');

function softGlRequested() {
  try {
    const f = path.join(app.getPath('userData'), 'soft-gl.json');
    return JSON.parse(fs.readFileSync(f, 'utf8')).soft === true;
  } catch {
    return false;
  }
}
if (softGlRequested()) app.commandLine.appendSwitch('disable-gpu');

ipcMain.handle('lentretien:get-soft-gl', () => softGlRequested());
ipcMain.handle('lentretien:set-soft-gl', (e, v) => {
  try {
    fs.writeFileSync(path.join(app.getPath('userData'), 'soft-gl.json'), JSON.stringify({ soft: !!v }));
    return true;
  } catch {
    return false;
  }
});

const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function createServer() {
  return http.createServer((req, res) => {
    let p = decodeURIComponent((req.url || '/').split('?')[0]);
    if (p === '/') p = '/index.html';
    const file = path.normalize(path.join(ROOT, p));
    if (!file.startsWith(ROOT)) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(data);
    });
  });
}

let server = null;
let win = null;

function createWindow(port) {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#04050d',
    title: "L'Entretien",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });
  win.loadURL(`http://127.0.0.1:${port}/`);
  win.on('closed', () => {
    win = null;
  });
}

app.whenReady().then(() => {
  server = createServer();
  server.listen(0, '127.0.0.1', () => {
    createWindow(server.address().port);
  });
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && server) createWindow(server.address().port);
  });
});

app.on('window-all-closed', () => {
  if (server) server.close();
  if (process.platform !== 'darwin') app.quit();
});
