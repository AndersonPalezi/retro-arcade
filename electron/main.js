const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

/* Troca de nome na 6.1: a pasta de dados do Windows acompanha o nome do
   app, então, na primeira abertura com o nome novo, copia biblioteca,
   favoritos e configurações da pasta do nome anterior (se existir e a
   nova ainda estiver vazia). Nada é apagado da pasta antiga. */
try {
  const newDataDir = app.getPath('userData');
  const oldDataDir = path.join(app.getPath('appData'), 'Anderson Retro Station');
  if (oldDataDir !== newDataDir
      && !fs.existsSync(path.join(newDataDir, 'Local Storage'))
      && fs.existsSync(path.join(oldDataDir, 'Local Storage'))) {
    fs.cpSync(oldDataDir, newDataDir, { recursive: true });
  }
} catch (e) { console.warn('Migração de dados:', e.message); }

let mainWindow = null;
let splashWindow = null;
let updateReady = false;

/* Uma instância só: abrir de novo foca a janela existente e o instalador
   de atualização nunca encontra arquivos travados por uma segunda cópia. */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function sendUpdate(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('update:event', payload);
  }
}

/* Atualização automática (Windows): electron-updater contra as Releases
   do GitHub (provider configurado no package.json > build.publish).
   Baixa em segundo plano, mostra progresso na página e só reinicia
   quando a pessoa clica em "Reiniciar para atualizar". Os dados do
   usuário (biblioteca/favoritos/configurações) ficam na pasta de dados
   do app e não são tocados pela atualização.
   Se o repositório/Release ainda não existir, o erro é só registrado e
   o app segue funcionando normalmente. */
function setupAutoUpdate() {
  if (!app.isPackaged) return;
  let autoUpdater;
  try {
    autoUpdater = require('electron-updater').autoUpdater;
  } catch (e) {
    console.warn('Atualizador indisponível:', e.message);
    return;
  }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (info) =>
    sendUpdate({ type: 'available', version: info.version }));
  autoUpdater.on('update-not-available', () => sendUpdate({ type: 'none' }));
  autoUpdater.on('download-progress', (p) =>
    sendUpdate({ type: 'progress', percent: p.percent }));
  autoUpdater.on('update-downloaded', (info) => {
    updateReady = true;
    sendUpdate({ type: 'downloaded', version: info.version });
  });
  autoUpdater.on('error', (err) => {
    console.warn('Verificação de atualização falhou:', err && err.message);
    sendUpdate({ type: 'error', message: String(err && err.message || err) });
  });
  const check = () => autoUpdater.checkForUpdates().catch((err) => {
    console.warn('Verificação de atualização falhou:', err && err.message);
    sendUpdate({ type: 'error', message: String(err && err.message || err) });
  });
  ipcMain.handle('update:check', () => { check(); return true; });
  ipcMain.handle('update:install', () => {
    if (updateReady) autoUpdater.quitAndInstall(false, true);
    return updateReady;
  });
  /* Verifica ao abrir (depois da tela de abertura) e a cada 4 horas. */
  setTimeout(check, 4000);
  setInterval(check, 4 * 60 * 60 * 1000);
}

function createSplash() {
  splashWindow = new BrowserWindow({
    width: 640, height: 640, frame: false, resizable: false,
    center: true, alwaysOnTop: true, backgroundColor: '#0d0a26',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
}

function createMain() {
  mainWindow = new BrowserWindow({
    width: 1280, height: 860, minWidth: 420, minHeight: 560,
    show: false, backgroundColor: '#0d0a26',
    title: 'Retro Arcade',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.once('ready-to-show', () => {
    setTimeout(() => {
      if (splashWindow) { splashWindow.close(); splashWindow = null; }
      mainWindow.show();
      mainWindow.focus();
    }, 1600);
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  createSplash();
  createMain();
  setupAutoUpdate();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) { createSplash(); createMain(); }
  });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
