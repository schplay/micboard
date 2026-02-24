import React, { useEffect } from 'react'
import { Layout } from './components/Layout'
import { StageDisplay } from './views/StageDisplay'
import { useAppStore } from './store'
import { SettingsView } from './views/SettingsView'
import { DevicesView } from './views/DevicesView'
import { ConsolesView } from './views/ConsolesView'
import { TemplatesView } from './views/TemplatesView'
import { PeopleView } from './views/PeopleView'
import { RunView } from './views/RunView'

function App(): JSX.Element {
    const { currentView, setView, loadData } = useAppStore()

    useEffect(() => {
        loadData()
    }, [])

    const renderView = () => {
        switch (currentView) {
            case 'settings':
                return <SettingsView />
            case 'devices':
                return <DevicesView />
            case 'consoles':
                return <ConsolesView />
            case 'templates':
                return <TemplatesView />
            case 'people':
                return <PeopleView />
            case 'run':
                return <RunView />
            default:
                return <div>View not found</div>
        }
    }

    if (window.location.hash === '#stage') {
        return <StageDisplay
            template={{ id: '', name: 'Loading', slots: [] }}
            assignments={{}}
            pcoAssignments={[]}
            onExit={() => { }}
        />
    }

    // If in RunView and it takes over full screen, Layout wraps it but RunView might return fixed absolute
    return (
        <Layout currentView={currentView} onNavigate={setView}>
            {renderView()}
        </Layout>
    )
}

export default App
