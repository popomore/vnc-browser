import React, { useRef, useEffect, useState, useCallback } from 'react';
import './VNCViewer.css';

// @ts-expect-error - noVNC types not available
import RFB from '@novnc/novnc/lib/rfb';

interface NoVNCViewerProps {
  url: string;
  username?: string;
  password?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

export const NoVNCViewer: React.FC<NoVNCViewerProps> = ({
  url,
  username,
  password,
  onConnect,
  onDisconnect,
  onError,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const rfbRef = useRef<typeof RFB | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState<string>('Ready');

  const handleConnect = useCallback(() => {
    if (!canvasRef.current) {
      setStatus('Canvas not ready');
      return;
    }

    try {
      setStatus('Connecting...');

      // Prepare credentials
      const credentials: Record<string, string> = {};
      if (username) credentials.username = username;
      if (password) credentials.password = password;

      // Create RFB client
      const rfb = new RFB(canvasRef.current, url, {
        credentials: credentials,
        shared: true,
      });

      // Set up event handlers
      rfb.addEventListener('connect', () => {
        console.log('noVNC: Connected');
        setIsConnected(true);
        setStatus('Connected');
        onConnect?.();
      });

      rfb.addEventListener('disconnect', (event: CustomEvent) => {
        console.log('noVNC: Disconnected', event.detail);
        setIsConnected(false);
        setStatus('Disconnected');
        onDisconnect?.();
        rfbRef.current = null;
      });

      rfb.addEventListener('credentialsrequired', (event: CustomEvent) => {
        console.log('noVNC: Credentials required', event.detail);
        if (event.detail.types.includes('password') && password) {
          rfb.sendCredentials({ password });
        } else if (event.detail.types.includes('username') && username && password) {
          rfb.sendCredentials({ username, password });
        } else {
          const error = new Error('Credentials required but not provided');
          setStatus(`Error: ${error.message}`);
          onError?.(error);
        }
      });

      rfb.addEventListener('securityfailure', (event: CustomEvent) => {
        console.error('noVNC: Security failure', event.detail);
        const error = new Error(`Security failure: ${event.detail.reason}`);
        setStatus(`Error: ${error.message}`);
        onError?.(error);
      });

      rfb.addEventListener('clipboard', (event: CustomEvent) => {
        console.log('noVNC: Clipboard', event.detail);
      });

      rfb.addEventListener('bell', () => {
        console.log('noVNC: Bell');
      });

      rfb.addEventListener('desktopname', (event: CustomEvent) => {
        console.log('noVNC: Desktop name', event.detail.name);
        document.title = `VNC - ${event.detail.name}`;
      });

      // Configure RFB settings
      rfb.scaleViewport = false;
      rfb.resizeSession = false;

      rfbRef.current = rfb;

    } catch (error) {
      const err = error instanceof Error ? error : new Error('Connection failed');
      console.error('noVNC: Connection error', err);
      setStatus(`Error: ${err.message}`);
      onError?.(err);
    }
  }, [url, username, password, onConnect, onDisconnect, onError]);

  const handleDisconnect = useCallback(() => {
    if (rfbRef.current) {
      rfbRef.current.disconnect();
      rfbRef.current = null;
    }
  }, []);

  // Auto-connect when URL changes
  useEffect(() => {
    if (url) {
      handleConnect();
    }

    return () => {
      handleDisconnect();
    };
  }, [url, username, password, handleConnect, handleDisconnect]);


  // Handle container focus for keyboard events
  useEffect(() => {
    const container = canvasRef.current;
    if (container) {
      container.tabIndex = 0; // Make it focusable
      container.focus();
    }
  }, []);


  return (
    <div className="vnc-viewer">
      <div className="vnc-status">
        <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
          {status}
        </span>
        <div className="vnc-controls">
          {!isConnected ? (
            <button onClick={handleConnect} disabled={!url}>
              Connect
            </button>
          ) : (
            <button onClick={handleDisconnect}>
              Disconnect
            </button>
          )}
        </div>
      </div>
      <div className="vnc-canvas-container">
        <div
          ref={canvasRef}
          className="vnc-canvas"
          style={{
            width: '100%',
            height: '100%',
            minHeight: '400px',
            background: '#000',
          }}
        />
      </div>
    </div>
  );
};