import express from 'express'
import http from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import path from 'path'
import { store } from './db/store'
import type { LiveStageData, ChannelState } from '@shared/types'

export class WebServer {
    private app = express()
    private server = http.createServer(this.app)
    private wss = new WebSocketServer({ server: this.server })
    private activeData: LiveStageData | null = null
    private clients: Set<WebSocket> = new Set()

    constructor() {
        this.app.use(express.static(path.join(__dirname, '../renderer')))
        this.app.use(express.json())

        this.app.get('/api/stage-data', (_req, res) => {
            res.json(this.activeData)
        })

        this.wss.on('connection', (ws) => {
            this.clients.add(ws)
            ws.on('close', () => this.clients.delete(ws))

            // Send current state immediately on connect
            if (this.activeData) {
                ws.send(JSON.stringify({ type: 'stage:data', data: this.activeData }))
            }
        })
    }

    public setLiveStageData(data: LiveStageData) {
        this.activeData = data
        // Broadcast the new layout to all connected browsers
        this.clients.forEach(c => {
            if (c.readyState === WebSocket.OPEN) {
                c.send(JSON.stringify({ type: 'stage:data', data }))
            }
        })
    }

    public broadcastTelemetry(deviceId: string, channel: number, state: Partial<ChannelState>) {
        const msg = JSON.stringify({ type: 'device:update', deviceId, channel, state })
        this.clients.forEach(c => {
            if (c.readyState === WebSocket.OPEN) {
                c.send(msg)
            }
        })
    }

    public start(initialPort: number) {
        this.stop()
        this.server.removeAllListeners('error')

        let currentPort = initialPort

        this.server.on('error', (e: any) => {
            if (e.code === 'EADDRINUSE') {
                console.warn(`Port ${currentPort} in use, trying ${currentPort + 1}...`)
                currentPort++
                this.server.listen(currentPort, '0.0.0.0')
            } else {
                console.error('Web server error', e)
            }
        })

        this.server.listen(currentPort, '0.0.0.0', () => {
            console.log(`Internal stage display web server running on port ${currentPort}`)
            if (currentPort !== initialPort) {
                store.setSettings({ webServerPort: currentPort })
            }
        })
    }

    public stop() {
        if (this.server.listening) {
            this.server.close()
        }
    }
}

export const webServer = new WebServer()
