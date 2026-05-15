import { contextBridge, ipcRenderer } from 'electron';
import { IPC, ApiContract, ClipItem, Settings } from '../shared/types';

const api: ApiContract = {
  list: () => ipcRenderer.invoke(IPC.list) as Promise<ClipItem[]>,
  pick: (id) => ipcRenderer.invoke(IPC.pick, id) as Promise<void>,
  remove: (id) => ipcRenderer.invoke(IPC.remove, id) as Promise<void>,
  togglePin: (id) => ipcRenderer.invoke(IPC.togglePin, id) as Promise<void>,
  clear: () => ipcRenderer.invoke(IPC.clear) as Promise<void>,
  hide: () => ipcRenderer.invoke(IPC.hide) as Promise<void>,
  getSettings: () => ipcRenderer.invoke(IPC.getSettings) as Promise<Settings>,
  setSettings: (s) => ipcRenderer.invoke(IPC.setSettings, s) as Promise<Settings>,
  onItemsChanged: (cb) => {
    const listener = () => cb();
    ipcRenderer.on(IPC.itemsChanged, listener);
    return () => ipcRenderer.off(IPC.itemsChanged, listener);
  },
};

contextBridge.exposeInMainWorld('cliboard', api);
