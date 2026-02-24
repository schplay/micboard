import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { registerIpcHandlers } from './ipc'
import { DeviceManager } from './DeviceManager'
import { consoleManager } from './ConsoleManager'
import { webServer } from './server'
import { store } from './db/store'

function createWindow(): void {
    const mainWindow = new BrowserWindow({
        width: 1024,
        height: 768,
        show: false,
        autoHideMenuBar: true,
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
        }
    })

    mainWindow.on('ready-to-show', () => {
        mainWindow.show()
    })

    mainWindow.webContents.setWindowOpenHandler((details) => {
        shell.openExternal(details.url)
        return { action: 'deny' }
    })

    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
        mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }

    // Init device manager
    const deviceManager = new DeviceManager(mainWindow)
    deviceManager.start()
    // IPC for console pushes
    ipcMain.handle('console:applyNames', async (_, templateId: string, assignments: Record<string, string>) => {
        await consoleManager.applyNames(templateId, assignments)
    })

    // Boot web server
    const settings = store.getSettings()
    const initialPort = settings.webServerPort || 49200
    webServer.start(initialPort)

    // Restore last known stage data so external browsers see it immediately on reconnect
    const savedStageData = store.getLiveStageData()
    if (savedStageData) {
        webServer.setLiveStageData(savedStageData)
    }
}

app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.micboard.app')

    app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window)
    })

    registerIpcHandlers()
    createWindow()

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})
