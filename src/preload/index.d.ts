import { ElectronAPI } from '@electron-toolkit/preload'
import type { WirelessDevice, Template, AudioConsole, AppSettings, PCOServiceType, PCOPlan, PCOAssignment, LocalPerson, LiveStageData } from '@shared/types'

declare global {
    interface Window {
        electron: ElectronAPI
        api: {
            getSettings: () => Promise<AppSettings>,
            setSettings: (s: Partial<AppSettings>) => Promise<void>,

            getDevices: () => Promise<WirelessDevice[]>,
            addDevice: (d: WirelessDevice) => Promise<void>,
            updateDevice: (id: string, u: Partial<WirelessDevice>) => Promise<void>,
            removeDevice: (id: string) => Promise<void>,

            getConsoles: () => Promise<AudioConsole[]>,
            addConsole: (c: AudioConsole) => Promise<void>,
            updateConsole: (id: string, u: Partial<AudioConsole>) => Promise<void>,
            removeConsole: (id: string) => Promise<void>,

            getTemplates: () => Promise<Template[]>,
            addTemplate: (t: Template) => Promise<void>,
            updateTemplate: (id: string, u: Partial<Template>) => Promise<void>,
            removeTemplate: (id: string) => Promise<void>,

            getPeople: () => Promise<LocalPerson[]>,
            addPerson: (p: LocalPerson) => Promise<void>,
            updatePerson: (id: string, u: Partial<LocalPerson>) => Promise<void>,
            removePerson: (id: string) => Promise<void>,

            onDeviceUpdate: (callback: (deviceId: string, channel: number, state: any) => void) => (() => void),
            applyConsoleNames: (templateId: string, assignments: Record<string, string>) => Promise<void>,

            getServiceTypes: () => Promise<PCOServiceType[]>,
            getUpcomingPlans: (serviceTypeId: string) => Promise<PCOPlan[]>,
            getScheduledPeople: (serviceTypeId: string, planId: string) => Promise<PCOAssignment[]>,

            discoverDevices: () => Promise<any[]>,
            setLiveStageData: (data: LiveStageData) => Promise<void>
        }
    }
}
