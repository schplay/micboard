import * as osc from 'osc'
import type { IConsoleDriver } from './IConsoleDriver'

export class X32Driver implements IConsoleDriver {
    private port: osc.UDPPort | null = null
    private ip: string = ''
    private keepAliveInterval?: NodeJS.Timeout

    async connect(ip: string): Promise<void> {
        this.ip = ip

        return new Promise((resolve, reject) => {
            this.port = new osc.UDPPort({
                localAddress: '0.0.0.0',
                localPort: 0,
                remoteAddress: this.ip,
                remotePort: 10023 // Default X32 OSC port
            })

            this.port.on('ready', () => {
                // X32 requires an /xremote command every 10 seconds to send param updates
                this.keepAliveInterval = setInterval(() => {
                    this.ping()
                }, 8000)
                this.ping()
                resolve()
            })

            this.port.on('error', (err) => {
                console.error('X32 OSC Error:', err)
                reject(err)
            })

            this.port.open()
        })
    }

    disconnect(): void {
        if (this.keepAliveInterval) clearInterval(this.keepAliveInterval)
        if (this.port) {
            this.port.close()
            this.port = null
        }
    }

    private ping() {
        if (this.port) {
            this.port.send({
                address: '/xremote',
                args: []
            })
        }
    }

    async setChannelName(channelIndex: number, name: string): Promise<void> {
        if (!this.port) throw new Error('X32 driver not connected')

        // X32 channel names: /ch/01/config/name
        const chStr = channelIndex.toString().padStart(2, '0')
        const address = `/ch/${chStr}/config/name`

        this.port.send({
            address: address,
            args: [{ type: 's', value: name.substring(0, 12) }]
        })
    }

    async setChannelColor(channelIndex: number, colorIndex: number): Promise<void> {
        if (!this.port) throw new Error('X32 driver not connected')

        const chStr = channelIndex.toString().padStart(2, '0')
        const address = `/ch/${chStr}/config/color`

        this.port.send({
            address: address,
            args: [{ type: 'i', value: colorIndex }]
        })
    }
}
