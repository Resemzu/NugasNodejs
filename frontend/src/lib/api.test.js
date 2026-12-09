import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { api } from './api.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('api()', () => {
  it('melempar Error berisi status dan pesan backend saat request gagal (4xx/5xx)', async () => {
    globalThis.fetch = async () => ({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ message: 'Produk tidak ditemukan' }),
    });

    await assert.rejects(
      () => api('/products/999'),
      (err) => {
        assert.ok(err instanceof Error);
        assert.equal(err.status, 404);
        assert.match(err.message, /Produk tidak ditemukan/);
        assert.match(err.message, /404/);
        return true;
      }
    );
  });

  it('mengembalikan null untuk status 204', async () => {
    globalThis.fetch = async () => ({
      ok: true,
      status: 204,
      json: async () => {
        throw new Error('Tidak boleh memanggil json() pada 204');
      },
    });

    const result = await api('/products/1', { method: 'DELETE', token: 'abc' });
    assert.equal(result, null);
  });

  it('hanya mengirim header Authorization: Bearer jika token tersedia', async () => {
    const calls = [];
    globalThis.fetch = async (url, options) => {
      calls.push({ url, options });
      return {
        ok: true,
        status: 200,
        json: async () => [],
      };
    };

    await api('/products');
    assert.equal('Authorization' in calls[0].options.headers, false);

    await api('/products', { token: 'secret-token' });
    assert.equal(calls[1].options.headers.Authorization, 'Bearer secret-token');
  });
});
