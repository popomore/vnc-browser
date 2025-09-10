# VNC Browser

Browser-native VNC client supporting WebSocket connections, authentication, and automated setup via URL parameters. Deployable on Cloudflare.

https://vnc-browser.chuo.me

## Features

- 🌐 WebSocket-based VNC connection (ws:// and wss://)
- 🔐 VNC authentication support (username + password)
- 🔗 URL parameter support for automated connections
- 🖱️ Full mouse and keyboard input support
- 🎨 Canvas-based remote desktop display
- 📱 Responsive design
- ⚡ Fast and lightweight
- 🔒 Secure (supports WSS for encrypted connections)
- ☁️ Optimized for Cloudflare Pages deployment

## Usage

### Connecting to a VNC Server

1. **Prerequisites**: Your VNC server must support WebSocket connections. This typically requires a WebSocket proxy like `websockify`.

2. **Setup websockify** (if needed):
   ```bash
   # Install websockify
   pip install websockify

   # Start websockify proxy (example)
   websockify --verbose localhost:6080 localhost:5900
   ```

3. **Connect via the web interface**:
   - Enter your VNC server details (host and port)
   - Enter username and password if required (leave empty for no authentication)
   - Or use a custom WebSocket URL
   - Click "Connect"

## URL Parameters (Browser Integration)

You can pre-configure connections using URL parameters, perfect for bookmarks, browser tools, or embedded usage:

### Basic Usage

```
https://your-vnc-client.pages.dev/?host=192.168.1.100&port=6080&username=admin&password=secret
```

### Auto-Connect
```
https://your-vnc-client.pages.dev/?url=ws://example.com:6080&user=admin&pass=secret&auto=true
```

### Supported Parameters

| Parameter | Aliases | Description | Example |
|-----------|---------|-------------|---------|
| `host` | - | VNC server hostname/IP | `host=192.168.1.100` |
| `port` | - | VNC server port | `port=6080` |
| `url` | - | Custom WebSocket URL | `url=ws://example.com:6080` |
| `username` | `user` | Username for authentication | `username=admin` |
| `password` | `pass` | Password for authentication | `password=secret123` |
| `wss` | `secure` | Use secure WebSocket (true/false) | `wss=true` |
| `autoConnect` | `auto` | Auto-connect on load (true/false) | `auto=true` |

### Security Note
⚠️ **Warning**: URL parameters are visible in browser history, logs, and can be shared accidentally. Only use for trusted networks or development environments.

### URL Examples

**Manual connection:**
```
https://your-app.pages.dev/?host=localhost&port=6080&username=admin
```

**Auto-connect with custom URL:**
```
https://your-app.pages.dev/?url=wss://remote-server.com/websockify&user=tech&pass=secret&auto=true
```

**Secure connection:**
```
https://your-app.pages.dev/?host=vpn-server.company.com&port=6080&wss=true&autoConnect=true
```

### WebSocket Connection Examples

- **Local VNC server**: `ws://localhost:6080`
- **Remote VNC server**: `ws://your-server.com:6080`
- **Secure connection**: `wss://your-server.com:6080`
- **With path**: `wss://your-server.com/websockify`

## Quick Start

### Local Development

1. Clone the repository:
```bash
git clone <your-repo-url>
cd vnc
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open http://localhost:5173 in your browser

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Deployment on Cloudflare Pages

### Using Wrangler CLI (Recommended)

1. Install Wrangler CLI globally:
```bash
npm install -g wrangler
```

2. Authenticate with Cloudflare:
```bash
wrangler login
```

3. Deploy the project:
```bash
npm run build
wrangler pages deploy
```

The project is configured with `wrangler.toml` for seamless deployment.

### Build Configuration

The project includes optimized build configuration for Cloudflare Pages:

- `wrangler.toml`: Wrangler deployment configuration
- `_headers`: Security headers
- `_redirects`: SPA routing support
- Optimized asset chunking
- TypeScript compilation

## Thanks

- https://github.com/novnc/noVNC
- https://github.com/novnc/websockify

## License

MIT License - see LICENSE file for details
