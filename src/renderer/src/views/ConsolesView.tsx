import React, { useState } from 'react'
import { useAppStore } from '../store'
import { Plus, Trash2, MonitorPlay } from 'lucide-react'
import type { AudioConsole } from '@shared/types'

export function ConsolesView() {
    const { consoles, addConsole, removeConsole } = useAppStore()
    const [showForm, setShowForm] = useState(false)

    const [form, setForm] = useState<Partial<AudioConsole>>({
        brand: 'x32'
    })

    const generateId = () => Math.random().toString(36).substring(2, 9)

    const handleSave = async () => {
        if (!form.name || !form.ip) return
        await addConsole({ ...form, id: generateId() } as AudioConsole)
        setShowForm(false)
        setForm({ brand: 'x32' })
    }

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2>Audio Consoles</h2>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                    <Plus size={16} /> Add Console
                </button>
            </div>

            {showForm && (
                <div className="glass-panel" style={{ marginBottom: '24px' }}>
                    <h3>Add Console</h3>
                    <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">Name</label>
                            <input
                                className="input-field"
                                placeholder="e.g. FOH X32"
                                value={form.name || ''}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                            />
                        </div>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">Type</label>
                            <select className="input-field" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value as any })}>
                                <option value="x32">Behringer X32 / M32</option>
                                <option value="wing">Behringer WING</option>
                            </select>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">IP Address</label>
                            <input className="input-field" value={form.ip || ''} onChange={e => setForm({ ...form, ip: e.target.value })} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn btn-primary" onClick={handleSave}>Save Console</button>
                        <button className="btn" onClick={() => setShowForm(false)}>Cancel</button>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {consoles.map(con => (
                    <div key={con.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '18px' }}>{con.name}</h3>
                                <div style={{ color: 'var(--text-dim)', fontSize: '13px', marginTop: '4px', textTransform: 'capitalize' }}>
                                    {con.brand === 'x32' ? 'X32 / M32' : 'WING'}
                                </div>
                            </div>
                            <div style={{ background: 'rgba(138,43,226,0.1)', color: 'var(--accent-purple)', padding: '6px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>
                                {con.ip}
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                            <button className="btn btn-danger" onClick={() => removeConsole(con.id)}>
                                <Trash2 size={16} /> Remove
                            </button>
                        </div>
                    </div>
                ))}
                {consoles.length === 0 && !showForm && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-dim)' }}>
                        <MonitorPlay size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                        <p>No audio consoles configured.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
