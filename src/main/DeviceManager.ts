import { BrowserWindow } from 'electron'
import { store } from './db/store'
import type { IDeviceDriver } from './drivers/IDeviceDriver'
import { ShureTCPDriver } from './drivers/shure/tcp'
import { SennheiserSSCv1Driver } from './drivers/sennheiser/sscv1-udp'
import { SennheiserSSCv2Driver } from './drivers/sennheiser/sscv2-rest'
import { webServer } from './server'

export class DeviceManager {
    private drivers = new Map<string, IDeviceDriver>()

    constructor(private window: BrowserWindow) { }

    async start() {
        const devices = store.getDevices()
        for (const dev of devices) {
            this.connectDevice(dev.id)
        }
    }

    async connectDevice(id: string) {
        if (this.drivers.has(id)) return
        const dev = store.getDevices().find(d => d.id === id)
        if (!dev) return

        let driver: IDeviceDriver | null = null

        if (dev.brand === 'shure') {
            driver = new ShureTCPDriver(dev.ip, dev.port || 2202)
        } else if (dev.brand === 'sennheiser') {
            if (dev.model?.toUpperCase().includes('EW-DX')) {
                driver = new SennheiserSSCv2Driver(dev.ip)
            } else {
                driver = new SennheiserSSCv1Driver(dev.ip, dev.port || 53212)
            }
        }

        if (driver) {
            this.drivers.set(id, driver)

            driver.onUpdate((channel, state) => {
                // Broadcast telemetry to React frontend
                this.window.webContents.send('device:update', id, channel, state)
                // Broadcast telemetry to External WebServer subscribers
                webServer.broadcastTelemetry(id, channel, state)
            })

            try {
                await driver.connect()
            } catch (e) {
                console.error(`Failed to connect device ${id} (${dev.ip})`, e)
            }
        }
    }

    disconnectDevice(id: string) {
        const driver = this.drivers.get(id)
        if (driver) {
            driver.disconnect()
            this.drivers.delete(id)
        }
    }
}
