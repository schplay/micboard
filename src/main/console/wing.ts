import * as osc from 'osc'
import type { IConsoleDriver } from './IConsoleDriver'

export class WingDriver implements IConsoleDriver {
    private port: osc.UDPPort | null = null
    private ip: string = ''
    private keepAliveInterval?: NodeJS.Timeout

    async connect(ip: string): Promise<void> {
        this.ip = ip

        return new Promise((resolve, reject) => {
            this.port = new osc.UDPPort({
                localAddress: '0.0.0.0',
                localPort: 0, // Random port for sending
                remoteAddress: this.ip,
                remotePort: 2223 // Default OSC UDP port for Behringer Wing
            })

            this.port.on('ready', () => {
                // Wing requires a subscription or periodic ping to keep connection alive
                this.keepAliveInterval = setInterval(() => {
                    this.ping()
                }, 8000)
                resolve()
            })

            this.port.on('error', (err) => {
                console.error('Wing OSC Error:', err)
                // If not ready yet, reject the connection promise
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
            // generic OSC ping or /xremote equivalent for Wing
            // Wing responds to standard OSC so we send a harmless request like reading firmware version
            this.port.send({
                address: '/info',
                args: []
            })
        }
    }

    async setChannelName(channelIndex: number, name: string): Promise<void> {
        if (!this.port) throw new Error('Wing driver not connected')

        // Wing OSC addressing for channel names is typically /ch/01/cfg/name
        // channelIndex is 1-based, need to pad with 0
        const chStr = channelIndex.toString().padStart(2, '0')
        const address = `/ch/${chStr}/cfg/name`

        this.port.send({
            address: address,
            args: [
                {
                    type: 's',
                    value: name.substring(0, 12) // Limit string length
                }
            ]
        })
    }

    async setChannelColor(channelIndex: number, colorIndex: number): Promise<void> {
        if (!this.port) throw new Error('Wing driver not connected')

        const chStr = channelIndex.toString().padStart(2, '0')
        const address = `/ch/${chStr}/cfg/color`

        this.port.send({
            address: address,
            args: [
                {
                    type: 'i',
                    value: colorIndex // Wing typically maps 0-15 for colors
                }
            ]
        })
    }
}
