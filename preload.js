const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lentretien', {
  getSoftGl: () => ipcRenderer.invoke('lentretien:get-soft-gl'),
  setSoftGl: (v) => ipcRenderer.invoke('lentretien:set-soft-gl', v),
});
