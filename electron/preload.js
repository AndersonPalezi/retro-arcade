/* Ponte segura entre a página e o atualizador do Windows.
   A página só recebe eventos de atualização e pode pedir verificar/instalar. */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('retroUpdater', {
  check: () => ipcRenderer.invoke('update:check'),
  install: () => ipcRenderer.invoke('update:install'),
  onEvent: (cb) => {
    ipcRenderer.on('update:event', (_event, payload) => {
      try { cb(payload); } catch (e) { /* página não pronta */ }
    });
  }
});
