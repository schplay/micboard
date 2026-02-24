export interface WirelessDevice {
    id: string;
    brand: 'shure' | 'sennheiser';
    model: string;
    ip: string;
    port: number;
    channelCount: number;
    name: string;
}

export interface MicSlot {
    id: string;
    templateId: string;
    slotIndex: number;
    label: string;
    pcoPositionId?: string;
    deviceId?: string;
    deviceChannel?: number;
    consoleChannelIndex?: number;
}

export interface Template {
    id: string;
    name: string;
    consoleId?: string;
    slots: MicSlot[];
}

export interface LiveStageData {
    template: Template | null;
    assignments: Record<string, string>;
    pcoAssignments: PCOAssignment[];
    people?: LocalPerson[];
}

export interface AudioConsole {
    id: string;
    brand: 'x32' | 'wing';
    ip: string;
    name: string;
}

export interface AppSettings {
    pcoApplicationId?: string;
    pcoSecret?: string;
    webServerPort?: number;
}

export interface ChannelState {
    batteryBars?: number;    // 0-5
    batteryPercent?: number; // 0-100
    rfLevel?: number;        // dBm
    audioLevel?: number;     // dBFS
    transmitterType?: string;
    frequency?: string;
    status: 'active' | 'muted' | 'dropout' | 'unknown';
    name?: string;
}

export interface PCOServiceType {
    id: string
    name: string
}

export interface PCOPlan {
    id: string
    title: string
    dates: string
}

export interface PCOAssignment {
    personId: string
    personName: string
    positionId: string
    positionName: string
    photoUrl?: string
}

export interface LocalPerson {
    id: string
    name: string
    imageData?: string // base64 encoded data URI
}
