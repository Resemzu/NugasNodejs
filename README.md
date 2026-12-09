# Katalog Produk — Glassmorphism Edition

Aplikasi katalog produk full-stack (React + Vite frontend dan Node.js REST backend) dengan desain **Glassmorphism** modern, tanpa dependency tambahan di luar React/Vite standar.

## Struktur Proyek
- `backend/` — REST API menggunakan `node:http`, CORS dari `process.env.CORS_ORIGIN`, dan unit test `node:test`.
- `frontend/` — React + Vite dengan `src/lib/api.js` sebagai satu-satunya jalur HTTP, `src/App.jsx` (`useState` + `useEffect`), dan unit test `node:test`.
