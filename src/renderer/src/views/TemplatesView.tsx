import React, { useState } from 'react'
import { useAppStore } from '../store'
import { Plus, Trash2, Edit2, Save, Layers } from 'lucide-react'
import type { Template, MicSlot } from '@shared/types'

export function TemplatesView() {
    const { templates, consoles, devices, addTemplate, updateTemplate, removeTemplate } = useAppStore()
    const [editingId, setEditingId] = useState<string | null>(null)
    const [form, setForm] = useState<Template | null>(null)

    const generateId = () => Math.random().toString(36).substring(2, 9)

    const startNew = () => {
        const newTemplate: Template = {
            id: generateId(),
            name: 'New Template',
            slots: []
        }
        setForm(newTemplate)
        setEditingId(newTemplate.id)
    }

    const edit = (t: Template) => {
        setForm(JSON.parse(JSON.stringify(t)))
        setEditingId(t.id)
    }

    const save = async () => {
        if (!form) return
        const exists = templates.find(t => t.id === form.id)
        if (exists) {
            await updateTemplate(form.id, form)
        } else {
            await addTemplate(form)
        }
        setEditingId(null)
        setForm(null)
    }

    const addSlot = () => {
        if (!form) return
        const newSlot: MicSlot = {
            id: generateId(),
            templateId: form.id,
            slotIndex: form.slots.length,
            label: `Mic ${form.slots.length + 1}`
        }
        setForm({ ...form, slots: [...form.slots, newSlot] })
    }

    const updateSlot = (slotId: string, updates: Partial<MicSlot>) => {
        if (!form) return
        setForm({
            ...form,
            slots: form.slots.map(s => s.id === slotId ? { ...s, ...updates } : s)
        })
    }

    const removeSlot = (slotId: string) => {
        if (!form) return
        setForm({
            ...form,
            slots: form.slots.filter(s => s.id !== slotId)
        })
    }

    if (editingId && form) {
        return (
            <div className="fade-in glass-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h2>Edit Template</h2>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn btn-primary" onClick={save}><Save size={16} /> Save</button>
                        <button className="btn" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                    <div className="input-group" style={{ flex: 2 }}>
                        <label className="input-label">Template Name</label>
                        <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="input-group" style={{ flex: 1 }}>
                        <label className="input-label">Target Console</label>
                        <select className="input-field" value={form.consoleId || ''} onChange={e => setForm({ ...form, consoleId: e.target.value })}>
                            <option value="">None</option>
                            {consoles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                    <h3>Microphone Slots</h3>
                    <button className="btn" onClick={addSlot}><Plus size={16} /> Add Slot</button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {form.slots.map((slot, index) => (
                        <div key={slot.id} style={{ display: 'flex', gap: '16px', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px', alignItems: 'flex-end' }}>
                            <div style={{ color: 'var(--text-dim)', fontWeight: 600, paddingBottom: '12px', width: '24px' }}>{index + 1}</div>

                            <div className="input-group" style={{ margin: 0, flex: 2 }}>
                                <label className="input-label">Label / PCO Role Match</label>
                                <input className="input-field" value={slot.label} onChange={e => updateSlot(slot.id, { label: e.target.value })} />
                            </div>

                            <div className="input-group" style={{ margin: 0, flex: 2 }}>
                                <label className="input-label">Wireless Receiver</label>
                                <select className="input-field" value={slot.deviceId || ''} onChange={e => updateSlot(slot.id, { deviceId: e.target.value })}>
                                    <option value="">Unassigned</option>
                                    {devices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>

                            <div className="input-group" style={{ margin: 0, flex: 1 }}>
                                <label className="input-label">Recv Ch.</label>
                                <input type="number" className="input-field" value={slot.deviceChannel || ''} onChange={e => updateSlot(slot.id, { deviceChannel: parseInt(e.target.value) })} />
                            </div>

                            <div className="input-group" style={{ margin: 0, flex: 1 }}>
                                <label className="input-label">Console Ch.</label>
                                <input type="number" className="input-field" value={slot.consoleChannelIndex || ''} onChange={e => updateSlot(slot.id, { consoleChannelIndex: parseInt(e.target.value) })} />
                            </div>

                            <button className="btn btn-danger" onClick={() => removeSlot(slot.id)} style={{ height: '43px' }}>
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    {form.slots.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-dim)' }}>
                            No slots added yet.
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2>Templates</h2>
                <button className="btn btn-primary" onClick={startNew}>
                    <Plus size={16} /> Create Template
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {templates.map(t => {
                    const consoleObj = consoles.find(c => c.id === t.consoleId)
                    return (
                        <div key={t.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '18px' }}>{t.name}</h3>
                                    <div style={{ color: 'var(--text-dim)', fontSize: '13px', marginTop: '4px' }}>
                                        {t.slots.length} Slots • {consoleObj?.name || 'No Console'}
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid var(--border-color)', gap: '12px' }}>
                                <button className="btn" onClick={() => edit(t)}>
                                    <Edit2 size={16} /> Edit
                                </button>
                                <button className="btn btn-danger" onClick={() => removeTemplate(t.id)}>
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    )
                })}
                {templates.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-dim)' }}>
                        <Layers size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
                        <p>No templates defined.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
