import React, { useState } from 'react'
import { useAppStore } from '../store'
import { Plus, Trash2, Search, Wifi, Mic } from 'lucide-react'
import type { WirelessDevice } from '@shared/types'

export function DevicesView() {
    const { devices, addDevice, removeDevice } = useAppStore()
    const [scanning, setScanning] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [discovered, setDiscovered] = useState<any[]>([])

    const [form, setForm] = useState<Partial<WirelessDevice>>({
        brand: 'shure',
        channelCount: 1,
        port: 2202
    })

    const generateId = () => Math.random().toString(36).substring(2, 9)

    const handleScan = async () => {
        setScanning(true)
        try {
            const results = await window.api.discoverDevices()
            setDiscovered(results)
        } finally {
            setScanning(false)
        }
    }

    const handleSave = async () => {
        if (!form.name || !form.ip) return
        await addDevice({ ...form, id: generateId() } as WirelessDevice)
        setShowForm(false)
        setForm({ brand: 'shure', channelCount: 1, port: 2202 })
    }

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2>Wireless Receivers</h2>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn" onClick={handleScan} disabled={scanning}>
                        <Search size={16} /> {scanning ? 'Scanning...' : 'Scan Network'}
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                        <Plus size={16} /> Add Manually
                    </button>
                </div>
            </div>

            {showForm && (
                <div className="glass-panel" style={{ marginBottom: '24px' }}>
                    <h3>Add Device</h3>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">Name</label>
                            <input
                                className="input-field"
                                placeholder="e.g. ULXD Rack 1"
                                value={form.name || ''}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                            />
                        </div>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">Brand</label>
                            <select className="input-field" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value as any })}>
                                <option value="shure">Shure</option>
                                <option value="sennheiser">Sennheiser</option>
                            </select>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">IP Address</label>
                            <input className="input-field" value={form.ip || ''} onChange={e => setForm({ ...form, ip: e.target.value })} />
                        </div>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">Channels</label>
                            <input type="number" className="input-field" value={form.channelCount || 1} onChange={e => setForm({ ...form, channelCount: parseInt(e.target.value) })} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn btn-primary" onClick={handleSave}>Save Device</button>
                        <button className="btn" onClick={() => setShowForm(false)}>Cancel</button>
                    </div>
                </div>
            )}

            {discovered.length > 0 && (
                <div className="glass-panel" style={{ marginBottom: '24px', borderColor: 'var(--accent-cyan)' }}>
                    <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '16px' }}>Discovered Devices</h3>
                    {discovered.map((d, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '8px' }}>
                            <div>
                                <strong style={{ display: 'block' }}>{d.name || 'Unknown Device'}</strong>
                                <span style={{ color: 'var(--text-dim)', fontSize: '13px' }}>{d.ip} • <span style={{ textTransform: 'capitalize' }}>{d.type}</span></span>
                            </div>
                            <button className="btn" onClick={() => {
                                setForm({ name: d.name, ip: d.ip, brand: d.type === 'shure' ? 'shure' : 'sennheiser', channelCount: 4, port: d.type === 'shure' ? 2202 : 53212 })
                                setShowForm(true)
                                setDiscovered(discovered.filter((_, idx) => idx !== i))
                            }}>
                                <Plus size={16} /> Add
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {devices.map(dev => (
                    <div key={dev.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '18px' }}>{dev.name}</h3>
                                <div style={{ color: 'var(--text-dim)', fontSize: '13px', marginTop: '4px', textTransform: 'capitalize' }}>
                                    {dev.brand} {dev.model || ''} • {dev.channelCount} CH
                                </div>
                            </div>
                            <div style={{ background: 'rgba(0,240,255,0.1)', color: 'var(--accent-cyan)', padding: '6px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Wifi size={14} /> {dev.ip}
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                            <button className="btn btn-danger" onClick={() => removeDevice(dev.id)}>
                                <Trash2 size={16} /> Remove
                            </button>
                        </div>
                    </div>
                ))}
                {devices.length === 0 && !showForm && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-dim)' }}>
                        <Mic size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                        <p>No wireless receivers configured.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
