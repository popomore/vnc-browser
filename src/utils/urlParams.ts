export interface URLConnectionParams {
  host?: string;
  port?: string;
  url?: string;
  username?: string;
  password?: string;
  wss?: boolean;
  autoConnect?: boolean;
}

export function parseURLParams(): URLConnectionParams {
  const params = new URLSearchParams(window.location.search);

  return {
    host: params.get('host') || undefined,
    port: params.get('port') || undefined,
    url: params.get('url') || undefined,
    username: params.get('username') || params.get('user') || undefined,
    password: params.get('password') || params.get('pass') || undefined,
    wss: params.get('wss') === 'true' || params.get('secure') === 'true',
    autoConnect: params.get('autoConnect') === 'true' || params.get('auto') === 'true',
  };
}

export function buildConnectionURL(params: {
  host: string;
  port: string;
  wss: boolean;
}): string {
  const protocol = params.wss ? 'wss' : 'ws';
  return `${protocol}://${params.host}:${params.port}`;
}

export function clearURLParams(): void {
  const url = new URL(window.location.href);
  url.search = '';
  window.history.replaceState({}, '', url);
}
