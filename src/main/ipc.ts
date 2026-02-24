import { ipcMain, IpcMainInvokeEvent } from 'electron'
import { store } from './db/store'
import { pcoClient } from './pco/client'
import { DeviceDiscovery } from './drivers/discovery'
import { webServer } from './server'
import type { WirelessDevice, Template, AudioConsole, AppSettings, LocalPerson, LiveStageData } from '@shared/types'

export function registerIpcHandlers() {
    ipcMain.handle('store:getSettings', () => store.getSettings())
    ipcMain.handle('store:setSettings', (_e: IpcMainInvokeEvent, s: Partial<AppSettings>) => store.setSettings(s))

    ipcMain.handle('store:getDevices', () => store.getDevices())
    ipcMain.handle('store:addDevice', (_e: IpcMainInvokeEvent, d: WirelessDevice) => store.addDevice(d))
    ipcMain.handle('store:updateDevice', (_e: IpcMainInvokeEvent, id: string, u: Partial<WirelessDevice>) => store.updateDevice(id, u))
    ipcMain.handle('store:removeDevice', (_e: IpcMainInvokeEvent, id: string) => store.removeDevice(id))

    ipcMain.handle('store:getConsoles', () => store.getConsoles())
    ipcMain.handle('store:addConsole', (_e: IpcMainInvokeEvent, c: AudioConsole) => store.addConsole(c))
    ipcMain.handle('store:updateConsole', (_e: IpcMainInvokeEvent, id: string, u: Partial<AudioConsole>) => store.updateConsole(id, u))
    ipcMain.handle('store:removeConsole', (_e: IpcMainInvokeEvent, id: string) => store.removeConsole(id))

    ipcMain.handle('store:getTemplates', () => store.getTemplates())
    ipcMain.handle('store:addTemplate', (_e: IpcMainInvokeEvent, t: Template) => store.addTemplate(t))
    ipcMain.handle('store:updateTemplate', (_e: IpcMainInvokeEvent, id: string, u: Partial<Template>) => store.updateTemplate(id, u))
    ipcMain.handle('store:removeTemplate', (_e: IpcMainInvokeEvent, id: string) => store.removeTemplate(id))

    ipcMain.handle('store:getPeople', () => store.getPeople())
    ipcMain.handle('store:addPerson', (_e: IpcMainInvokeEvent, p: LocalPerson) => store.addPerson(p))
    ipcMain.handle('store:updatePerson', (_e: IpcMainInvokeEvent, id: string, u: Partial<LocalPerson>) => store.updatePerson(id, u))
    ipcMain.handle('store:removePerson', (_e: IpcMainInvokeEvent, id: string) => store.removePerson(id))

    ipcMain.handle('pco:getServiceTypes', () => pcoClient.getServiceTypes())
    ipcMain.handle('pco:getUpcomingPlans', (_e: IpcMainInvokeEvent, serviceTypeId: string) => pcoClient.getUpcomingPlans(serviceTypeId))
    ipcMain.handle('pco:getScheduledPeople', (_e: IpcMainInvokeEvent, serviceTypeId: string, planId: string) => pcoClient.getScheduledPeople(serviceTypeId, planId))

    const discovery = new DeviceDiscovery()
    ipcMain.handle('device:discover', () => discovery.scanNetworks(3000))

    ipcMain.handle('stage:setLive', (_e: IpcMainInvokeEvent, data: LiveStageData) => {
        store.setLiveStageData(data)       // persist to disk so it survives restarts
        webServer.setLiveStageData(data)   // broadcast to connected browsers
    })
}
