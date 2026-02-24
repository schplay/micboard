import fs from 'fs'
import path from 'path'
import { app } from 'electron'
import type { WirelessDevice, Template, AudioConsole, AppSettings, LocalPerson, LiveStageData } from '@shared/types'

const userDataPath = app.getPath('userData')
const STORE_FILE = path.join(userDataPath, 'micboard_data.json')

interface StoreData {
    settings: AppSettings;
    devices: WirelessDevice[];
    consoles: AudioConsole[];
    templates: Template[];
    people: LocalPerson[];
    liveStageData?: LiveStageData;
}

const defaultData: StoreData = {
    settings: {},
    devices: [],
    consoles: [],
    templates: [],
    people: []
}

class Store {
    private data: StoreData;

    constructor() {
        this.data = this.readData()
    }

    private readData(): StoreData {
        try {
            if (fs.existsSync(STORE_FILE)) {
                const raw = fs.readFileSync(STORE_FILE, 'utf-8')
                return { ...defaultData, ...JSON.parse(raw) }
            }
        } catch (e) {
            console.error('Failed to read config file', e)
        }
        return defaultData
    }

    private writeData(): void {
        try {
            fs.writeFileSync(STORE_FILE, JSON.stringify(this.data, null, 2))
        } catch (e) {
            console.error('Failed to write config file', e)
        }
    }

    getSettings(): AppSettings {
        return this.data.settings
    }

    setSettings(settings: Partial<AppSettings>): void {
        this.data.settings = { ...this.data.settings, ...settings }
        this.writeData()
    }

    // Devices
    getDevices(): WirelessDevice[] { return this.data.devices }
    addDevice(device: WirelessDevice): void { this.data.devices.push(device); this.writeData() }
    updateDevice(id: string, updates: Partial<WirelessDevice>): void {
        const idx = this.data.devices.findIndex(d => d.id === id)
        if (idx !== -1) {
            this.data.devices[idx] = { ...this.data.devices[idx], ...updates }
            this.writeData()
        }
    }
    removeDevice(id: string): void {
        this.data.devices = this.data.devices.filter(d => d.id !== id)
        this.writeData()
    }

    // Consoles
    getConsoles(): AudioConsole[] { return this.data.consoles }
    addConsole(console: AudioConsole): void { this.data.consoles.push(console); this.writeData() }
    updateConsole(id: string, updates: Partial<AudioConsole>): void {
        const idx = this.data.consoles.findIndex(c => c.id === id)
        if (idx !== -1) {
            this.data.consoles[idx] = { ...this.data.consoles[idx], ...updates }
            this.writeData()
        }
    }
    removeConsole(id: string): void {
        this.data.consoles = this.data.consoles.filter(c => c.id !== id)
        this.writeData()
    }

    // Templates
    getTemplates(): Template[] { return this.data.templates }
    addTemplate(template: Template): void { this.data.templates.push(template); this.writeData() }
    updateTemplate(id: string, updates: Partial<Template>): void {
        const idx = this.data.templates.findIndex(t => t.id === id)
        if (idx !== -1) {
            this.data.templates[idx] = { ...this.data.templates[idx], ...updates }
            this.writeData()
        }
    }
    removeTemplate(id: string): void {
        this.data.templates = this.data.templates.filter(t => t.id !== id)
        this.writeData()
    }

    // People
    getPeople(): LocalPerson[] { return this.data.people || [] }
    addPerson(person: LocalPerson): void {
        if (!this.data.people) this.data.people = []
        this.data.people.push(person)
        this.writeData()
    }
    updatePerson(id: string, updates: Partial<LocalPerson>): void {
        if (!this.data.people) return
        const idx = this.data.people.findIndex(p => p.id === id)
        if (idx !== -1) {
            this.data.people[idx] = { ...this.data.people[idx], ...updates }
            this.writeData()
        }
    }
    removePerson(id: string): void {
        if (!this.data.people) return
        this.data.people = this.data.people.filter(p => p.id !== id)
        this.writeData()
    }
    // Live Stage Data (persisted so external browser can load on app restart)
    getLiveStageData(): LiveStageData | undefined { return this.data.liveStageData }
    setLiveStageData(data: LiveStageData): void {
        this.data.liveStageData = data
        this.writeData()
    }
}

export const store = new Store()
