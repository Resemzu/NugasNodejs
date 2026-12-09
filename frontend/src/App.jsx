import { useEffect, useState } from 'react';
import { api } from './lib/api';

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        setLoading(true);
        setError('');
        const data = await api('/products', { signal: controller.signal });
        if (!Array.isArray(data)) {
          throw new Error('Format data produk tidak valid.');
        }
        setProducts(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Terjadi kesalahan jaringan.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [reloadKey]);

  return (
    <div className="page-bg">
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="orb orb-3" aria-hidden="true" />

      <main className="glass-shell">
        <header className="hero-header">
          <div>
            <span className="pill">Koleksi Terkurasi</span>
            <h1>Katalog Produk</h1>
            <p className="subtitle">
              Pilihan produk harian berkualitas dengan pembaruan stok langsung dari REST API.
            </p>
          </div>
          {!loading && !error && (
            <div className="stat-glass">
              <span className="stat-value">{products.length}</span>
              <span className="stat-label">Produk Tersedia</span>
            </div>
          )}
        </header>

        {loading && (
          <section className="product-grid" aria-label="Memuat produk">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-card skeleton-card">
                <div className="skeleton-line short" />
                <div className="skeleton-line title" />
                <div className="skeleton-line" />
                <div className="skeleton-line price" />
              </div>
            ))}
          </section>
        )}

        {!loading && error && (
          <section className="glass-error" role="alert">
            <div className="error-content">
              <h2>Gagal Memuat Katalog</h2>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="glass-button"
              onClick={() => setReloadKey((prev) => prev + 1)}
            >
              Coba Lagi
            </button>
          </section>
        )}

        {!loading && !error && products.length === 0 && (
          <section className="glass-empty">
            <p>Belum ada produk tersedia saat ini.</p>
          </section>
        )}

        {!loading && !error && products.length > 0 && (
          <section className="product-grid" aria-label="Daftar produk">
            {products.map((item) => (
              <article key={item.id} className="glass-card">
                <div className="card-top">
                  <span className="category-tag">{item.category || 'Produk'}</span>
                  {item.badge && <span className="badge-glow">{item.badge}</span>}
                </div>
                <h2 className="product-name">{item.name}</h2>
                {item.description && (
                  <p className="product-desc">{item.description}</p>
                )}
                <div className="card-footer">
                  <span className="price-label">Harga</span>
                  <span className="product-price">
                    Rp{Number(item.price).toLocaleString('id-ID')}
                  </span>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
