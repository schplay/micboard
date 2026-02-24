import React, { useRef, useState } from 'react'
import { useAppStore } from '../store'
import { Plus, Trash2, Camera, UserSquare2 } from 'lucide-react'
import type { LocalPerson } from '@shared/types'

export function PeopleView() {
    const { people, addPerson, removePerson, updatePerson } = useAppStore()
    const [showForm, setShowForm] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [form, setForm] = useState<Partial<LocalPerson>>({})

    const generateId = () => Math.random().toString(36).substring(2, 9)

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onloadend = () => {
            setForm(prev => ({ ...prev, imageData: reader.result as string }))
        }
        reader.readAsDataURL(file)
    }

    const handleSave = async () => {
        if (!form.name) return
        await addPerson({ ...form, id: generateId() } as LocalPerson)
        setShowForm(false)
        setForm({})
    }

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2>People Profiles</h2>
                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                    <Plus size={16} /> Add Person
                </button>
            </div>

            {showForm && (
                <div className="glass-panel" style={{ marginBottom: '24px', display: 'flex', gap: '24px', alignItems: 'flex-start' }}>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
                        <div
                            style={{
                                width: '120px', height: '120px', borderRadius: '60px',
                                background: form.imageData ? `url(${form.imageData}) center/cover no-repeat` : 'rgba(0,0,0,0.3)',
                                border: '2px dashed var(--border-color)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--text-dim)'
                            }}
                        >
                            {!form.imageData && <Camera size={32} opacity={0.5} />}
                        </div>

                        <button className="btn" onClick={() => fileInputRef.current?.click()} style={{ fontSize: '13px', padding: '6px 12px' }}>
                            Upload Photo
                        </button>
                        <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleImageUpload} />
                    </div>

                    <div style={{ flex: 1 }}>
                        <h3>New Profile</h3>
                        <div className="input-group" style={{ marginTop: '16px', marginBottom: '16px' }}>
                            <label className="input-label">Full Name</label>
                            <input
                                className="input-field"
                                placeholder="e.g. John Doe"
                                value={form.name || ''}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn btn-primary" onClick={handleSave}>Save Profile</button>
                            <button className="btn" onClick={() => { setShowForm(false); setForm({}) }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                {people.map(p => (
                    <div key={p.id} className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
                        <div
                            style={{
                                width: '48px', height: '48px', borderRadius: '24px',
                                background: p.imageData ? `url(${p.imageData}) center/cover no-repeat` : 'var(--bg-panel)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--text-dim)', flexShrink: 0
                            }}
                        >
                            {!p.imageData && <UserSquare2 size={24} />}
                        </div>

                        <div style={{ flex: 1 }}>
                            <h3 style={{ margin: 0, fontSize: '16px' }}>{p.name}</h3>
                            <div style={{ color: 'var(--text-dim)', fontSize: '12px', marginTop: '4px' }}>Local Profile</div>
                        </div>

                        <button className="btn btn-danger" onClick={() => removePerson(p.id)} style={{ padding: '8px' }}>
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}

                {people.length === 0 && !showForm && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-dim)' }}>
                        <UserSquare2 size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                        <p>No local profiles created.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
