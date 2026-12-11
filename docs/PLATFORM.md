# React setup

Start with [clone-to-run setup](SETUP.md) for installation, app registration and .env values.

A Vite React client with a same-origin proxy to the standalone Node backend.

```sh
# Terminal 1
npm start
# Terminal 2
npm run dev
# Open http://localhost:5173
# Build frontend assets:
npm run build
```

React components never import the secret-bearing SDK clients. src/App.jsx calls the backend API and renders payment state. Vite proxies /api, /login, /callback and /mobile to loopback port 3001 during development. PUBLIC_ORIGIN must be http://localhost:5173 for this local arrangement, and that exact /callback must be registered on the sandbox app.

For production, serve the built dist directory and reverse-proxy the API/auth routes to the backend under the same HTTPS host. Vite's development proxy is not a production reverse proxy. All SMARTBOOK_* secrets remain server environment variables; never rename them to VITE_* or import backend/server.mjs from a component.
