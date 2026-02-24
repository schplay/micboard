import React, { useState, useEffect } from 'react'
import { useAppStore } from '../store'
import { Save, Check } from 'lucide-react'

export function SettingsView() {
    const { settings, setSettings } = useAppStore()
    const [appId, setAppId] = useState('')
    const [secret, setSecret] = useState('')
    const [port, setPort] = useState(49200)
    const [saved, setSaved] = useState(false)

    // Sync internal state when store loads
    useEffect(() => {
        setAppId(settings.pcoApplicationId || '')
        setSecret(settings.pcoSecret || '')
        if (settings.webServerPort) setPort(settings.webServerPort)
    }, [settings])

    const handleSave = async () => {
        await setSettings({
            pcoApplicationId: appId,
            pcoSecret: secret,
            webServerPort: port
        })
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    return (
        <div className="fade-in">
            <h2 style={{ marginBottom: '24px' }}>Settings</h2>

            <div className="glass-panel" style={{ maxWidth: '600px' }}>
                <h3 style={{ marginBottom: '16px', color: 'var(--accent-cyan)' }}>Planning Center Online Integration</h3>
                <p style={{ color: 'var(--text-dim)', marginBottom: '24px', fontSize: '14px', lineHeight: '1.5' }}>
                    To pull scheduled services and team members, create a Personal Access Token in your Planning Center developer settings and paste the credentials here.
                </p>

                <div className="input-group">
                    <label className="input-label">Application ID</label>
                    <input
                        type="text"
                        className="input-field"
                        value={appId}
                        onChange={e => setAppId(e.target.value)}
                        placeholder="paste your application id here"
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Secret</label>
                    <input
                        type="password"
                        className="input-field"
                        value={secret}
                        onChange={e => setSecret(e.target.value)}
                        placeholder="paste your secret here"
                    />
                </div>

                <button className="btn btn-primary" onClick={handleSave} style={{ marginTop: '8px', marginBottom: '32px' }}>
                    {saved ? <><Check size={18} /> Saved</> : <><Save size={18} /> Save Credentials</>}
                </button>

                <h3 style={{ marginBottom: '16px', color: 'var(--accent-cyan)', borderTop: '1px solid var(--border-color)', paddingTop: '32px' }}>External Stage Display</h3>
                <p style={{ color: 'var(--text-dim)', marginBottom: '24px', fontSize: '14px', lineHeight: '1.5' }}>
                    Micboard runs an internal web server to broadcast the stage display to external browsers, tablets, or phones on the same network. Set the port number below.
                </p>
                <div className="input-group">
                    <label className="input-label">Web Server Port</label>
                    <input
                        type="number"
                        className="input-field"
                        value={port}
                        onChange={e => setPort(parseInt(e.target.value))}
                        placeholder="49200"
                    />
                </div>

                <div style={{ marginTop: '16px', padding: '16px', background: 'rgba(0, 240, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
                    <p style={{ margin: 0, fontSize: '14px', fontFamily: 'monospace' }}>
                        Local Access: <a href={`http://localhost:${port}/#stage`} target="_blank" rel="noreferrer">http://localhost:{port}/#stage</a>
                    </p>
                </div>
            </div>
        </div>
    )
}
