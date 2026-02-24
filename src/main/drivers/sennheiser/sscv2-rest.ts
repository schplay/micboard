import axios, { AxiosInstance } from 'axios'
import https from 'https'
import type { IDeviceDriver } from '../IDeviceDriver'
import type { ChannelState } from '@shared/types'

export class SennheiserSSCv2Driver implements IDeviceDriver {
    private ip: string
    private http: AxiosInstance
    private pollInterval?: NodeJS.Timeout
    private onUpdateCb?: (channel: number, state: Partial<ChannelState>) => void

    constructor(ip: string) {
        this.ip = ip
        // SSCv2 uses HTTPS with self-signed certs
        this.http = axios.create({
            baseURL: `https://${ip}`,
            httpsAgent: new https.Agent({ rejectUnauthorized: false }),
            timeout: 2000
        })
    }

    async connect(): Promise<void> {
        this.pollInterval = setInterval(() => {
            this.poll()
        }, 1000)

        this.poll()
    }

    disconnect(): void {
        if (this.pollInterval) clearInterval(this.pollInterval)
    }

    async getChannelState(_channel: number): Promise<ChannelState> {
        return { status: 'unknown' }
    }

    onUpdate(cb: (channel: number, state: Partial<ChannelState>) => void): void {
        this.onUpdateCb = cb
    }

    private async poll() {
        if (!this.onUpdateCb) return
        try {
            // EW-DX typical SSCv2 JSON structure for rx1
            const payload = { "rx1": { "name": null, "batc": null, "rf": null, "audio": null } }
            const res = await this.http.post('/osc/v2', payload).catch(() => null)

            if (res?.data?.rx1) {
                const parsed = res.data.rx1
                const state: Partial<ChannelState> = { status: 'active' }

                if (parsed.name) state.name = parsed.name
                if (parsed.batc !== undefined && parsed.batc !== null) {
                    state.batteryPercent = parsed.batc
                    state.batteryBars = Math.ceil((parsed.batc / 100) * 5)
                }

                this.onUpdateCb(1, state)
            }
        } catch (e) {
            this.onUpdateCb(1, { status: 'dropout' })
        }
    }
}
