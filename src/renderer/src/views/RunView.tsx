import React, { useState, useEffect } from 'react'
import { useAppStore } from '../store'
import { Play, ArrowRight, ChevronLeft, CheckCircle2, UploadCloud, Activity } from 'lucide-react'
import type { Template, PCOServiceType, PCOPlan, PCOAssignment, ChannelState } from '@shared/types'
import { StageDisplay } from './StageDisplay'

export function RunView() {
    const { templates, settings, setView, people } = useAppStore()
    const [step, setStep] = useState(1)

    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)

    // PCO State
    const [serviceTypes, setServiceTypes] = useState<PCOServiceType[]>([])
    const [selectedType, setSelectedType] = useState('')
    const [plans, setPlans] = useState<PCOPlan[]>([])
    const [selectedPlan, setSelectedPlan] = useState('')
    const [pcoAssignments, setPcoAssignments] = useState<PCOAssignment[]>([])
    const [loadingPco, setLoadingPco] = useState(false)

    // Mapping State (slotId -> personName)
    const [assignments, setAssignments] = useState<Record<string, string>>({})

    const [pushing, setPushing] = useState(false)

    // Load PCO Service Types
    useEffect(() => {
        if (step === 2 && settings.pcoApplicationId) {
            setLoadingPco(true)
            window.api.getServiceTypes()
                .then(setServiceTypes)
                .catch(console.error)
                .finally(() => setLoadingPco(false))
        }
    }, [step, settings.pcoApplicationId])

    // Load PCO Plans when type selected
    useEffect(() => {
        if (selectedType) {
            setLoadingPco(true)
            window.api.getUpcomingPlans(selectedType)
                .then(setPlans)
                .catch(console.error)
                .finally(() => setLoadingPco(false))
        }
    }, [selectedType])

    // Load PCO Assignments when plan selected
    useEffect(() => {
        if (selectedType && selectedPlan) {
            setLoadingPco(true)
            window.api.getScheduledPeople(selectedType, selectedPlan)
                .then(assignments => {
                    setPcoAssignments(assignments)
                    autoMatchAssignments(assignments)
                })
                .catch(console.error)
                .finally(() => setLoadingPco(false))
        }
    }, [selectedPlan])

    const autoMatchAssignments = (people: PCOAssignment[]) => {
        if (!selectedTemplate) return
        const newmap: Record<string, string> = { ...assignments }

        selectedTemplate.slots.forEach(slot => {
            // Find a person whose PCO position name roughly matches the slot label
            const match = people.find(p => p.positionName.toLowerCase().includes(slot.label.toLowerCase()))
            if (match) {
                newmap[slot.id] = match.personName
            }
        })

        setAssignments(newmap)
    }

    const handlePush = async () => {
        if (!selectedTemplate) return
        setPushing(true)

        // Always sync stage data to the web server, regardless of console status
        try {
            await window.api.setLiveStageData({
                template: selectedTemplate,
                assignments: assignments,
                pcoAssignments: pcoAssignments,
                people: useAppStore.getState().people
            })
        } catch (e) {
            console.error('Failed to sync stage data to web server', e)
        }

        // Also try to push names to the audio console (separate failure domain)
        try {
            await window.api.applyConsoleNames(selectedTemplate.id, assignments)
        } catch (e) {
            console.warn('Failed to push names to console (no console connected?)', e)
        }

        setStep(4) // Stage Display
        setPushing(false)
    }

    if (step === 4 && selectedTemplate) {
        return <StageDisplay template={selectedTemplate} assignments={assignments} pcoAssignments={pcoAssignments} onExit={() => setStep(1)} />
    }

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px', gap: '12px' }}>
                <div style={{ width: 32, height: 32, borderRadius: 16, background: step >= 1 ? 'var(--accent-cyan)' : 'var(--bg-panel)', color: step >= 1 ? '#000' : 'var(--text-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>1</div>
                <div style={{ flex: 1, height: 2, background: step >= 2 ? 'var(--accent-cyan)' : 'var(--border-color)' }}></div>
                <div style={{ width: 32, height: 32, borderRadius: 16, background: step >= 2 ? 'var(--accent-cyan)' : 'var(--bg-panel)', color: step >= 2 ? '#000' : 'var(--text-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>2</div>
                <div style={{ flex: 1, height: 2, background: step >= 3 ? 'var(--accent-cyan)' : 'var(--border-color)' }}></div>
                <div style={{ width: 32, height: 32, borderRadius: 16, background: step >= 3 ? 'var(--accent-cyan)' : 'var(--bg-panel)', color: step >= 3 ? '#000' : 'var(--text-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>3</div>
            </div>

            {step === 1 && (
                <div className="glass-panel fade-in">
                    <h2>Select Template</h2>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '24px' }}>Choose a template to use for this event.</p>

                    <div style={{ display: 'grid', gap: '16px' }}>
                        {templates.map(t => (
                            <div
                                key={t.id}
                                className="glass-panel"
                                style={{ cursor: 'pointer', border: selectedTemplate?.id === t.id ? '2px solid var(--accent-cyan)' : '1px solid transparent', padding: '16px' }}
                                onClick={() => setSelectedTemplate(t)}
                            >
                                <h3 style={{ margin: 0 }}>{t.name}</h3>
                                <div style={{ color: 'var(--text-dim)', fontSize: '13px', marginTop: '4px' }}>{t.slots.length} Slots</div>
                            </div>
                        ))}
                        {templates.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px 20px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                                <p style={{ color: 'var(--text-dim)', marginBottom: '16px' }}>No templates available. You must create one first.</p>
                                <button className="btn btn-primary" onClick={() => setView('templates')}>
                                    Go to Templates <ArrowRight size={16} />
                                </button>
                            </div>
                        )}
                    </div>

                    {templates.length > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <button className="btn btn-primary" disabled={!selectedTemplate} onClick={() => setStep(2)}>
                                Next Phase <ArrowRight size={16} />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {step === 2 && (
                <div className="glass-panel fade-in">
                    <h2>Planning Center Online</h2>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '24px' }}>Select an upcoming service to import assignments, or skip if manual input preferred.</p>

                    {settings.pcoApplicationId ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="input-group">
                                <label className="input-label">Service Type</label>
                                <select className="input-field" value={selectedType} onChange={e => setSelectedType(e.target.value)}>
                                    <option value="">Select Service Type...</option>
                                    {serviceTypes.map(st => <option key={st.id} value={st.id}>{st.name}</option>)}
                                </select>
                            </div>

                            {selectedType && (
                                <div className="input-group fade-in">
                                    <label className="input-label">Upcoming Plans</label>
                                    {loadingPco && !plans.length ? <p style={{ color: 'var(--accent-cyan)' }}>Loading plans...</p> : (
                                        <select className="input-field" value={selectedPlan} onChange={e => setSelectedPlan(e.target.value)}>
                                            <option value="">Select Plan...</option>
                                            {plans.map(p => <option key={p.id} value={p.id}>{p.dates} - {p.title || 'Untitled'}</option>)}
                                        </select>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ padding: '20px', background: 'rgba(255,100,100,0.1)', color: '#ff8a8a', borderRadius: '8px', marginBottom: '16px' }}>
                            Planning Center is not configured in Settings.
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                        <button className="btn" onClick={() => setStep(1)}><ChevronLeft size={16} /> Back</button>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn" onClick={() => setStep(3)}>Skip PCO</button>
                            <button className="btn btn-primary" onClick={() => setStep(3)} disabled={!!(settings.pcoApplicationId && !selectedPlan)}>
                                Continue <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {step === 3 && selectedTemplate && (
                <div className="glass-panel fade-in">
                    <h2>Assign Microphones</h2>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '24px' }}>Verify name assignments before pushing to audio console.</p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 1fr', gap: '24px' }}>
                        {/* Left: Slots mapping */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <h3>Template Slots</h3>
                            {selectedTemplate.slots.map((slot, i) => (
                                <div key={slot.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
                                    <div style={{ width: '24px', textAlign: 'center', color: 'var(--text-dim)', fontWeight: 'bold' }}>{i + 1}</div>
                                    <div style={{ flex: 1 }}>{slot.label}</div>

                                    <select
                                        className="input-field"
                                        style={{ flex: 2, margin: 0, padding: '8px' }}
                                        value={assignments[slot.id] || ''}
                                        onChange={e => setAssignments({ ...assignments, [slot.id]: e.target.value })}
                                    >
                                        <option value="">Unassigned</option>
                                        {/* PCO Options */}
                                        {pcoAssignments.length > 0 && <optgroup label="Planning Center">
                                            {pcoAssignments.map(p => (
                                                <option key={p.personId} value={p.personName}>{p.positionName} — {p.personName}</option>
                                            ))}
                                        </optgroup>}

                                        {/* Local People Options */}
                                        {people.length > 0 && <optgroup label="Local Profiles">
                                            {people.map(p => (
                                                <option key={p.id} value={p.name}>{p.name}</option>
                                            ))}
                                        </optgroup>}

                                        {/* Keep existing custom text if it isn't in dropdowns */}
                                        {assignments[slot.id] &&
                                            !pcoAssignments.find(p => p.personName === assignments[slot.id]) &&
                                            !people.find(p => p.name === assignments[slot.id]) && (
                                                <option value={assignments[slot.id]}>{assignments[slot.id]} (Custom)</option>
                                            )}
                                    </select>
                                </div>
                            ))}
                        </div>

                        {/* Right: Info panel */}
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '12px' }}>
                            <h3 style={{ marginBottom: '16px' }}>PCO Roster</h3>
                            {pcoAssignments.length === 0 ? (
                                <p style={{ color: 'var(--text-dim)' }}>No roster loaded or PCO skipped.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
                                    {pcoAssignments.map((p, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <strong>{p.personName}</strong>
                                            <span style={{ color: 'var(--text-dim)', fontSize: '13px' }}>{p.positionName}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
                        <button className="btn" onClick={() => setStep(2)} disabled={pushing}><ChevronLeft size={16} /> Back</button>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn btn-primary" onClick={handlePush} disabled={pushing}>
                                {pushing ? 'Applying...' : <><UploadCloud size={16} /> Push to Console & Start</>}
                            </button>
                            <button className="btn" onClick={async () => {
                                try {
                                    await window.api.setLiveStageData({
                                        template: selectedTemplate,
                                        assignments: assignments,
                                        pcoAssignments: pcoAssignments,
                                        people: useAppStore.getState().people
                                    })
                                } catch (e) {
                                    console.error('Failed to sync stage data', e)
                                }
                                setStep(4)
                            }} disabled={pushing} style={{ background: 'rgba(0, 240, 255, 0.1)', color: 'var(--accent-cyan)' }}>
                                <Play size={16} /> Start View Only
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
