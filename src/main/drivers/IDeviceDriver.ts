import type { ChannelState } from '@shared/types'

export interface IDeviceDriver {
    /**
     * Connect to the hardware receiver
     */
    connect(): Promise<void>;

    /**
     * Disconnect and clean up resources
     */
    disconnect(): void;

    /**
     * Poll for the current state of a specific channel (1-indexed)
     */
    getChannelState(channel: number): Promise<ChannelState>;

    /**
     * Register a callback to receive real-time updates for channel telemetry
     */
    onUpdate(cb: (channel: number, state: Partial<ChannelState>) => void): void;
}
