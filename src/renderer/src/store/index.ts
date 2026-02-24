import { create } from 'zustand'
import type { WirelessDevice, Template, AudioConsole, AppSettings, LocalPerson } from '@shared/types'

interface AppState {
    currentView: string;
    setView: (view: string) => void;

    settings: AppSettings;
    devices: WirelessDevice[];
    consoles: AudioConsole[];
    templates: Template[];
    people: LocalPerson[];

    loadData: () => Promise<void>;

    setSettings: (settings: Partial<AppSettings>) => Promise<void>;

    addDevice: (device: WirelessDevice) => Promise<void>;
    updateDevice: (id: string, updates: Partial<WirelessDevice>) => Promise<void>;
    removeDevice: (id: string) => Promise<void>;

    addConsole: (console: AudioConsole) => Promise<void>;
    updateConsole: (id: string, updates: Partial<AudioConsole>) => Promise<void>;
    removeConsole: (id: string) => Promise<void>;

    addTemplate: (template: Template) => Promise<void>;
    updateTemplate: (id: string, updates: Partial<Template>) => Promise<void>;
    removeTemplate: (id: string) => Promise<void>;

    addPerson: (person: LocalPerson) => Promise<void>;
    updatePerson: (id: string, updates: Partial<LocalPerson>) => Promise<void>;
    removePerson: (id: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
    currentView: 'run',
    setView: (view: string) => set({ currentView: view }),

    settings: {},
    devices: [],
    consoles: [],
    templates: [],
    people: [],

    loadData: async () => {
        if (!window.api) return
        const [settings, devices, consoles, templates, people] = await Promise.all([
            window.api.getSettings(),
            window.api.getDevices(),
            window.api.getConsoles(),
            window.api.getTemplates(),
            window.api.getPeople()
        ])
        set({ settings, devices, consoles, templates, people })
    },

    setSettings: async (settings) => {
        await window.api.setSettings(settings)
        set({ settings: { ...get().settings, ...settings } })
    },

    addDevice: async (device) => {
        await window.api.addDevice(device)
        set({ devices: [...get().devices, device] })
    },
    updateDevice: async (id, updates) => {
        await window.api.updateDevice(id, updates)
        set({ devices: get().devices.map(d => d.id === id ? { ...d, ...updates } : d) })
    },
    removeDevice: async (id) => {
        await window.api.removeDevice(id)
        set({ devices: get().devices.filter(d => d.id !== id) })
    },

    addConsole: async (console) => {
        await window.api.addConsole(console)
        set({ consoles: [...get().consoles, console] })
    },
    updateConsole: async (id, updates) => {
        await window.api.updateConsole(id, updates)
        set({ consoles: get().consoles.map(c => c.id === id ? { ...c, ...updates } : c) })
    },
    removeConsole: async (id) => {
        await window.api.removeConsole(id)
        set({ consoles: get().consoles.filter(c => c.id !== id) })
    },

    addTemplate: async (template) => {
        await window.api.addTemplate(template)
        set({ templates: [...get().templates, template] })
    },
    updateTemplate: async (id, updates) => {
        await window.api.updateTemplate(id, updates)
        set({ templates: get().templates.map(t => t.id === id ? { ...t, ...updates } : t) })
    },
    removeTemplate: async (id) => {
        await window.api.removeTemplate(id)
        set({ templates: get().templates.filter(t => t.id !== id) })
    },

    addPerson: async (person) => {
        await window.api.addPerson(person)
        set({ people: [...get().people, person] })
    },
    updatePerson: async (id, updates) => {
        await window.api.updatePerson(id, updates)
        set({ people: get().people.map(p => p.id === id ? { ...p, ...updates } : p) })
    },
    removePerson: async (id) => {
        await window.api.removePerson(id)
        set({ people: get().people.filter(p => p.id !== id) })
    }
}))
