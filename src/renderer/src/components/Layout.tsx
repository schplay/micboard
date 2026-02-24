import React from 'react'
import { Activity, Mic, Settings, MonitorPlay, Layers, Users } from 'lucide-react'

interface LayoutProps {
    children: React.ReactNode
    currentView: string
    onNavigate: (view: string) => void
}

export function Layout({ children, currentView, onNavigate }: LayoutProps) {
    const navItems = [
        { id: 'run', label: 'Run Show', icon: Activity },
        { id: 'templates', label: 'Templates', icon: Layers },
        { id: 'people', label: 'People', icon: Users },
        { id: 'devices', label: 'Wireless Mics', icon: Mic },
        { id: 'consoles', label: 'Consoles', icon: MonitorPlay },
        { id: 'settings', label: 'Settings', icon: Settings },
    ]

    return (
        <div className="app-layout">
            <div className="sidebar">
                <div className="sidebar-logo">
                    <MonitorPlay size={28} color="#00f0ff" />
                    Micboard
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {navItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <div
                                key={item.id}
                                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                                onClick={() => onNavigate(item.id)}
                            >
                                <Icon size={18} />
                                {item.label}
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="main-content">
                {children}
            </div>
        </div>
    )
}
