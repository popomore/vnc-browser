import { useState } from 'react'
import { ConnectionForm } from './components/ConnectionForm'
import { NoVNCViewer } from './components/NoVNCViewer'
import './App.css'

function App() {
  const [connectionUrl, setConnectionUrl] = useState<string>('')
  const [connectionUsername, setConnectionUsername] = useState<string>('')
  const [connectionPassword, setConnectionPassword] = useState<string>('')
  const [isConnecting, setIsConnecting] = useState(false)

  const handleConnect = (url: string, username?: string, password?: string) => {
    setConnectionUrl(url)
    setConnectionUsername(username || '')
    setConnectionPassword(password || '')
    setIsConnecting(true)
  }

  const handleVNCConnect = () => {
    setIsConnecting(false)
  }

  const handleVNCDisconnect = () => {
    setIsConnecting(false)
  }

  const handleVNCError = (error: Error) => {
    console.error('VNC Error:', error)
    setIsConnecting(false)
  }

  const handleDisconnect = () => {
    setConnectionUrl('')
    setConnectionUsername('')
    setConnectionPassword('')
    setIsConnecting(false)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Browser VNC Client</h1>
        {connectionUrl && (
          <button className="disconnect-btn" onClick={handleDisconnect}>
            New Connection
          </button>
        )}
      </header>
      
      <main className="app-main">
        {!connectionUrl ? (
          <ConnectionForm 
            onConnect={handleConnect}
            isConnecting={isConnecting}
          />
        ) : (
          <NoVNCViewer
            url={connectionUrl}
            username={connectionUsername}
            password={connectionPassword}
            onConnect={handleVNCConnect}
            onDisconnect={handleVNCDisconnect}
            onError={handleVNCError}
          />
        )}
      </main>
    </div>
  )
}

export default App
