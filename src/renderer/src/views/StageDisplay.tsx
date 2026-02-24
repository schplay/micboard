import React, { useEffect, useState, useRef } from 'react'
import { XSquare, Battery, BatteryMedium, BatteryFull, BatteryWarning, Signal, AlertTriangle } from 'lucide-react'
import type { Template, ChannelState, PCOAssignment, LocalPerson } from '@shared/types'
import { useAppStore } from '../store'

interface StageDisplayProps {
    template: Template
    assignments: Record<string, string>
    pcoAssignments: PCOAssignment[]
    onExit: () => void
}

export function StageDisplay({ template, assignments, pcoAssignments, onExit }: StageDisplayProps) {
    const storePeople = useAppStore(state => state.people)
    const [telemetry, setTelemetry] = useState<Record<string, Partial<ChannelState>>>({})
    const [stTemplate, setStTemplate] = useState<Template>(template)
    const [stAssignments, setStAssignments] = useState(assignments)
    const [stPcoAssignments, setStPcoAssignments] = useState(pcoAssignments)
    const [stPeople, setStPeople] = useState<LocalPerson[]>([])

    const templateRef = useRef(stTemplate)
    useEffect(() => {
        templateRef.current = stTemplate
    }, [stTemplate])

    useEffect(() => {
        if (window.api && window.api.onDeviceUpdate) {
            // Electron client mode: register IPC listener for device telemetry
            const removeListener = window.api.onDeviceUpdate((deviceId: string, channel: number, state: any) => {
                const slot = templateRef.current.slots.find(s => s.deviceId === deviceId && s.deviceChannel === channel)
                if (slot) {
                    setTelemetry(prev => ({ ...prev, [slot.id]: { ...prev[slot.id], ...state } }))
                }
            })
            return () => {
                if (removeListener) removeListener()
            }
        } else {
            // External browser mode: Connect via WebSocket
            let ws: WebSocket | null = null;
            let reconnectTimer: any;

            const connect = () => {
                const wsUrl = `ws://${window.location.host}`
                ws = new WebSocket(wsUrl)

                ws.onmessage = (event) => {
                    try {
                        const msg = JSON.parse(event.data)
                        if (msg.type === 'stage:data' && msg.data) {
                            if (msg.data.template) setStTemplate(msg.data.template)
                            if (msg.data.assignments) setStAssignments(msg.data.assignments)
                            if (msg.data.pcoAssignments) setStPcoAssignments(msg.data.pcoAssignments)
                            if (msg.data.people) setStPeople(msg.data.people)
                        } else if (msg.type === 'device:update') {
                            const slot = templateRef.current.slots.find(s => s.deviceId === msg.deviceId && s.deviceChannel === msg.channel)
                            if (slot) {
                                setTelemetry(prev => ({ ...prev, [slot.id]: { ...prev[slot.id], ...msg.state } }))
                            }
                        }
                    } catch (e) {
                        console.error('Failed to parse WS message', e)
                    }
                }

                ws.onclose = () => {
                    reconnectTimer = setTimeout(connect, 2000)
                }
            }

            connect()

            return () => {
                clearTimeout(reconnectTimer)
                if (ws) {
                    ws.onclose = null // prevent queued reconnect
                    ws.close()
                }
            }
        }
    }, [])

    const activePeople = window.api ? storePeople : stPeople;

    const BatteryIcon = ({ bars }: { bars?: number }) => {
        if (bars === undefined) return <Battery />
        if (bars >= 4) return <BatteryFull color="#4ade80" />
        if (bars >= 2) return <BatteryMedium color="#facc15" />
        return <BatteryWarning color="#ef4444" />
    }

    return (
        <div style={{
            position: 'fixed', inset: 0, background: '#000', zIndex: 100,
            display: 'flex', flexDirection: 'column', height: '100vh', padding: '24px'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h1 style={{ color: 'var(--text-dim)', fontSize: '20px', letterSpacing: '2px', textTransform: 'uppercase' }}>
                    Micboard Stage Display
                </h1>
                {window.api && (
                    <button onClick={onExit} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
                        <XSquare size={24} />
                    </button>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', flex: 1, alignContent: 'stretch' }}>
                {stTemplate.slots.map((slot, i) => {
                    const state = telemetry[slot.id] || { status: 'unknown' }
                    const name = stAssignments[slot.id] || 'Unassigned'

                    // Determine image to show for the background
                    let bgImage = ''
                    const localMatch = activePeople.find(p => p.name === name)
                    if (localMatch?.imageData) {
                        bgImage = localMatch.imageData
                    } else {
                        const pcoMatch = stPcoAssignments.find(p => p.personName === name)
                        if (pcoMatch?.photoUrl) bgImage = pcoMatch.photoUrl
                    }

                    return (
                        <div key={slot.id} style={{
                            background: bgImage ? `url(${bgImage}) center/cover no-repeat` : 'var(--bg-panel)',
                            position: 'relative',
                            borderRadius: '12px',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            border: state.status === 'dropout' ? '2px solid #ef4444' : '1px solid rgba(255,255,255,0.05)',
                            boxShadow: state.status === 'dropout' ? '0 0 30px rgba(239,68,68,0.5)' : 'none'
                        }}>
                            {/* Dark gradient overlay up from bottom */}
                            <div style={{
                                position: 'absolute', inset: 0,
                                background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.4) 40%, transparent 100%)',
                                zIndex: 1
                            }} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', zIndex: 2 }}>
                                <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-dim)', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                                    {String(i + 1).padStart(2, '0')}
                                </div>
                                {state.status === 'dropout' && <AlertTriangle color="#ef4444" size={24} />}
                            </div>

                            <div style={{ marginTop: 'auto', padding: '16px', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ fontSize: '32px', fontWeight: 'bold', lineHeight: 1.1, textShadow: '0 2px 8px rgba(0,0,0,0.8)', overflowWrap: 'break-word' }}>
                                    {name}
                                </div>
                                <div style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-dim)', textShadow: '0 1px 4px rgba(0,0,0,0.5)', marginTop: '-8px' }}>
                                    {slot.label}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.4)', padding: '10px 14px', borderRadius: '8px', backdropFilter: 'blur(10px)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text)', fontSize: '14px', fontWeight: 600 }}>
                                        <BatteryIcon bars={state.batteryBars} />
                                        {state.batteryBars !== undefined ? `${state.batteryBars}/5` : '-'}
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: state.status === 'active' ? '#4ade80' : 'var(--text-dim)', fontSize: '14px', fontWeight: 600 }}>
                                        <Signal size={16} />
                                        {state.status === 'active' ? 'ON' : 'OFF'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
