export interface IConsoleDriver {
    /**
     * Connect to the audio console via network
     */
    connect(ip: string): Promise<void>;

    /**
     * Disconnect and clean up resources
     */
    disconnect(): void;

    /**
     * Set the text string on a specific channel's scribble strip
     */
    setChannelName(channelIndex: number, name: string): Promise<void>;

    /**
     * Set the color on a specific channel's scribble strip
     */
    setChannelColor(channelIndex: number, colorIndex: number): Promise<void>;
}
