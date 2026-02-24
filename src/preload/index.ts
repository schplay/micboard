import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { WirelessDevice, Template, AudioConsole, AppSettings, LocalPerson, LiveStageData } from '@shared/types'

const api = {
    getSettings: () => ipcRenderer.invoke('store:getSettings'),
    setSettings: (s: Partial<AppSettings>) => ipcRenderer.invoke('store:setSettings', s),

    getDevices: () => ipcRenderer.invoke('store:getDevices'),
    addDevice: (d: WirelessDevice) => ipcRenderer.invoke('store:addDevice', d),
    updateDevice: (id: string, u: Partial<WirelessDevice>) => ipcRenderer.invoke('store:updateDevice', id, u),
    removeDevice: (id: string) => ipcRenderer.invoke('store:removeDevice', id),

    getConsoles: () => ipcRenderer.invoke('store:getConsoles'),
    addConsole: (c: AudioConsole) => ipcRenderer.invoke('store:addConsole', c),
    updateConsole: (id: string, u: Partial<AudioConsole>) => ipcRenderer.invoke('store:updateConsole', id, u),
    removeConsole: (id: string) => ipcRenderer.invoke('store:removeConsole', id),

    getTemplates: () => ipcRenderer.invoke('store:getTemplates'),
    addTemplate: (t: Template) => ipcRenderer.invoke('store:addTemplate', t),
    updateTemplate: (id: string, u: Partial<Template>) => ipcRenderer.invoke('store:updateTemplate', id, u),
    removeTemplate: (id: string) => ipcRenderer.invoke('store:removeTemplate', id),

    getPeople: () => ipcRenderer.invoke('store:getPeople'),
    addPerson: (p: LocalPerson) => ipcRenderer.invoke('store:addPerson', p),
    updatePerson: (id: string, u: Partial<LocalPerson>) => ipcRenderer.invoke('store:updatePerson', id, u),
    removePerson: (id: string) => ipcRenderer.invoke('store:removePerson', id),

    onDeviceUpdate: (callback: (deviceId: string, channel: number, state: any) => void) => {
        const handler = (_e: any, deviceId: string, channel: number, state: any) => callback(deviceId, channel, state)
        ipcRenderer.on('device:update', handler)
        return () => ipcRenderer.removeListener('device:update', handler)
    },

    applyConsoleNames: (templateId: string, assignments: Record<string, string>) =>
        ipcRenderer.invoke('console:applyNames', templateId, assignments),

    getServiceTypes: () => ipcRenderer.invoke('pco:getServiceTypes'),
    getUpcomingPlans: (serviceTypeId: string) => ipcRenderer.invoke('pco:getUpcomingPlans', serviceTypeId),
    getScheduledPeople: (serviceTypeId: string, planId: string) => ipcRenderer.invoke('pco:getScheduledPeople', serviceTypeId, planId),

    discoverDevices: () => ipcRenderer.invoke('device:discover'),

    setLiveStageData: (data: LiveStageData) => ipcRenderer.invoke('stage:setLive', data)
}

if (process.contextIsolated) {
    try {
        contextBridge.exposeInMainWorld('electron', electronAPI)
        contextBridge.exposeInMainWorld('api', api)
    } catch (error) {
        console.error(error)
    }
} else {
    // @ts-ignore
    window.electron = electronAPI
    // @ts-ignore
    window.api = api
}
