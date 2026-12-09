import http from 'node:http';
import { fileURLToPath } from 'node:url';

import fs from 'node:fs';
import path from 'node:path';

try {
  const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
      const match = line.match(/^\s*([^#=\s]+)\s*=\s*(.*)$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
      }
    }
  }
} catch {}

const products = [
  {
    id: 1,
    name: 'Kopi Arabika Gayo 250g',
    price: 68000,
    category: 'Minuman',
    badge: 'Terlaris',
    description: 'Biji kopi single-origin Aceh dengan aroma cokelat dan karamel.',
  },
  {
    id: 2,
    name: 'Uji Matcha Ceremonial 100g',
    price: 125000,
    category: 'Teh',
    badge: 'Premium',
    description: 'Bubuk matcha murni panen pertama, rasa umami lembut tanpa pahit.',
  },
  {
    id: 3,
    name: 'Dark Chocolate 75% Artisan',
    price: 49000,
    category: 'Camilan',
    badge: 'Organik',
    description: 'Cokelat hitam panggang lambat dengan pemanis gula kelapa alami.',
  },
  {
    id: 4,
    name: 'Madu Hutan Akasia 350ml',
    price: 89000,
    category: 'Kesehatan',
    badge: 'Murni',
    description: 'Madu mentah tanpa pemanasan, kaya enzim dan antioksidan alami.',
  },
  {
    id: 5,
    name: 'Granola Kacang & Berry 400g',
    price: 58000,
    category: 'Sarapan',
    badge: 'Baru',
    description: 'Oat panggang madu dengan almond, biji labu, dan cranberry kering.',
  },
  {
    id: 6,
    name: 'Tumbler Kaca Borosilikat 500ml',
    price: 112000,
    category: 'Aksesori',
    badge: 'Eco',
    description: 'Botol kaca tahan panas-dingin dengan selubung silikon anti-slip.',
  },
];

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function applyCors(req, res) {
  const rawOrigins = process.env.CORS_ORIGIN || '';
  const allowedList = rawOrigins
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  const requestOrigin = (req.headers.origin || '').replace(/\/$/, '');

  if (allowedList.length === 1 && !requestOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedList[0]);
  } else if (requestOrigin && allowedList.includes(requestOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin);
    res.setHeader('Vary', 'Origin');
  } else if (allowedList.includes('*')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function createServer() {
  return http.createServer((req, res) => {
    applyCors(req, res);

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/') {
      sendJson(res, 200, { status: 'ok', message: 'Katalog Produk API aktif' });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/products') {
      sendJson(res, 200, products);
      return;
    }

    if (req.method === 'GET' && url.pathname.startsWith('/products/')) {
      const id = Number(url.pathname.split('/')[2]);
      const product = products.find((p) => p.id === id);
      if (!product) {
        sendJson(res, 404, { message: 'Produk tidak ditemukan' });
        return;
      }
      sendJson(res, 200, product);
      return;
    }

    if (req.method === 'DELETE' && url.pathname.startsWith('/products/')) {
      const id = Number(url.pathname.split('/')[2]);
      const index = products.findIndex((p) => p.id === id);
      if (index === -1) {
        sendJson(res, 404, { message: 'Produk tidak ditemukan' });
        return;
      }
      products.splice(index, 1);
      res.writeHead(204);
      res.end();
      return;
    }

    sendJson(res, 404, { message: 'Endpoint tidak ditemukan' });
  });
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT) || 3001;
  const server = createServer();
  server.listen(port, () => {
    console.log(`Backend REST berjalan di http://localhost:${port}`);
  });
}
