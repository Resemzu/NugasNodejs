import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from './server.js';

let server;
let baseUrl;

before(async () => {
  process.env.CORS_ORIGIN = 'http://localhost:5173,https://katalog-produk.kii.lat';
  server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('Backend REST /products & CORS', () => {
  it('mengembalikan daftar produk dan header Access-Control-Allow-Origin sesuai Origin', async () => {
    const res = await fetch(`${baseUrl}/products`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');

    const data = await res.json();
    assert.equal(Array.isArray(data), true);
    assert.ok(data.length >= 3);
  });

  it('mengembalikan 404 dengan pesan JSON untuk produk yang tidak ada', async () => {
    const res = await fetch(`${baseUrl}/products/999`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.message, 'Produk tidak ditemukan');
  });
});
