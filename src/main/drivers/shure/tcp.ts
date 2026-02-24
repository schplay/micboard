import net from 'net'
import type { IDeviceDriver } from '../IDeviceDriver'
import type { ChannelState } from '@shared/types'

export class ShureTCPDriver implements IDeviceDriver {
    private client: net.Socket | null = null
    private ip: string
    private port: number
    private keepAliveInterval?: NodeJS.Timeout
    private onUpdateCb?: (channel: number, state: Partial<ChannelState>) => void

    constructor(ip: string, port = 2202) {
        this.ip = ip
        this.port = port
    }

    async connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.client = new net.Socket()

            this.client.connect(this.port, this.ip, () => {
                // Start reporting meters (Sample messages) at 1000ms intervals
                this.client?.write('< SET 0 METER_RATE 1000 >\r\n')

                // Polling loop for non-sampled data
                this.keepAliveInterval = setInterval(() => {
                    this.poll()
                }, 5000)

                this.poll()
                resolve()
            })

            this.client.on('data', (data) => {
                this.handleMessage(data.toString())
            })

            this.client.on('error', (err) => {
                console.error('Shure TCP Error:', err)
                reject(err)
            })
        })
    }

    disconnect(): void {
        if (this.keepAliveInterval) clearInterval(this.keepAliveInterval)
        if (this.client) {
            this.client.destroy()
            this.client = null
        }
    }

    async getChannelState(_channel: number): Promise<ChannelState> {
        return { status: 'unknown' }
    }

    onUpdate(cb: (channel: number, state: Partial<ChannelState>) => void): void {
        this.onUpdateCb = cb
    }

    private poll() {
        if (this.client) {
            // Channel 0 means all channels on this receiver
            this.client.write('< GET 0 CHAN_NAME >\r\n')
            this.client.write('< GET 0 BATT_BARS >\r\n')
        }
    }

    private handleMessage(data: string) {
        if (!this.onUpdateCb) return

        // Messages are bounded by < and >
        const messages = data.split('>')
        for (const msg of messages) {
            const clean = msg.replace('<', '').trim()
            if (!clean) continue

            const parts = clean.split(' ')
            const prefix = parts[0]
            if (prefix === 'REP' || prefix === 'REPORT') {
                const channel = parseInt(parts[1], 10)
                const command = parts[2]

                const state: Partial<ChannelState> = { status: 'active' }
                if (command === 'CHAN_NAME') {
                    const nameMatch = clean.match(/\{(.*?)\}/)
                    if (nameMatch) state.name = nameMatch[1]
                } else if (command === 'BATT_BARS') {
                    const bars = parseInt(parts[3], 10)
                    if (!isNaN(bars)) {
                        state.batteryBars = bars
                        state.batteryPercent = (bars / 5) * 100
                    }
                }

                this.onUpdateCb(channel, state)
            }
        }
    }
}
