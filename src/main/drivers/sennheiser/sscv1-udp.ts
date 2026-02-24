import dgram from 'dgram'
import type { IDeviceDriver } from '../IDeviceDriver'
import type { ChannelState } from '@shared/types'

export class SennheiserSSCv1Driver implements IDeviceDriver {
    private ip: string
    private port: number
    private client: dgram.Socket | null = null
    private onUpdateCb?: (channel: number, state: Partial<ChannelState>) => void
    private pollInterval?: NodeJS.Timeout

    constructor(ip: string, port = 53212) {
        this.ip = ip
        this.port = port
    }

    async connect(): Promise<void> {
        this.client = dgram.createSocket('udp4')

        this.client.on('message', (msg) => {
            this.handleMessage(msg.toString())
        })

        this.client.on('error', (err) => {
            console.error(`Sennheiser UDP error (${this.ip}):`, err)
        })

        // Start polling every second
        this.pollInterval = setInterval(() => {
            this.poll()
        }, 1000)

        this.poll()
        return Promise.resolve()
    }

    disconnect(): void {
        if (this.pollInterval) clearInterval(this.pollInterval)
        if (this.client) {
            this.client.close()
            this.client = null
        }
    }

    async getChannelState(_channel: number): Promise<ChannelState> {
        return {
            status: 'unknown'
        }
    }

    onUpdate(cb: (channel: number, state: Partial<ChannelState>) => void): void {
        this.onUpdateCb = cb
    }

    private poll() {
        // Basic SSC status request for rx1
        const req = `{"rx1":{"name":?,"batc":?,"rf":?,"audio":?}}`
        if (this.client) {
            this.client.send(req, this.port, this.ip)
        }
    }

    private handleMessage(data: string) {
        try {
            const parsed = JSON.parse(data)
            if (parsed.rx1 && this.onUpdateCb) {
                const state: Partial<ChannelState> = { status: 'active' }
                if (parsed.rx1.name !== undefined) state.name = parsed.rx1.name

                // Handle battery
                if (parsed.rx1.batc !== undefined) {
                    const batc = parseInt(parsed.rx1.batc, 10)
                    if (!isNaN(batc)) {
                        state.batteryPercent = batc
                        state.batteryBars = Math.ceil((batc / 100) * 5)
                    }
                }

                this.onUpdateCb(1, state)
            }
        } catch (e) {
            // Silently ignore parse errors for partial chunks
        }
    }
}
