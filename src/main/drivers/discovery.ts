import { Bonjour, Browser } from 'bonjour-service'

export interface DiscoveredDevice {
    ip: string
    name: string
    type: 'shure' | 'sennheiser' | 'x32' | 'wing'
    model?: string
}

export class DeviceDiscovery {
    private bonjour = new Bonjour()

    async scanNetworks(timeoutMs = 5000): Promise<DiscoveredDevice[]> {
        return new Promise((resolve) => {
            const found: DiscoveredDevice[] = []
            const browsers: Browser[] = []

            // Sennheiser broadcasts _ssc._tcp
            browsers.push(this.bonjour.find({ type: 'ssc' }, (service) => {
                if (service.addresses && service.addresses.length > 0) {
                    found.push({
                        ip: service.addresses[0],
                        name: service.name,
                        type: 'sennheiser'
                    })
                }
            }))

            // Shure might broadcast _osc._tcp or proprietary UDP
            browsers.push(this.bonjour.find({ type: 'osc' }, (service) => {
                if (service.addresses && service.addresses.length > 0) {
                    found.push({
                        ip: service.addresses[0],
                        name: service.name,
                        type: 'shure'
                    })
                }
            }))

            setTimeout(() => {
                browsers.forEach(b => b.stop())
                // Deduplicate by IP
                const unique = Array.from(new Map(found.map(item => [item.ip, item])).values())
                resolve(unique)
            }, timeoutMs)
        })
    }
}
