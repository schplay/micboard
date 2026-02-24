import { store } from './db/store'
import type { IConsoleDriver } from './console/IConsoleDriver'
import { X32Driver } from './console/x32'
import { WingDriver } from './console/wing'

export class ConsoleManager {
    async applyNames(templateId: string, assignments: Record<string, string>) {
        // assignments: object mapping slotId -> personName
        const template = store.getTemplates().find(t => t.id === templateId)
        if (!template || !template.consoleId) return

        const consoleCfg = store.getConsoles().find(c => c.id === template.consoleId)
        if (!consoleCfg) return

        let driver: IConsoleDriver

        if (consoleCfg.brand === 'x32') {
            driver = new X32Driver()
        } else {
            driver = new WingDriver()
        }

        try {
            await driver.connect(consoleCfg.ip)

            for (const slot of template.slots) {
                if (slot.consoleChannelIndex !== undefined && assignments[slot.id]) {
                    const name = assignments[slot.id]
                    await driver.setChannelName(slot.consoleChannelIndex, name)
                }
            }

            driver.disconnect()
        } catch (e) {
            console.error(`Failed to apply names to console ${consoleCfg.ip}`, e)
            driver.disconnect()
            throw e
        }
    }
}

export const consoleManager = new ConsoleManager()
