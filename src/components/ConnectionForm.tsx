import React, { useState, useEffect, useCallback } from 'react';
import { parseURLParams, buildConnectionURL, clearURLParams, type URLConnectionParams } from '../utils/urlParams';
import './ConnectionForm.css';

interface ConnectionFormProps {
  onConnect: (url: string, username?: string, password?: string) => void;
  isConnecting: boolean;
}

export const ConnectionForm: React.FC<ConnectionFormProps> = ({
  onConnect,
  isConnecting,
}) => {
  const [url, setUrl] = useState('');
  const [host, setHost] = useState('localhost');
  const [port, setPort] = useState('6080');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [useWSS, setUseWSS] = useState(false);
  const [customUrl, setCustomUrl] = useState(false);
  const [urlParams, setUrlParams] = useState<URLConnectionParams | null>(null);

  const handleAutoConnect = useCallback((params: URLConnectionParams) => {
    let connectionUrl: string;

    if (params.url) {
      connectionUrl = params.url;
    } else if (params.host && params.port) {
      connectionUrl = buildConnectionURL({
        host: params.host,
        port: params.port,
        wss: params.wss || false,
      });
    } else {
      return; // Cannot auto-connect without proper URL info
    }

    onConnect(connectionUrl, params.username, params.password);

    // Clear URL params after auto-connect to keep URL clean
    clearURLParams();
  }, [onConnect]);

  // Parse URL parameters on component mount
  useEffect(() => {
    const params = parseURLParams();
    if (Object.keys(params).some(key => params[key as keyof URLConnectionParams] !== undefined)) {
      setUrlParams(params);

      // Populate form fields from URL params
      if (params.host) setHost(params.host);
      if (params.port) setPort(params.port);
      if (params.url) {
        setUrl(params.url);
        setCustomUrl(true);
      }
      if (params.username) setUsername(params.username);
      if (params.password) setPassword(params.password);
      if (params.wss) setUseWSS(params.wss);

      // Auto-connect if requested
      if (params.autoConnect) {
        setTimeout(() => {
          handleAutoConnect(params);
        }, 100);
      }
    }
  }, [handleAutoConnect]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let connectionUrl;
    if (customUrl) {
      connectionUrl = url;
    } else {
      const protocol = useWSS ? 'wss' : 'ws';
      connectionUrl = `${protocol}://${host}:${port}`;
    }

    onConnect(connectionUrl, username || undefined, password || undefined);
  };

  return (
    <div className="connection-form">
      <h2>Connect to VNC Server</h2>
      {urlParams && (
        <div className="url-params-notice">
          <p>🔗 Connection details loaded from URL parameters</p>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="form-toggle">
          <label>
            <input
              type="radio"
              checked={!customUrl}
              onChange={() => setCustomUrl(false)}
            />
            Host & Port
          </label>
          <label>
            <input
              type="radio"
              checked={customUrl}
              onChange={() => setCustomUrl(true)}
            />
            Custom URL
          </label>
        </div>

        {!customUrl ? (
          <div className="host-port-form">
            <div className="form-group">
              <label htmlFor="host">Host:</label>
              <input
                id="host"
                type="text"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="localhost"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="port">Port:</label>
              <input
                id="port"
                type="number"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                placeholder="6080"
                min="1"
                max="65535"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="username">Username (optional):</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password (optional):</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="VNC password"
                autoComplete="current-password"
              />
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={useWSS}
                  onChange={(e) => setUseWSS(e.target.checked)}
                />
                Use secure connection (WSS)
              </label>
            </div>

            <div className="connection-preview">
              <strong>Connection URL:</strong>
              <code>{useWSS ? 'wss' : 'ws'}://{host}:{port}</code>
            </div>
          </div>
        ) : (
          <div className="custom-url-form">
            <div className="form-group">
              <label htmlFor="url">WebSocket URL:</label>
              <input
                id="url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="ws://localhost:6080 or wss://vnc.example.com/websockify"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="username-custom">Username (optional):</label>
              <input
                id="username-custom"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password-custom">Password (optional):</label>
              <input
                id="password-custom"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="VNC password"
                autoComplete="current-password"
              />
            </div>
          </div>
        )}

        <div className="form-actions">
          <button
            type="submit"
            disabled={isConnecting || (!customUrl && (!host || !port)) || (customUrl && !url)}
          >
            {isConnecting ? 'Connecting...' : 'Connect'}
          </button>
        </div>
      </form>

      <div className="connection-help">
        <h3>Connection Help</h3>
        <ul>
          <li>Make sure your VNC server supports WebSocket connections (websockify proxy)</li>
          <li>Default VNC port is usually 5900 + display number (e.g., :1 = port 5901)</li>
          <li>Use WSS for secure connections over HTTPS</li>
          <li>Username and password are optional - leave empty for servers without authentication</li>
          <li>For custom URLs, include the full WebSocket path if needed</li>
        </ul>

        <h4>URL Parameters</h4>
        <p>You can pre-fill connection details using URL parameters:</p>
        <ul>
          <li><code>?host=localhost&port=6080&username=admin&password=secret</code></li>
          <li><code>?url=ws://example.com:6080&user=admin&pass=secret&auto=true</code></li>
          <li><code>?host=example.com&port=6080&wss=true&autoConnect=true</code></li>
        </ul>
      </div>
    </div>
  );
};
