import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { api, formatPrice } from './api';
import LocationPicker from './LocationPicker';
import VendorLocationsMap from './VendorLocationsMap';
import { useAuth, useCart, useNotify } from './contexts';
import {
  CartRoute, CartSummary, ConstructionLoader, EmptyState, ErrorBanner, FloatingCart, Loading, ProductCard, ProtectedRoute, SectionTitle,
  WhatsAppContactButton,
} from './components';
import constructionVideo from './assets/download.mp4';

const placeholder = 'https://placehold.co/800x600/f2f4f8/778196?text=Producto';

function Header() {
  const { user, setUser } = useAuth();
  const { cart } = useCart();
  const notify = useNotify();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      notify('Cerraste sesión correctamente.');
      navigate('/');
    } catch (error) {
      notify(error.message, 'danger');
    }
  };

  return (
    <>
      <div className="utility-bar"><div className="container d-flex justify-content-between">
        <span><i className="bi bi-geo-alt me-1" />Envíos a todo el país</span>
        <span>Tu próximo proyecto empieza acá <i className="bi bi-tools ms-1" /></span>
      </div></div>
      <header className="site-header">
        <div className="container">
          <div className="header-main">
            <Link to="/" className="brand" aria-label="Corralón Central, inicio">
              <span className="brand-mark"><i className="bi bi-bricks" /></span>
              <span><strong>corralón</strong><small>central</small></span>
            </Link>
            <div className="header-actions">
              {user?.rol === 'CLIENTE' && (
                <Link to="/carrito" className="header-action cart-action" aria-label="Ver carrito">
                  <i className="bi bi-cart3" /><span>Carrito</span>
                  {cart.items?.length > 0 && <b>{cart.items.reduce((sum, item) => sum + item.cantidad, 0)}</b>}
                </Link>
              )}
              {user ? (
                <div className="dropdown">
                  <button className="header-action account-action dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                    <i className="bi bi-person-circle" /><span>{user.nombre}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow-sm">
                    <li><span className="dropdown-item-text small text-muted">{user.email}</span></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li><Link className="dropdown-item" to="/perfil"><i className="bi bi-person-vcard me-2" />Mi perfil</Link></li>
                    {user.rol === 'CLIENTE' && <li><Link className="dropdown-item" to="/mis-compras"><i className="bi bi-box-seam me-2" />Mis compras</Link></li>}
                    {user.rol === 'VENDEDOR' && <li><Link className="dropdown-item" to="/vendedor"><i className="bi bi-shop me-2" />Mi tienda</Link></li>}
                    {user.rol === 'ADMIN' && <li><Link className="dropdown-item" to="/admin"><i className="bi bi-speedometer2 me-2" />Panel administrador</Link></li>}
                    <li><button className="dropdown-item" onClick={logout}><i className="bi bi-box-arrow-right me-2" />Cerrar sesión</button></li>
                  </ul>
                </div>
              ) : (
                <Link to="/ingresar" className="header-action"><i className="bi bi-person" /><span>Ingresar</span></Link>
              )}
            </div>
            <button className="mobile-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menú"><i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`} /></button>
          </div>
          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`}>
            <div className="nav-links">
              <Link to="/" onClick={() => setMenuOpen(false)}><i className="bi bi-house-door me-1" />Inicio</Link>
              <Link to="/?categoria=todos" onClick={() => setMenuOpen(false)}><i className="bi bi-grid me-1" />Categorías</Link>
              <Link to="/vendedores" onClick={() => setMenuOpen(false)}><i className="bi bi-award me-1" />Vendedores</Link>
              {user && <Link to="/perfil" onClick={() => setMenuOpen(false)}><i className="bi bi-person-vcard me-1" />Mi perfil</Link>}
              {user?.rol === 'CLIENTE' && <Link to="/mis-compras" onClick={() => setMenuOpen(false)}>Mis compras</Link>}
              {user?.rol === 'VENDEDOR' && <Link to="/vendedor" onClick={() => setMenuOpen(false)}>Mi tienda</Link>}
              {user?.rol === 'ADMIN' && <Link to="/admin" onClick={() => setMenuOpen(false)}>Administración</Link>}
            </div>
            <div className="nav-benefits"><span><i className="bi bi-patch-check me-1" />Productos seleccionados</span><span><i className="bi bi-credit-card me-1" />Pagá seguro</span></div>
          </nav>
        </div>
      </header>
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand"><span className="brand-mark"><i className="bi bi-bricks" /></span><strong>Corralón Central</strong><p>Todo para construir, renovar y hacer realidad tus ideas.</p></div>
        <div><h6>Comprá tranquilo</h6><p><i className="bi bi-shield-check me-2" />Compra protegida</p><p><i className="bi bi-truck me-2" />Envíos a todo el país</p></div>
        <div><h6>¿Necesitás ayuda?</h6><p>Estamos para acompañarte en cada proyecto.</p><a href="mailto:hola@corraloncentral.com">hola@corraloncentral.com</a></div>
      </div>
      <div className="footer-bottom"><div className="container">© {new Date().getFullYear()} Corralón Central · Construimos juntos.</div></div>
    </footer>
  );
}

function App() {
  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/vendedores" element={<RecommendedVendorsPage />} />
          <Route path="/vendedores/:id" element={<PublicVendorPage />} />
          <Route path="/producto/:id" element={<ProductPage />} />
          <Route path="/ingresar" element={<AuthPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/registro-vendedor" element={<VendorRegisterPage />} />
          <Route path="/carrito" element={<ProtectedRoute role="CLIENTE"><CartPage /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute role="CLIENTE"><CartRoute><CheckoutPage /></CartRoute></ProtectedRoute>} />
          <Route path="/mis-compras" element={<ProtectedRoute role="CLIENTE"><OrdersPage /></ProtectedRoute>} />
          <Route path="/perfil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminPage /></ProtectedRoute>} />
          <Route path="/vendedor" element={<ProtectedRoute role="VENDEDOR"><VendorPage /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <FloatingCart />
      <Footer />
    </div>
  );
}

function HomePage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [catalogSearch, setCatalogSearch] = useState(query);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [priceRange, setPriceRange] = useState({ minimum: '', maximum: '' });
  const [activePriceRange, setActivePriceRange] = useState({ minimum: '', maximum: '' });
  const [pageData, setPageData] = useState({ contenido: [], pagina: 0, totalPaginas: 0, totalElementos: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [initialLoadStatus, setInitialLoadStatus] = useState('loading');
  const { user, loading: authLoading } = useAuth();
  const { loading: cartLoading, setCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useNotify();

  useEffect(() => {
    setCatalogSearch(query);
  }, [query]);

  const loadCatalog = useCallback(async (page = 0) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page, size: 12, sort: 'nombre,asc' });
      if (query.trim()) params.set('texto', query.trim());
      if (categoryId) params.set('idCategoria', categoryId);
      if (subcategoryId) params.set('idSubcategoria', subcategoryId);
      if (activePriceRange.minimum) params.set('precioMinimo', activePriceRange.minimum);
      if (activePriceRange.maximum) params.set('precioMaximo', activePriceRange.maximum);
      const result = await api(`/productos?${params}`);
      setPageData(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [query, categoryId, subcategoryId, activePriceRange]);

  const loadInitialData = useCallback(async () => {
    setInitialLoadStatus('loading');
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: 0, size: 12, sort: 'nombre,asc' });
      if (query.trim()) params.set('texto', query.trim());
      const [categoryList, result] = await Promise.all([
        api('/categorias'),
        api(`/productos?${params}`),
      ]);
      setCategories(categoryList);
      setPageData(result);
      setInitialLoadStatus('ready');
    } catch (requestError) {
      setError(requestError.message);
      setInitialLoadStatus('error');
    } finally {
      setLoading(false);
    }
  }, [query]);

  const filterKey = [query, categoryId, subcategoryId, activePriceRange.minimum, activePriceRange.maximum].join('|');
  const previousFilterKey = useRef(filterKey);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (previousFilterKey.current === filterKey) return;
    previousFilterKey.current = filterKey;
    loadCatalog();
  }, [filterKey, loadCatalog]);

  const retryInitialLoad = () => {
    loadInitialData();
  };
  useEffect(() => {
    setSubcategoryId('');
    if (!categoryId) {
      setSubcategories([]);
      return;
    }
    api(`/categorias/${categoryId}/subcategorias`)
      .then(setSubcategories)
      .catch((requestError) => setError(requestError.message));
  }, [categoryId]);

  const addToCart = async (product) => {
    if (user?.rol !== 'CLIENTE') {
      if (user?.rol === 'ADMIN') {
        notify('La compra está disponible para cuentas de cliente.', 'danger');
        return;
      }
      notify('Ingresá para agregar productos a tu carrito.', 'danger');
      navigate('/ingresar', { state: { pendingProduct: product, returnTo: location } });
      return;
    }
    try {
      setCart(await api('/carrito/items', { method: 'POST', body: JSON.stringify({ idProducto: product.idProducto, cantidad: 1 }) }));
      notify(`${product.nombre} se agregó al carrito.`);
    } catch (requestError) {
      notify(requestError.message, 'danger');
    }
  };

  const applyPriceFilter = (event) => {
    event.preventDefault();
    const minimum = priceRange.minimum === '' ? null : Number(priceRange.minimum);
    const maximum = priceRange.maximum === '' ? null : Number(priceRange.maximum);
    if ((minimum !== null && minimum < 0) || (maximum !== null && maximum < 0)) {
      setError('Los precios deben ser mayores o iguales a cero.');
      return;
    }
    if (minimum !== null && maximum !== null && minimum > maximum) {
      setError('El precio mínimo no puede superar al precio máximo.');
      return;
    }
    setError('');
    setActivePriceRange(priceRange);
  };

  const submitCatalogSearch = (event) => {
    event.preventDefault();
    const text = catalogSearch.trim();
    navigate(text ? `/?q=${encodeURIComponent(text)}#productos` : '/#productos');
  };

  const updateCatalogSearch = (value) => {
    setCatalogSearch(value);
    if (!value.trim() && query) navigate('/#productos', { replace: true });
  };

  const showConstructionLoader = initialLoadStatus === 'loading'
    || initialLoadStatus === 'error'
    || (initialLoadStatus === 'ready' && (authLoading || cartLoading));

  return (
    <>
      {showConstructionLoader && (
        <ConstructionLoader
          error={initialLoadStatus === 'error' ? error : ''}
          onRetry={retryInitialLoad}
        />
      )}
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="hero-kicker"><i className="bi bi-stars me-2" />Todo para tu próximo proyecto</span>
            <h1>Construí tus ideas.<br /><span>Nosotros te acompañamos.</span></h1>
            <p>Encontrá materiales, herramientas y todo lo que necesitás para transformar tus espacios.</p>
            <a href="#productos" className="btn btn-hero">Explorar productos <i className="bi bi-arrow-down ms-2" /></a>
            <div className="hero-trust"><span><i className="bi bi-check-circle-fill" /> Calidad garantizada</span><span><i className="bi bi-check-circle-fill" /> Atención personalizada</span></div>
          </div>
          <div className="hero-illustration" aria-hidden="true">
            <div className="hero-video-frame">
              <video src={constructionVideo} autoPlay muted loop playsInline preload="metadata" />
              <span className="hero-video-caption">Manos a la obra</span>
            </div>
            <i className="bi bi-hammer floating-tool tool-one" /><i className="bi bi-rulers floating-tool tool-two" />
            <span className="hero-dot dot-one" /><span className="hero-dot dot-two" />
          </div>
        </div>
        <div className="hero-bottom container">
          <div><i className="bi bi-truck" /><span><strong>Envíos a todo el país</strong><small>Recibí tu compra donde estés</small></span></div>
          <div><i className="bi bi-credit-card-2-front" /><span><strong>Pagá como quieras</strong><small>Simple y seguro</small></span></div>
          <div><i className="bi bi-headset" /><span><strong>Estamos para ayudarte</strong><small>Te acompañamos en tu proyecto</small></span></div>
        </div>
      </section>

      <section className="container category-section">
        <SectionTitle eyebrow="ENCONTRÁ LO QUE BUSCÁS" title="Explorá por categoría" />
        {categories.length > 0 ? (
          <div className="category-pills">
            <button className={`category-pill ${!categoryId ? 'active' : ''}`} onClick={() => setCategoryId('')}><span className="category-icon"><i className="bi bi-grid-3x3-gap" /></span>Todo</button>
            {categories.map((category, index) => (
              <button key={category.idCategoria} className={`category-pill ${categoryId === String(category.idCategoria) ? 'active' : ''}`} onClick={() => setCategoryId(String(category.idCategoria))}>
                <span className={`category-icon category-color-${index % 5}`}><i className={['bi bi-bricks', 'bi bi-tools', 'bi bi-lightning-charge', 'bi bi-paint-bucket', 'bi bi-droplet'][index % 5]} /></span>
                {category.nombre}
              </button>
            ))}
          </div>
        ) : <p className="text-muted small">Cargando categorías del catálogo…</p>}
      </section>

      <section className="container products-section" id="productos">
        <SectionTitle
          eyebrow={query ? 'RESULTADOS DE BÚSQUEDA' : 'NUESTRO CATÁLOGO'}
          title={query ? `Resultados para “${query}”` : 'Productos para tu proyecto'}
          action={(
            <div className="catalog-tools">
              <form className="catalog-search-form" role="search" onSubmit={submitCatalogSearch}>
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(event) => updateCatalogSearch(event.target.value)}
                  placeholder="Buscar en el catálogo..."
                  aria-label="Buscar productos en el catálogo"
                />
                {catalogSearch && <button type="button" className="catalog-clear" onClick={() => updateCatalogSearch('')} aria-label="Limpiar búsqueda"><i className="bi bi-x-lg" /></button>}
                <button type="submit" aria-label="Buscar productos"><i className="bi bi-search" /></button>
              </form>
              <span className="catalog-count">{pageData.totalElementos || 0} productos</span>
            </div>
          )}
        />
        <ErrorBanner message={error} onRetry={() => loadCatalog()} />
        {categoryId && subcategories.length > 0 && (
          <div className="subcategory-filter">
            <span>Subcategoría:</span>
            <select className="form-select" value={subcategoryId} onChange={(event) => setSubcategoryId(event.target.value)}>
              <option value="">Todas</option>
              {subcategories.map((sub) => <option key={sub.idSubcategoria} value={sub.idSubcategoria}>{sub.nombre}</option>)}
            </select>
          </div>
        )}
        <form className="price-filter" onSubmit={applyPriceFilter}>
          <strong><i className="bi bi-currency-dollar me-1" />Filtrar por precio</strong>
          <label>
            <span>Desde</span>
            <input
              type="number"
              className="form-control"
              min="0"
              step="0.01"
              value={priceRange.minimum}
              onChange={(event) => setPriceRange({ ...priceRange, minimum: event.target.value })}
              aria-label="Precio mínimo"
              placeholder="$ mínimo"
            />
          </label>
          <label>
            <span>Hasta</span>
            <input
              type="number"
              className="form-control"
              min="0"
              step="0.01"
              value={priceRange.maximum}
              onChange={(event) => setPriceRange({ ...priceRange, maximum: event.target.value })}
              aria-label="Precio máximo"
              placeholder="$ máximo"
            />
          </label>
          <button type="submit" className="btn btn-outline-primary">Aplicar</button>
          {(activePriceRange.minimum || activePriceRange.maximum) && (
            <button type="button" className="btn btn-link" onClick={() => {
              setPriceRange({ minimum: '', maximum: '' });
              setActivePriceRange({ minimum: '', maximum: '' });
            }}>Limpiar</button>
          )}
        </form>
        {loading ? <Loading label="Buscando productos..." /> : pageData.contenido?.length ? (
          <>
            <div className="product-grid">
              {pageData.contenido.map((product) => <ProductCard key={product.idProducto} product={product} onAdd={addToCart} />)}
            </div>
            {pageData.totalPaginas > 1 && <Pagination page={pageData.pagina} totalPages={pageData.totalPaginas} onChange={loadCatalog} />}
          </>
        ) : (
          <EmptyState icon="bi-search" title="No encontramos productos" description="Probá con otra búsqueda o explorá todas las categorías." action="Ver todo el catálogo" />
        )}
      </section>

      <section className="container help-banner">
        <div className="help-icon"><i className="bi bi-chat-dots" /></div>
        <div><strong>¿Tenés un proyecto en mente?</strong><p>Encontrá todo lo que necesitás para hacerlo realidad.</p></div>
        <Link to="/?q=" className="btn btn-outline-primary">Explorar el catálogo <i className="bi bi-arrow-right ms-1" /></Link>
      </section>
      <RecommendedVendorsSection />
    </>
  );
}

function Pagination({ page, totalPages, onChange }) {
  return (
    <nav className="pagination-wrap" aria-label="Paginación del catálogo">
      <button className="btn btn-outline-secondary" disabled={page <= 0} onClick={() => { onChange(page - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Anterior</button>
      <span>Página {page + 1} de {totalPages}</span>
      <button className="btn btn-outline-secondary" disabled={page + 1 >= totalPages} onClick={() => { onChange(page + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Siguiente</button>
    </nav>
  );
}

function VendorRankingCards({ vendors, activeVendorId }) {
  return (
    <div className="vendor-ranking-grid">
      {vendors.map((vendor, index) => (
        <Link
          className={`vendor-ranking-card${activeVendorId === vendor.idUsuario ? ' vendor-ranking-card-highlighted' : ''}`}
          to={`/vendedores/${vendor.idUsuario}`}
          key={vendor.idUsuario}
        >
          <span className="vendor-ranking-position">#{index + 1}</span>
          <img src={vendor.fotoUrl || 'https://placehold.co/120x120/f7eee8/bb6338?text=Perfil'} alt="" />
          <strong>{vendor.nombre} {vendor.apellido}</strong>
          <span className="vendor-ranking-score"><i className="bi bi-star-fill" /> {Number(vendor.reputacionPromedio || 0).toFixed(1)} <small>({vendor.totalCalificaciones} calificaciones)</small></span>
          <span className="vendor-ranking-products">{vendor.totalProductos} productos publicados</span>
          {Number.isFinite(Number(vendor.distanciaKm)) && vendor.distanciaKm !== undefined
            && <span className="vendor-ranking-distance">{Number(vendor.distanciaKm).toFixed(1)} km</span>}
        </Link>
      ))}
    </div>
  );
}

function RecommendedVendorsSection() {
  const [vendors, setVendors] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/vendedores/recomendados')
      .then((result) => { if (active) setVendors(result); })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, []);

  if (!vendors.length && !error) return null;
  return (
    <section className="container recommended-vendors-section">
      <SectionTitle eyebrow="RECOMENDADOS POR LA COMUNIDAD" title="Vendedores mejor calificados" action={<Link className="btn btn-outline-primary btn-sm" to="/vendedores">Ver ranking</Link>} />
      {error ? <ErrorBanner message={error} /> : <VendorRankingCards vendors={vendors.slice(0, 4)} />}
    </section>
  );
}

function RecommendedVendorsPage() {
  const { user } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [activeVendorId, setActiveVendorId] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [radioKm, setRadioKm] = useState('10');
  const [order, setOrder] = useState('distancia');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    if (Number.isFinite(user?.latitud) && Number.isFinite(user?.longitud)) {
      setOrigin({ latitud: user.latitud, longitud: user.longitud });
    }
  }, [user?.latitud, user?.longitud]);

  useEffect(() => {
    let active = true;
    if (!origin) {
      setLoading(false);
      setVendors([]);
      return () => { active = false; };
    }

    setLoading(true);
    setError('');
    setVendors([]);
    api('/vendedores/cercanos', {
      method: 'POST',
      body: JSON.stringify({
        latitud: origin.latitud,
        longitud: origin.longitud,
        radioKm: Number(radioKm),
        orden: order,
      }),
    })
      .then((result) => { if (active) setVendors(result); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [origin, radioKm, order]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Este navegador no permite obtener la ubicación.');
      return;
    }
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setOrigin({ latitud: coords.latitude, longitud: coords.longitude }),
      (locationRequestError) => setLocationError(locationRequestError.code === 1
        ? 'No se concedió permiso para acceder a la ubicación.'
        : 'No pudimos obtener la ubicación. Elegí un punto en el mapa.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const updateOrigin = (latitud, longitud) => setOrigin({ latitud, longitud });

  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><span>Vendedores recomendados</span></div>
      <SectionTitle eyebrow="VENDEDORES CERCA TUYO" title="Encontrá vendedores cercanos" />
      <p className="vendor-ranking-description">Buscamos vendedores en un radio de hasta 10 km. Tu ubicación no se muestra a otros usuarios.</p>
      <div className="nearby-vendor-tools">
        <label>Radio
          <select className="form-select" value={radioKm} onChange={(event) => setRadioKm(event.target.value)}>
            <option value="1">1 km</option>
            <option value="3">3 km</option>
            <option value="5">5 km</option>
            <option value="10">10 km</option>
          </select>
        </label>
        <label>Ordenar por
          <select className="form-select" value={order} onChange={(event) => setOrder(event.target.value)}>
            <option value="distancia">Más cercanos</option>
            <option value="calificacion">Mejor calificados</option>
          </select>
        </label>
        <button type="button" className="btn btn-outline-primary" onClick={useCurrentLocation}>
          <i className="bi bi-crosshair me-1" />Usar mi ubicación actual
        </button>
      </div>
      <LocationPicker
        label="Ubicación para la búsqueda"
        latitud={origin?.latitud}
        longitud={origin?.longitud}
        onChange={updateOrigin}
      />
      <ErrorBanner message={locationError} />
      <ErrorBanner message={error} />
      {!origin ? <EmptyState icon="bi-geo-alt" title="Elegí tu ubicación" description="Usá tu ubicación actual o marcá un punto en el mapa para encontrar vendedores cerca." />
        : loading ? <Loading label="Buscando vendedores cercanos..." /> : error ? null : vendors.length
        ? <>
          <VendorLocationsMap
            vendors={vendors}
            origin={origin}
            radioKm={radioKm}
            onVendorHover={setActiveVendorId}
          />
          <VendorRankingCards vendors={vendors} activeVendorId={activeVendorId} />
        </>
        : <EmptyState icon="bi-shop" title="No encontramos vendedores en este radio" description="Probá ampliar el radio hasta 10 km o elegir otra ubicación." />}
    </div>
  );
}

function PublicProductCard({ product }) {
  return (
    <Link className="profile-product-card" to={`/producto/${product.idProducto}`}>
      <img src={product.imagenUrl || placeholder} alt={product.nombre} onError={(event) => { event.currentTarget.src = placeholder; }} />
      <span>{product.nombreCategoria} · {product.nombreSubcategoria}</span>
      <strong>{product.nombre}</strong>
      <b>{formatPrice(product.precio)}</b>
    </Link>
  );
}

function PublicVendorPage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api(`/vendedores/${id}`)
      .then((result) => { if (active) setProfile(result); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="container page-container"><Loading label="Cargando perfil del vendedor..." /></div>;
  if (error || !profile) return <div className="container page-container"><ErrorBanner message={error || 'No encontramos este perfil.'} /><Link to="/vendedores" className="btn btn-outline-primary">Volver al ranking</Link></div>;

  const vendor = profile.vendedor;
  const ratingCount = Number(vendor.totalCalificaciones || 0);
  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><Link to="/vendedores">Vendedores</Link><i className="bi bi-chevron-right" /><span>{vendor.nombre} {vendor.apellido}</span></div>
      <section className="public-vendor-profile">
        <img src={vendor.fotoUrl || 'https://placehold.co/160x160/f7eee8/bb6338?text=Perfil'} alt={`Foto de ${vendor.nombre} ${vendor.apellido}`} />
        <div><span className="eyebrow">PERFIL DE VENDEDOR</span><h1>{vendor.nombre} {vendor.apellido}</h1>
          <p className="vendor-rating"><i className="bi bi-star-fill" /> {ratingCount ? Number(vendor.reputacionPromedio).toFixed(1) : 'Sin calificaciones'} {ratingCount > 0 && <span>· {ratingCount} opiniones</span>}</p>
          <span className="text-muted">{vendor.totalProductos} productos publicados</span>
        </div>
      </section>
      <SectionTitle eyebrow="CATÁLOGO DEL VENDEDOR" title="Productos publicados" />
      {profile.productos.length
        ? <div className="profile-products-grid">{profile.productos.map((product) => <PublicProductCard key={product.idProducto} product={product} />)}</div>
        : <EmptyState icon="bi-box-seam" title="Todavía no hay productos publicados" description="Este vendedor aún no tiene productos activos en el catálogo." />}
    </div>
  );
}

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ nombre: '', apellido: '', telefono: '', direccion: '', latitud: null, longitud: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState('');
  const { setUser } = useAuth();
  const notify = useNotify();

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api('/usuarios/me/perfil');
      setProfile(result);
      setForm({
        nombre: result.usuario.nombre || '',
        apellido: result.usuario.apellido || '',
        telefono: result.usuario.telefono || '',
        direccion: result.usuario.direccion || '',
        latitud: result.usuario.latitud ?? null,
        longitud: result.usuario.longitud ?? null,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const replaceProfileUser = (updatedUser) => {
    setUser(updatedUser);
    setProfile((current) => current ? { ...current, usuario: updatedUser } : current);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updatedUser = await api('/usuarios/me', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      replaceProfileUser(updatedUser);
      notify('Tu perfil se actualizó correctamente.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify('La foto no puede superar los 5 MB.', 'danger');
      event.target.value = '';
      return;
    }
    setPhotoBusy(true);
    setError('');
    try {
      const data = new FormData();
      data.append('archivo', file);
      const updatedUser = await api('/usuarios/me/foto', { method: 'PUT', body: data });
      replaceProfileUser(updatedUser);
      notify('Foto de perfil actualizada.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPhotoBusy(false);
      event.target.value = '';
    }
  };

  const removePhoto = async () => {
    setPhotoBusy(true);
    setError('');
    try {
      const updatedUser = await api('/usuarios/me/foto', { method: 'DELETE' });
      replaceProfileUser(updatedUser);
      notify('Se eliminó la foto de perfil.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  if (loading) return <div className="container page-container"><Loading label="Cargando tu perfil..." /></div>;
  if (!profile) return <div className="container page-container"><ErrorBanner message={error} onRetry={loadProfile} /></div>;

  const account = profile.usuario;
  const isVendor = account.rol === 'VENDEDOR';
  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><span>Mi perfil</span></div>
      <SectionTitle eyebrow={isVendor ? 'PERFIL DE VENDEDOR' : 'TU CUENTA'} title={`Hola, ${account.nombre}`} />
      <ErrorBanner message={error} />
      <div className="profile-layout">
        <section className="profile-card profile-account-card">
          <div className="profile-photo-wrap">
            <img className="profile-photo" src={account.fotoUrl || 'https://placehold.co/180x180/f7eee8/bb6338?text=Tu+foto'} alt="Foto de perfil" />
            <label className="btn btn-outline-primary btn-sm">
              <i className="bi bi-camera me-1" />{photoBusy ? 'Actualizando...' : account.fotoUrl ? 'Cambiar foto' : 'Agregar foto'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadPhoto} disabled={photoBusy} hidden />
            </label>
            {account.fotoUrl && <button type="button" className="btn btn-link btn-sm" onClick={removePhoto} disabled={photoBusy}>Quitar foto</button>}
          </div>
          <form className="profile-edit-form" onSubmit={saveProfile}>
            <h3>Datos personales</h3>
            <label>Nombre<input className="form-control" maxLength={50} required value={form.nombre} onChange={(event) => setForm({ ...form, nombre: event.target.value })} /></label>
            <label>Apellido<input className="form-control" maxLength={50} required value={form.apellido} onChange={(event) => setForm({ ...form, apellido: event.target.value })} /></label>
            <label>Correo electrónico<input className="form-control" value={account.email} disabled /></label>
            <label>Teléfono<input className="form-control" maxLength={20} required={isVendor} value={form.telefono} onChange={(event) => setForm({ ...form, telefono: event.target.value })} /></label>
            <label>Dirección<input className="form-control" maxLength={255} value={form.direccion} onChange={(event) => setForm({ ...form, direccion: event.target.value })} /></label>
            <LocationPicker
              label={isVendor ? 'Ubicación de tu local' : 'Tu ubicación de entrega'}
              latitud={form.latitud}
              longitud={form.longitud}
              onChange={(latitud, longitud) => setForm((current) => ({ ...current, latitud, longitud }))}
            />
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar cambios'}</button>
          </form>
        </section>
        {isVendor ? (
          <div className="profile-details">
            <section className="profile-summary-card">
              <span className="eyebrow">REPUTACIÓN</span>
              <strong className="profile-rating">{profile.reputacion?.totalCalificaciones ? Number(profile.reputacion.reputacionPromedio).toFixed(1) : '—'} <i className="bi bi-star-fill" /></strong>
              <span>{profile.reputacion?.totalCalificaciones || 0} calificaciones de productos</span>
            </section>
            <section className="profile-section-card">
              <SectionTitle eyebrow="TU CATÁLOGO" title="Productos publicados" />
              {profile.productos.length ? <div className="profile-products-grid">{profile.productos.map((product) => <PublicProductCard key={product.idProducto} product={product} />)}</div> : <p className="text-muted">Todavía no tenés productos activos publicados.</p>}
            </section>
            <section className="profile-section-card">
              <SectionTitle eyebrow="PEDIDOS NO CANCELADOS" title="Clientes habituales" />
              <p className="profile-helper">Se muestran clientes con dos o más pedidos no cancelados. No se expone su correo electrónico.</p>
              {profile.clientesHabituales.length ? (
                <div className="repeat-customer-list">{profile.clientesHabituales.map((customer) => (
                  <div className="repeat-customer" key={customer.idUsuario}>
                    <img src={customer.fotoUrl || 'https://placehold.co/72x72/f7eee8/bb6338?text=Perfil'} alt="" />
                    <strong>{customer.nombre} {customer.apellido}</strong>
                    <span>{customer.pedidos} pedidos</span>
                  </div>
                ))}</div>
              ) : <p className="text-muted">Aún no hay clientes con compras repetidas.</p>}
            </section>
          </div>
        ) : account.rol === 'CLIENTE' ? (
          <section className="profile-section-card profile-details">
            <SectionTitle eyebrow="TUS COMPRAS REPETIDAS" title="Vendedores más recurrentes" />
            <p className="profile-helper">Acá aparecen vendedores a quienes compraste en dos o más pedidos no cancelados.</p>
            {profile.vendedoresFrecuentes.length ? (
              <div className="repeat-customer-list">{profile.vendedoresFrecuentes.map((vendor) => (
                <Link className="repeat-customer repeat-vendor" to={`/vendedores/${vendor.idUsuario}`} key={vendor.idUsuario}>
                  <img src={vendor.fotoUrl || 'https://placehold.co/72x72/f7eee8/bb6338?text=Perfil'} alt="" />
                  <strong>{vendor.nombre} {vendor.apellido}</strong>
                  <span>{vendor.pedidos} pedidos</span>
                </Link>
              ))}</div>
            ) : <EmptyState icon="bi-shop" title="Todavía no hay vendedores recurrentes" description="Cuando realices pedidos repetidos a un vendedor, aparecerá en esta lista." />}
          </section>
        ) : <section className="profile-section-card profile-details"><p>Tu perfil de administrador está activo.</p></section>}
      </div>
    </div>
  );
}

function ProductPage() {
  const { id: productId } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    nombre: '', apellido: '', correo: '', comentario: '', calificacion: 5,
  });
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { user } = useAuth();
  const { setCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useNotify();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setProduct(null);
    setLoadingReviews(true);
    setReviews([]);
    setReviewError('');
    api(`/productos/${productId}`)
      .then((result) => { if (active) setProduct(result); })
      .catch((error) => { if (active) notify(error.message, 'danger'); })
      .finally(() => { if (active) setLoading(false); });
    api(`/productos/${productId}/resenas`)
      .then((result) => { if (active) setReviews(result); })
      .catch((error) => { if (active) setReviewError(error.message); })
      .finally(() => { if (active) setLoadingReviews(false); });
    return () => { active = false; };
  }, [productId, notify]);

  const addToCart = async () => {
    if (user?.rol !== 'CLIENTE') {
      if (user?.rol === 'ADMIN') return notify('La compra está disponible para cuentas de cliente.', 'danger');
      return navigate('/ingresar', { state: { pendingProduct: product, quantity, returnTo: location } });
    }
    try {
      setCart(await api('/carrito/items', { method: 'POST', body: JSON.stringify({ idProducto: product.idProducto, cantidad: quantity }) }));
      notify('Producto agregado al carrito.');
    } catch (error) {
      notify(error.message, 'danger');
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    setReviewSubmitting(true);
    setReviewError('');
    try {
      const saved = await api(`/productos/${productId}/resenas`, {
        method: 'POST',
        body: JSON.stringify(reviewForm),
      });
      setReviews((current) => [saved, ...current]);
      setReviewForm({ nombre: '', apellido: '', correo: '', comentario: '', calificacion: 5 });
      notify('Tu reseña fue publicada.');
    } catch (error) {
      setReviewError(error.message);
      notify(error.message, 'danger');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) return <div className="container page-container"><Loading /></div>;
  if (!product) return <div className="container page-container"><EmptyState icon="bi-box" title="No encontramos este producto" description="Puede que ya no esté disponible." action="Volver al catálogo" /></div>;

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.calificacion, 0) / reviews.length
    : 0;
  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><span>{product.nombreCategoria}</span><i className="bi bi-chevron-right" /><span>{product.nombre}</span></div>
      <div className="product-detail">
        <div className="detail-image"><img src={product.imagenUrl || placeholder} alt={product.nombre} onError={(event) => { event.currentTarget.src = placeholder; }} /></div>
        <div className="detail-info">
          <span className="detail-category">{product.nombreCategoria} · {product.nombreSubcategoria}</span>
          {product.idVendedor && <Link className="detail-seller-link" to={`/vendedores/${product.idVendedor}`}>Publicado por {product.nombreVendedor} {product.apellidoVendedor}</Link>}
          <h1>{product.nombre}</h1>
          <div className="detail-review-summary" aria-label={`${reviews.length} reseñas`}>
            <span className="review-stars" aria-hidden="true">{'★'.repeat(Math.round(averageRating))}{'☆'.repeat(5 - Math.round(averageRating))}</span>
            <span>{reviews.length ? `${averageRating.toFixed(1)} (${reviews.length} reseñas)` : 'Sin reseñas todavía'}</span>
          </div>
          <div className="detail-price">{formatPrice(product.precio)}</div>
          <div className="detail-stock"><i className="bi bi-check-circle-fill me-2" />{product.stock > 0 ? `Stock disponible: ${product.stock} unidades` : 'Sin stock disponible'}</div>
          <p className="detail-description">{product.descripcion || 'Un producto seleccionado para acompañar tus proyectos de construcción y renovación.'}</p>
          <div className="detail-delivery"><i className="bi bi-truck me-2" /><span><strong>Envío a todo el país</strong><small>Coordinamos la entrega después de tu compra.</small></span></div>
          <div className="detail-buy-row">
            <div className="quantity-control"><button aria-label="Restar" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span>{quantity}</span><button aria-label="Sumar" disabled={quantity >= product.stock} onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button></div>
            <div className="detail-buy-actions">
              <button className="btn btn-primary btn-lg" disabled={!product.stock} onClick={addToCart}><i className="bi bi-cart-plus me-2" />Agregar al carrito</button>
              <WhatsAppContactButton product={product} source="la ficha de este producto" />
            </div>
          </div>
          <div className="detail-protected"><i className="bi bi-shield-check me-2" />Comprá con la tranquilidad de una compra protegida.</div>
        </div>
      </div>
      <section className="product-reviews">
        <div className="reviews-heading">
          <div><span className="eyebrow">OPINIONES DE LA COMUNIDAD</span><h2>Comentarios y reseñas</h2></div>
          <span>{reviews.length} {reviews.length === 1 ? 'reseña' : 'reseñas'}</span>
        </div>
        <form className="review-form" onSubmit={submitReview}>
          <h3>Dejá tu reseña</h3>
          <p>No necesitás una cuenta. Usamos tu correo únicamente para validar la publicación.</p>
          <div className="form-row">
            <label>Nombre
              <input className="form-control" required maxLength={50} value={reviewForm.nombre} onChange={(event) => setReviewForm({ ...reviewForm, nombre: event.target.value })} />
            </label>
            <label>Apellido
              <input className="form-control" required maxLength={50} value={reviewForm.apellido} onChange={(event) => setReviewForm({ ...reviewForm, apellido: event.target.value })} />
            </label>
          </div>
          <label>Correo electrónico
            <input className="form-control" type="email" required maxLength={50} autoComplete="email" value={reviewForm.correo} onChange={(event) => setReviewForm({ ...reviewForm, correo: event.target.value })} />
          </label>
          <fieldset className="review-rating">
            <legend>Tu calificación</legend>
            <div className="review-rating-options">
              {[1, 2, 3, 4, 5].map((rating) => (
                <label key={rating}>
                  <input
                    type="radio"
                    name="calificacion"
                    value={rating}
                    checked={reviewForm.calificacion === rating}
                    onChange={() => setReviewForm({ ...reviewForm, calificacion: rating })}
                  />
                  <span aria-label={`${rating} estrellas`}>★</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label>Comentario
            <textarea className="form-control" required minLength={10} maxLength={1000} rows="4" value={reviewForm.comentario} onChange={(event) => setReviewForm({ ...reviewForm, comentario: event.target.value })} placeholder="Contanos qué te pareció este producto (mínimo 10 caracteres)." />
          </label>
          {reviewError && <div className="alert alert-danger" role="alert">{reviewError}</div>}
          <button className="btn btn-primary" type="submit" disabled={reviewSubmitting}>
            {reviewSubmitting ? 'Publicando reseña…' : 'Publicar reseña'}
          </button>
        </form>
        <div className="review-list">
          {loadingReviews ? <Loading label="Cargando reseñas..." /> : reviewError && !reviews.length ? (
            <ErrorBanner message={reviewError} />
          ) : reviews.length ? reviews.map((review) => (
            <article className="review-card" key={review.idResena}>
              <div className="review-card-heading">
                <strong>{review.nombre} {review.apellido}</strong>
                <span className="review-stars" aria-label={`${review.calificacion} de 5 estrellas`}>
                  {'★'.repeat(review.calificacion)}{'☆'.repeat(5 - review.calificacion)}
                </span>
              </div>
              <p>{review.comentario}</p>
              <time dateTime={review.fechaCreacion}>{new Date(review.fechaCreacion).toLocaleDateString('es-AR')}</time>
            </article>
          )) : <p className="reviews-empty">Todavía no hay opiniones. ¡Sé la primera persona en compartir la tuya!</p>}
        </div>
      </section>
    </div>
  );
}

function AuthPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user, setUser } = useAuth();
  const { setCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useNotify();

  if (user) return <Navigate to={user.rol === 'ADMIN' ? '/admin' : user.rol === 'VENDEDOR' ? '/vendedor' : '/'} replace />;

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const completeLogin = async (profile) => {
    const pending = location.state?.pendingProduct;
    if (pending && profile.rol === 'CLIENTE') {
      const updatedCart = await api('/carrito/items', {
        method: 'POST',
        body: JSON.stringify({ idProducto: pending.idProducto, cantidad: location.state?.quantity || 1 }),
      });
      setUser(profile);
      setCart(updatedCart);
      notify('Producto agregado al carrito.');
      const target = location.state?.returnTo;
      return navigate({
        pathname: target?.pathname || '/',
        search: target?.search || '',
        hash: target?.hash || '',
      }, { replace: true });
    }
    setUser(profile);
    const target = location.state?.returnTo;
    navigate(profile.rol === 'ADMIN' ? '/admin' : profile.rol === 'VENDEDOR' ? '/vendedor' : target?.pathname || '/', { replace: true });
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const profile = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) });
      await completeLogin(profile);
    } catch (requestError) {
      setError(requestError.status === 401 ? 'Correo o contraseña incorrectos.' : requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submitGoogle = async (credentialResponse) => {
    if (!credentialResponse.credential) {
      setError('Google no devolvió una credencial válida. Intentá nuevamente.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const profile = await api('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });
      await completeLogin(profile);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card">
        <div className="auth-icon"><i className="bi bi-person-lock" /></div>
        <h1>¡Qué bueno verte!</h1><p>Ingresá a tu cuenta para continuar con tu proyecto.</p>
        {location.state?.notice && <div className="alert alert-success" role="status">{location.state.notice}</div>}
        <ErrorBanner message={error} />
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="email">Correo electrónico</label>
          <div className="input-icon"><i className="bi bi-envelope" /><input id="email" name="email" type="email" className="form-control" autoComplete="email" required value={form.email} onChange={onChange} placeholder="vos@ejemplo.com" /></div>
          <label htmlFor="password">Contraseña</label>
          <div className="input-icon"><i className="bi bi-lock" /><input id="password" name="password" type="password" className="form-control" autoComplete="current-password" required value={form.password} onChange={onChange} placeholder="Tu contraseña" /></div>
          <button className="btn btn-primary btn-lg w-100" disabled={submitting}>{submitting ? 'Ingresando...' : 'Ingresar'} {!submitting && <i className="bi bi-arrow-right ms-2" />}</button>
        </form>
        {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <div className="google-login">
            <GoogleLogin
              onSuccess={submitGoogle}
              onError={() => setError('No se pudo completar el inicio de sesión con Google. Intentá nuevamente.')}
              text="continue_with"
              shape="rectangular"
              width="320"
              locale="es"
              useOneTap={false}
            />
          </div>
        )}
        <div className="auth-switch">¿Todavía no tenés cuenta? <Link to="/registro" state={location.state}>Crear cuenta</Link></div>
        <div className="auth-switch">¿Querés vender? <Link to="/registro-vendedor">Solicitá tu cuenta vendedora</Link></div>
        <div className="auth-secure"><i className="bi bi-shield-lock me-1" />Tu información está protegida</div>
      </div>
    </AuthLayout>
  );
}

function RegisterPage() {
  const [form, setForm] = useState({ nombre: '', apellido: '', email: '', password: '', telefono: '', direccion: '', latitud: null, longitud: null });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setUser } = useAuth();
  const { setCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useNotify();

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submitGoogle = async (credentialResponse) => {
    if (!credentialResponse.credential) {
      setError('Google no devolvió una credencial válida. Intentá nuevamente.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const profile = await api('/auth/google', {
        method: 'POST',
        body: JSON.stringify({
          credential: credentialResponse.credential,
          latitud: form.latitud,
          longitud: form.longitud,
        }),
      });
      const pending = location.state?.pendingProduct;
      if (pending && profile.rol === 'CLIENTE') {
        const updatedCart = await api('/carrito/items', {
          method: 'POST',
          body: JSON.stringify({ idProducto: pending.idProducto, cantidad: location.state?.quantity || 1 }),
        });
        setUser(profile);
        setCart(updatedCart);
        notify('Producto agregado al carrito.');
        const target = location.state?.returnTo;
        return navigate({
          pathname: target?.pathname || '/',
          search: target?.search || '',
          hash: target?.hash || '',
        }, { replace: true });
      }

      setUser(profile);
      notify('Tu cuenta ya está lista. Ingresá para empezar a comprar.');
      const target = location.state?.returnTo;
      navigate(profile.rol === 'ADMIN' ? '/admin' : profile.rol === 'VENDEDOR' ? '/vendedor' : target?.pathname || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api('/auth/registro', { method: 'POST', body: JSON.stringify(form) });
      notify('Tu cuenta ya está lista. Ingresá para empezar a comprar.');
      navigate('/ingresar', { state: location.state, replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card register-card">
        <div className="auth-icon"><i className="bi bi-person-plus" /></div>
        <h1>Creá tu cuenta</h1><p>Sumate y empezá a construir tus ideas.</p>
        <ErrorBanner message={error} />
        <form onSubmit={submit} className="auth-form">
          <div className="form-row"><div><label htmlFor="nombre">Nombre</label><input id="nombre" name="nombre" className="form-control" required maxLength={50} value={form.nombre} onChange={onChange} /></div><div><label htmlFor="apellido">Apellido</label><input id="apellido" name="apellido" className="form-control" required maxLength={50} value={form.apellido} onChange={onChange} /></div></div>
          <label htmlFor="email">Correo electrónico</label><input id="email" type="email" name="email" className="form-control" autoComplete="email" required value={form.email} onChange={onChange} />
          <label htmlFor="password">Contraseña</label><input id="password" type="password" name="password" className="form-control" autoComplete="new-password" minLength={8} maxLength={72} required value={form.password} onChange={onChange} />
          <label htmlFor="telefono">Teléfono <span className="optional">(opcional)</span></label><input id="telefono" name="telefono" className="form-control" maxLength={15} value={form.telefono} onChange={onChange} />
          <label htmlFor="direccion">Dirección de entrega <span className="optional">(opcional)</span></label><input id="direccion" name="direccion" className="form-control" maxLength={255} value={form.direccion} onChange={onChange} />
          <LocationPicker
            label="Ubicación de entrega (opcional)"
            latitud={form.latitud}
            longitud={form.longitud}
            onChange={(latitud, longitud) => setForm((current) => ({ ...current, latitud, longitud }))}
          />
          <button className="btn btn-primary btn-lg w-100 mt-2" disabled={submitting}>{submitting ? 'Creando cuenta...' : 'Crear cuenta'}</button>
        </form>
        {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <div className="google-login">
            <GoogleLogin
              onSuccess={submitGoogle}
              onError={() => setError('No se pudo completar el registro con Google. Intentá nuevamente.')}
              text="signup_with"
              shape="rectangular"
              width="320"
              locale="es"
              useOneTap={false}
            />
          </div>
        )}
        <div className="auth-switch">¿Ya tenés cuenta? <Link to="/ingresar" state={location.state}>Ingresar</Link></div>
        <div className="auth-switch">¿Querés vender en la plataforma? <Link to="/registro-vendedor">Solicitá una cuenta vendedora</Link></div>
      </div>
    </AuthLayout>
  );
}

function VendorRegisterPage() {
  const [form, setForm] = useState({ nombre: '', apellido: '', email: '', password: '', telefono: '', direccion: '', latitud: null, longitud: null });
  const [googleCredential, setGoogleCredential] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const onChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submitGoogle = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api('/auth/registro-vendedor/google', {
        method: 'POST',
        body: JSON.stringify({
          credential: googleCredential,
          telefono: form.telefono,
          direccion: form.direccion,
          latitud: form.latitud,
          longitud: form.longitud,
        }),
      });
      navigate('/ingresar', {
        replace: true,
        state: { notice: 'Tu solicitud fue enviada y está esperando la aprobación de un administrador. Podrás ingresar cuando la aprueben.' },
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api('/auth/registro-vendedor', { method: 'POST', body: JSON.stringify(form) });
      navigate('/ingresar', {
        replace: true,
        state: { notice: 'Tu solicitud fue enviada y está esperando la aprobación de un administrador. Podrás ingresar cuando la aprueben.' },
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card register-card">
        <div className="auth-icon"><i className="bi bi-shop" /></div>
        <h1>Vendé en Corralón Central</h1>
        <p>Creá tu solicitud de vendedor. La cuenta se habilita cuando un administrador la apruebe.</p>
        <ErrorBanner message={error} />
        {!googleCredential && import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <div className="google-login">
            <GoogleLogin
              onSuccess={(response) => {
                if (!response.credential) {
                  setError('Google no devolvió una credencial válida. Intentá nuevamente.');
                  return;
                }
                setError('');
                setGoogleCredential(response.credential);
              }}
              onError={() => setError('No se pudo completar el registro con Google. Intentá nuevamente.')}
              text="signup_with"
              shape="rectangular"
              width="320"
              locale="es"
              useOneTap={false}
            />
          </div>
        )}
        {googleCredential && <p>Usaremos tu nombre y correo de Google. Completá los datos de contacto para enviar la solicitud.</p>}
        <form onSubmit={googleCredential ? submitGoogle : submit} className="auth-form">
          {!googleCredential && (
            <>
              <div className="form-row"><div><label htmlFor="seller-nombre">Nombre</label><input id="seller-nombre" name="nombre" className="form-control" required maxLength={50} value={form.nombre} onChange={onChange} /></div><div><label htmlFor="seller-apellido">Apellido</label><input id="seller-apellido" name="apellido" className="form-control" required maxLength={50} value={form.apellido} onChange={onChange} /></div></div>
              <label htmlFor="seller-email">Correo electrónico</label><input id="seller-email" type="email" name="email" className="form-control" autoComplete="email" required maxLength={50} value={form.email} onChange={onChange} />
              <label htmlFor="seller-password">Contraseña</label><input id="seller-password" type="password" name="password" className="form-control" autoComplete="new-password" minLength={8} maxLength={72} required value={form.password} onChange={onChange} />
            </>
          )}
          <label htmlFor="seller-telefono">Celular para WhatsApp</label><input id="seller-telefono" name="telefono" type="tel" className="form-control" autoComplete="tel" placeholder="+54 9 11 1234-5678" pattern="\+?[0-9 ()-]{8,20}" title="Ingresá entre 8 y 15 dígitos; podés incluir el prefijo internacional." maxLength={20} required value={form.telefono} onChange={onChange} /><div className="seller-category-help">Incluí el código de país para que puedan contactarte por WhatsApp.</div>
          <label htmlFor="seller-direccion">Dirección{googleCredential && <span className="text-danger"> *</span>}{!googleCredential && <span className="optional"> (opcional)</span>}</label><input id="seller-direccion" name="direccion" className="form-control" maxLength={255} required={Boolean(googleCredential)} value={form.direccion} onChange={onChange} />
          <LocationPicker
            label="Ubicación del local (opcional)"
            latitud={form.latitud}
            longitud={form.longitud}
            onChange={(latitud, longitud) => setForm((current) => ({ ...current, latitud, longitud }))}
          />
          <button className="btn btn-primary btn-lg w-100 mt-2" disabled={submitting}>{submitting ? 'Enviando solicitud...' : 'Solicitar cuenta vendedora'}</button>
        </form>
        {googleCredential && <button type="button" className="btn btn-link w-100 mt-2" onClick={() => setGoogleCredential('')}>Usar otro método de registro</button>}
        <div className="auth-switch">¿Ya tenés una cuenta? <Link to="/ingresar">Ingresar</Link></div>
        <div className="auth-switch">¿Querés comprar? <Link to="/registro">Crear cuenta de cliente</Link></div>
      </div>
    </AuthLayout>
  );
}

function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <div className="auth-aside"><div className="auth-aside-inner"><span className="auth-aside-logo"><i className="bi bi-bricks" /></span><h2>Un buen proyecto<br />empieza con todo.</h2><p>Encontrá materiales y herramientas para construir a tu manera.</p><div className="auth-aside-art"><i className="bi bi-house-gear-fill" /><span className="auth-art-sun" /></div></div></div>
      <div className="auth-form-side">{children}</div>
    </div>
  );
}

function CartPage() {
  const { cart, updateCartItem, removeCartItem, clearCart: emptyCart, loading, error, refresh } = useCart();
  const notify = useNotify();
  const [busyItem, setBusyItem] = useState(null);

  const updateQuantity = async (item, quantity) => {
    if (quantity < 1) return removeItem(item.idCarritoItem);
    setBusyItem(item.idCarritoItem);
    try {
      await updateCartItem(item.idCarritoItem, quantity);
    } catch (error) {
      notify(error.message, 'danger');
    } finally {
      setBusyItem(null);
    }
  };
  const removeItem = async (id) => {
    setBusyItem(id);
    try {
      await removeCartItem(id);
      notify('Producto quitado del carrito.');
    } catch (error) {
      notify(error.message, 'danger');
    } finally {
      setBusyItem(null);
    }
  };
  const clearCart = async () => {
    try {
      await emptyCart();
      notify('Vaciaste tu carrito.');
    } catch (error) {
      notify(error.message, 'danger');
    }
  };

  if (loading) return <div className="container page-container"><Loading /></div>;
  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><span>Mi carrito</span></div>
      <SectionTitle eyebrow="TU SELECCIÓN" title="Mi carrito" action={cart.items?.length > 0 && <button className="btn btn-link text-muted" onClick={clearCart}>Vaciar carrito</button>} />
      <ErrorBanner message={error} onRetry={() => refresh().catch(() => {})} />
      {!cart.items?.length ? (
        <EmptyState icon="bi-cart-x" title="Tu carrito está esperando" description="Cuando encuentres algo que te guste, agregalo acá." action="Explorar productos" />
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.idCarritoItem}>
                <Link to={`/producto/${item.idProducto}`} className="cart-item-image"><img src={item.imagenUrl || placeholder} alt={item.nombreProducto} onError={(event) => { event.currentTarget.src = placeholder; }} /></Link>
                <div className="cart-item-info"><Link to={`/producto/${item.idProducto}`} className="cart-item-name">{item.nombreProducto}</Link><span className="cart-item-unit">{formatPrice(item.precioUnitario)} c/u</span><button className="remove-item" onClick={() => removeItem(item.idCarritoItem)} disabled={busyItem === item.idCarritoItem}><i className="bi bi-trash3 me-1" />Quitar</button></div>
                <div className="cart-item-controls"><div className="quantity-control"><button disabled={busyItem === item.idCarritoItem} onClick={() => updateQuantity(item, item.cantidad - 1)}>−</button><span>{item.cantidad}</span><button disabled={busyItem === item.idCarritoItem} onClick={() => updateQuantity(item, item.cantidad + 1)}>+</button></div><strong>{formatPrice(item.subtotal)}</strong></div>
              </article>
            ))}
          </div>
          <CartSummary cart={cart} />
        </div>
      )}
    </div>
  );
}

function CheckoutPage() {
  const { cart, refresh } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState(user?.direccion || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const notify = useNotify();

  const submit = async (event) => {
    event.preventDefault();
    if (!cart.items?.length) return navigate('/carrito', { replace: true });
    setSubmitting(true);
    setError('');
    try {
      const order = await api('/pedidos', { method: 'POST', body: JSON.stringify({ direccionEntrega: address.trim() }) });
      await refresh();
      notify('¡Pedido confirmado! Ya podés seguir su estado en Mis compras.');
      navigate(`/mis-compras?pedido=${order.idPedido}`, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><Link to="/carrito">Mi carrito</Link><i className="bi bi-chevron-right" /><span>Finalizar compra</span></div>
      <SectionTitle eyebrow="UN PASO MÁS" title="Finalizar compra" />
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h3><span>1</span> Entrega</h3><p>¿A dónde enviamos tu compra?</p>
          <label htmlFor="address">Dirección de entrega</label>
          <textarea id="address" className="form-control" rows="3" maxLength={255} required value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Calle, número, localidad y provincia" />
          <div className="checkout-note"><i className="bi bi-info-circle me-2" />Confirmá que la dirección esté completa para coordinar la entrega.</div>
          {error && <ErrorBanner message={error} />}
          <button className="btn btn-primary btn-lg mt-4" disabled={submitting || !cart.items?.length}>{submitting ? 'Confirmando pedido...' : 'Confirmar pedido'} <i className="bi bi-arrow-right ms-2" /></button>
          <p className="checkout-terms"><i className="bi bi-shield-check me-1" />Al confirmar, el pedido queda registrado en tu cuenta.</p>
        </form>
        <div className="checkout-summary">
          <h3>Tu compra</h3>
          {cart.items?.map((item) => <div className="checkout-product" key={item.idCarritoItem}><span>{item.nombreProducto} <small>× {item.cantidad}</small></span><strong>{formatPrice(item.subtotal)}</strong></div>)}
          <div className="summary-row mt-3"><span>Envío</span><strong className="text-success">Gratis</strong></div><hr /><div className="summary-total"><span>Total</span><strong>{formatPrice(cart.total)}</strong></div>
        </div>
      </div>
    </div>
  );
}

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  useEffect(() => {
    api('/pedidos?page=0&size=20&sort=fechaPedido,desc')
      .then((result) => setOrders(result.contenido || []))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><span>Mis compras</span></div>
      <SectionTitle eyebrow="TU ACTIVIDAD" title="Mis compras" />
      <ErrorBanner message={error} />
      {searchParams.get('pedido') && <div className="alert alert-success"><i className="bi bi-check-circle me-2" />Pedido #{searchParams.get('pedido')} confirmado. Gracias por tu compra.</div>}
      {loading ? <Loading /> : orders.length ? (
        <div className="orders-list">{orders.map((order) => (
          <article className="order-card" key={order.idPedido}>
            <div className="order-head"><span>Pedido <strong>#{order.idPedido}</strong></span><span className={`order-status status-${String(order.estado).toLowerCase()}`}>{String(order.estado).replaceAll('_', ' ')}</span></div>
            <div className="order-meta"><span><i className="bi bi-calendar3 me-2" />{new Date(order.fechaPedido).toLocaleDateString('es-AR')}</span><span><i className="bi bi-person me-2" />{order.nombreCliente}</span></div>
            <div className="order-total"><span>Total del pedido</span><strong>{formatPrice(order.total)}</strong></div>
          </article>
        ))}</div>
      ) : <EmptyState icon="bi-box-seam" title="Todavía no hiciste compras" description="Cuando confirmes tu primer pedido, vas a poder seguirlo desde acá." action="Explorar productos" />}
    </div>
  );
}

function VendorPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loadingSubcategories, setLoadingSubcategories] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [image, setImage] = useState(null);
  const [imageInputKey, setImageInputKey] = useState(0);
  const [editingProductId, setEditingProductId] = useState(null);
  const [form, setForm] = useState({ nombre: '', descripcion: '', precio: '', stock: '', idSubcategoria: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const notify = useNotify();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ownProducts, categoryList] = await Promise.all([
        api('/vendedor/productos'),
        api('/categorias'),
      ]);
      setProducts(ownProducts);
      setCategories(categoryList);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!categoryId) {
      setSubcategories([]);
      setLoadingSubcategories(false);
      return;
    }
    let active = true;
    setLoadingSubcategories(true);
    api(`/categorias/${categoryId}/subcategorias`)
      .then((items) => {
        if (active) {
          setSubcategories(items);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingSubcategories(false);
      });
    return () => { active = false; };
  }, [categoryId]);

  const resetForm = () => {
    setEditingProductId(null);
    setForm({ nombre: '', descripcion: '', precio: '', stock: '', idSubcategoria: '' });
    setCategoryId('');
    setImage(null);
    setImageInputKey((key) => key + 1);
    setError('');
  };

  const editProduct = (product) => {
    setEditingProductId(product.idProducto);
    setForm({
      nombre: product.nombre || '',
      descripcion: product.descripcion || '',
      precio: String(product.precio ?? ''),
      stock: String(product.stock ?? ''),
      idSubcategoria: String(product.idSubcategoria ?? ''),
    });
    setCategoryId(String(product.idCategoria ?? ''));
    setImage(null);
    setImageInputKey((key) => key + 1);
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const editing = editingProductId !== null;
      const saved = await api(
        editing ? `/vendedor/productos/${editingProductId}` : '/vendedor/productos',
        {
          method: editing ? 'PUT' : 'POST',
          body: JSON.stringify({
            ...form,
            precio: Number(form.precio),
            stock: Number(form.stock),
            idSubcategoria: Number(form.idSubcategoria),
          }),
        },
      );
      let imageError = '';
      if (image) {
        const data = new FormData();
        data.append('archivo', image);
        try {
          await api(`/vendedor/productos/${saved.idProducto}/imagen`, { method: 'PUT', body: data });
        } catch (requestError) {
          imageError = `Los datos del producto quedaron guardados, pero no se pudo subir la imagen: ${requestError.message}. Podés volver a intentarlo editando la publicación.`;
        }
      }
      resetForm();
      notify(
        imageError || (editing
          ? 'Cambios guardados. La publicación volverá a quedar pendiente hasta que un administrador la apruebe.'
          : 'Producto enviado. Quedará visible en el catálogo cuando un administrador lo apruebe.'),
        imageError ? 'danger' : 'success',
      );
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><span>Mi tienda</span></div>
      <SectionTitle eyebrow="PANEL DE VENDEDOR" title="Publicá tus productos" />
      <div className="alert alert-info seller-review-note"><i className="bi bi-info-circle me-2" />Cada publicación requiere aprobación administrativa antes de aparecer en el catálogo.</div>
      <ErrorBanner message={error} onRetry={load} />
      <div className="seller-layout">
        <form className="seller-form" onSubmit={submit}>
          <h3><i className={`bi ${editingProductId ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`} />{editingProductId ? 'Editar producto' : 'Nuevo producto'}</h3>
          <p>{editingProductId ? 'Actualizá los datos de tu publicación. Los cambios requieren aprobación administrativa.' : 'Elegí una categoría y completá los datos de tu publicación.'}</p>
          <label htmlFor="seller-product-name">Nombre del producto</label>
          <input id="seller-product-name" className="form-control" required maxLength={100} value={form.nombre} onChange={(event) => setForm({ ...form, nombre: event.target.value })} />
          <label htmlFor="seller-product-description">Descripción</label>
          <textarea id="seller-product-description" className="form-control" rows="3" maxLength={500} value={form.descripcion} onChange={(event) => setForm({ ...form, descripcion: event.target.value })} />
          <div className="form-row">
            <div><label htmlFor="seller-product-price">Precio</label><input id="seller-product-price" type="number" className="form-control" min="0" step="0.01" required value={form.precio} onChange={(event) => setForm({ ...form, precio: event.target.value })} /></div>
            <div><label htmlFor="seller-product-stock">Stock</label><input id="seller-product-stock" type="number" className="form-control" min="0" step="1" required value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} /></div>
          </div>
          <label htmlFor="seller-category">Categoría</label>
          <select id="seller-category" className="form-select" required value={categoryId} onChange={(event) => {
            setCategoryId(event.target.value);
            setForm((current) => ({ ...current, idSubcategoria: '' }));
          }}>
            <option value="">Seleccioná una categoría</option>
            {categories.map((category) => <option key={category.idCategoria} value={category.idCategoria}>{category.nombre}</option>)}
          </select>
          {!categories.length && <div className="seller-category-help">Todavía no hay categorías activas. Un administrador puede crearlas desde su panel.</div>}
          <label htmlFor="seller-subcategory">Subcategoría</label>
          <select id="seller-subcategory" className="form-select" required disabled={!categoryId || !subcategories.length || loadingSubcategories} value={form.idSubcategoria} onChange={(event) => setForm({ ...form, idSubcategoria: event.target.value })}>
            <option value="">Seleccioná una subcategoría</option>
            {subcategories.map((subcategory) => <option key={subcategory.idSubcategoria} value={subcategory.idSubcategoria}>{subcategory.nombre}</option>)}
          </select>
          {categoryId && !subcategories.length && !loadingSubcategories && <div className="seller-category-help">Esta categoría todavía no tiene subcategorías activas.</div>}
          <label htmlFor="seller-product-image">{editingProductId ? 'Cambiar imagen' : 'Imagen'} <span className="optional">(opcional)</span></label>
          <input key={imageInputKey} id="seller-product-image" type="file" className="form-control" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
            const selectedImage = event.target.files?.[0] || null;
            if (selectedImage && selectedImage.size > 5 * 1024 * 1024) {
              setImage(null);
              setError('La imagen no puede superar los 5 MB.');
              setImageInputKey((key) => key + 1);
              return;
            }
            setImage(selectedImage);
            setError('');
          }} />
          {editingProductId && <div className="seller-category-help">Si no seleccionás otra, se conserva la imagen actual.</div>}
          <button type="submit" className="btn btn-primary btn-lg w-100 mt-3" disabled={submitting || !categories.length || !subcategories.length}>
            {submitting ? 'Guardando producto...' : editingProductId ? 'Guardar cambios' : 'Enviar a revisión'}
          </button>
          {editingProductId && <button type="button" className="btn btn-outline-secondary w-100 mt-2" onClick={resetForm} disabled={submitting}>Cancelar edición</button>}
        </form>
        <section className="seller-products">
          <div className="seller-list-heading"><div><h3>Mis publicaciones</h3><p>Consultá el estado de aprobación de tus productos.</p></div><button className="btn btn-outline-primary btn-sm" onClick={load} disabled={loading}><i className="bi bi-arrow-clockwise me-1" />Actualizar</button></div>
          {loading ? <Loading /> : products.length ? (
            <div className="seller-product-list">
              {products.map((product) => (
                <article className="seller-product-card" key={product.idProducto}>
                  <img src={product.imagenUrl || placeholder} alt={product.nombre} onError={(event) => { event.currentTarget.src = placeholder; }} />
                  <div className="seller-product-info">
                    <strong>{product.nombre}</strong>
                    <span>{product.nombreCategoria} · {product.nombreSubcategoria}</span>
                    <span>{formatPrice(product.precio)} · Stock: {product.stock}</span>
                  </div>
                  <div className="seller-product-actions">
                    <span className={`badge ${product.activo ? 'text-bg-success' : 'text-bg-warning'}`}>{product.activo ? 'Aprobado' : 'Pendiente'}</span>
                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => editProduct(product)} disabled={submitting}>
                      <i className="bi bi-pencil me-1" />Editar
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : <EmptyState icon="bi-box-seam" title="Todavía no publicaste productos" description="Completá el formulario para enviar tu primera publicación a revisión." />}
        </section>
      </div>
    </div>
  );
}

function AdminPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [subcategoryName, setSubcategoryName] = useState('');
  const [subcategoryCategoryId, setSubcategoryCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingCatalog, setSavingCatalog] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [subcategoryFilter, setSubcategoryFilter] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('TODOS');
  const [userFilter, setUserFilter] = useState('');
  const notify = useNotify();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [productPage, categoryList, userPage] = await Promise.all([
        api('/admin/productos?page=0&size=100&sort=nombre,asc'),
        api('/admin/categorias'),
        api('/admin/usuarios?page=0&size=100&sort=apellido,asc'),
      ]);
      setProducts(productPage.contenido || []);
      setCategories(categoryList);
      setUsers(userPage.contenido || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    setSubcategoryFilter('');
    if (!categoryFilter) {
      setSubcategories([]);
      return undefined;
    }
    let active = true;
    api(`/admin/categorias/${categoryFilter}/subcategorias`)
      .then((result) => { if (active) setSubcategories(result); })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, [categoryFilter]);

  const toggleProduct = async (product) => {
    try {
      await api(`/admin/productos/${product.idProducto}/${product.activo ? 'desactivar' : 'activar'}`, { method: 'PATCH' });
      notify(product.activo ? 'Producto desactivado.' : 'Producto activado.');
      load();
    } catch (requestError) {
      notify(requestError.message, 'danger');
    }
  };

  const approveSeller = async (seller) => {
    try {
      await api(`/admin/usuarios/${seller.idUsuario}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ activo: true }),
      });
      notify(`Cuenta de ${seller.nombre} ${seller.apellido} aprobada.`);
      await load();
    } catch (requestError) {
      notify(requestError.message, 'danger');
    }
  };

  const createCategory = async (event) => {
    event.preventDefault();
    setSavingCatalog(true);
    setError('');
    try {
      await api('/admin/categorias', {
        method: 'POST',
        body: JSON.stringify({ nombre: categoryName.trim() }),
      });
      setCategoryName('');
      notify('Categoría creada y disponible para vendedores.');
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingCatalog(false);
    }
  };

  const createSubcategory = async (event) => {
    event.preventDefault();
    setSavingCatalog(true);
    setError('');
    try {
      await api('/admin/subcategorias', {
        method: 'POST',
        body: JSON.stringify({
          nombre: subcategoryName.trim(),
          idCategoria: Number(subcategoryCategoryId),
        }),
      });
      setSubcategoryName('');
      notify('Subcategoría creada y disponible para vendedores.');
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingCatalog(false);
    }
  };

  const filteredUsers = useMemo(() => users.filter((account) => {
    const roleMatches = userRoleFilter === 'TODOS'
      ? account.rol === 'CLIENTE' || account.rol === 'VENDEDOR'
      : account.rol === userRoleFilter;
    const search = userFilter.trim().toLowerCase();
    return roleMatches && (!search || `${account.nombre} ${account.apellido} ${account.email}`.toLowerCase().includes(search));
  }), [users, userRoleFilter, userFilter]);
  const filtered = useMemo(() => products.filter((product) => {
    const search = filter.trim().toLowerCase();
    return (!search || `${product.nombre} ${product.nombreVendedor || ''} ${product.apellidoVendedor || ''}`.toLowerCase().includes(search))
      && (!categoryFilter || String(product.idCategoria) === categoryFilter)
      && (!subcategoryFilter || String(product.idSubcategoria) === subcategoryFilter);
  }), [products, filter, categoryFilter, subcategoryFilter]);
  return (
    <div className="container page-container">
      <div className="breadcrumbs"><Link to="/">Inicio</Link><i className="bi bi-chevron-right" /><span>Administración</span></div>
      <SectionTitle eyebrow="GESTIÓN DE LA TIENDA" title="Panel administrador" />
      <div className="admin-stats"><div><span className="admin-stat-icon"><i className="bi bi-box-seam" /></span><span><small>Productos</small><strong>{products.length}</strong></span></div><div><span className="admin-stat-icon"><i className="bi bi-grid" /></span><span><small>Categorías</small><strong>{categories.length}</strong></span></div><div><span className="admin-stat-icon"><i className="bi bi-check2-circle" /></span><span><small>Activos</small><strong>{products.filter((item) => item.activo).length}</strong></span></div></div>
      <ErrorBanner message={error} onRetry={load} />
      <div className="admin-catalog-tools">
        <form className="admin-catalog-form" onSubmit={createCategory}>
          <h3><i className="bi bi-grid me-2" />Crear categoría</h3>
          <p>Las categorías nuevas quedan activas para que los vendedores puedan elegirlas.</p>
          <label htmlFor="admin-category-name">Nombre</label>
          <input id="admin-category-name" className="form-control" maxLength={100} required value={categoryName} onChange={(event) => setCategoryName(event.target.value)} />
          <button className="btn btn-outline-primary mt-3" disabled={savingCatalog}>{savingCatalog ? 'Guardando...' : 'Crear categoría'}</button>
        </form>
        <form className="admin-catalog-form" onSubmit={createSubcategory}>
          <h3><i className="bi bi-diagram-3 me-2" />Crear subcategoría</h3>
          <p>Vinculá la subcategoría con una categoría existente.</p>
          <label htmlFor="admin-subcategory-category">Categoría</label>
          <select id="admin-subcategory-category" className="form-select" required value={subcategoryCategoryId} onChange={(event) => setSubcategoryCategoryId(event.target.value)}>
            <option value="">Seleccioná una categoría</option>
            {categories.map((category) => <option key={category.idCategoria} value={category.idCategoria}>{category.nombre}</option>)}
          </select>
          <label htmlFor="admin-subcategory-name">Nombre</label>
          <input id="admin-subcategory-name" className="form-control" maxLength={100} required value={subcategoryName} onChange={(event) => setSubcategoryName(event.target.value)} />
          <button className="btn btn-outline-primary mt-3" disabled={savingCatalog || !categories.length}>{savingCatalog ? 'Guardando...' : 'Crear subcategoría'}</button>
        </form>
      </div>
      <div className="admin-table-head">
        <div><h3>Usuarios</h3><p>Filtrá clientes y vendedores; las cuentas vendedoras pendientes se pueden aprobar desde acá.</p></div>
        <div className="admin-filters">
          <select className="form-select" aria-label="Filtrar usuarios por rol" value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)}>
            <option value="TODOS">Clientes y vendedores</option>
            <option value="CLIENTE">Clientes</option>
            <option value="VENDEDOR">Vendedores</option>
          </select>
          <input className="form-control" placeholder="Buscar por nombre o correo..." value={userFilter} onChange={(event) => setUserFilter(event.target.value)} />
        </div>
      </div>
      {loading ? <Loading /> : (
        <div className="table-responsive admin-table-wrap mb-4">
          <table className="table align-middle admin-table"><thead><tr><th>Nombre</th><th>Correo electrónico</th><th>Teléfono</th><th>Tipo</th><th>Estado</th><th className="text-end">Acción</th></tr></thead><tbody>
            {filteredUsers.map((account) => <tr key={account.idUsuario}><td>{account.nombre} {account.apellido}</td><td>{account.email}</td><td>{account.telefono || '—'}</td><td>{account.rol === 'VENDEDOR' ? 'Vendedor' : 'Cliente'}</td><td><span className={`badge ${account.activo ? 'text-bg-success' : 'text-bg-warning'}`}>{account.activo ? 'Activo' : account.rol === 'VENDEDOR' ? 'Pendiente' : 'Inactivo'}</span></td><td className="text-end">{account.rol === 'VENDEDOR' && !account.activo ? <button className="btn btn-sm btn-outline-success" onClick={() => approveSeller(account)}>Aprobar</button> : <span className="text-muted">—</span>}</td></tr>)}
            {!filteredUsers.length && <tr><td colSpan="6" className="text-center text-muted py-4">No hay usuarios para mostrar.</td></tr>}
          </tbody></table>
        </div>
      )}
      <div className="admin-table-head">
        <div><h3>Productos</h3><p>Administrá la visibilidad de los productos del catálogo.</p></div>
        <div className="admin-filters">
          <input className="form-control" placeholder="Filtrar productos..." value={filter} onChange={(event) => setFilter(event.target.value)} />
          <select className="form-select" aria-label="Filtrar por categoría" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="">Todas las categorías</option>
            {categories.map((category) => <option key={category.idCategoria} value={category.idCategoria}>{category.nombre}</option>)}
          </select>
          <select className="form-select" aria-label="Filtrar por subcategoría" value={subcategoryFilter} onChange={(event) => setSubcategoryFilter(event.target.value)} disabled={!categoryFilter}>
            <option value="">Todas las subcategorías</option>
            {subcategories.map((subcategory) => <option key={subcategory.idSubcategoria} value={subcategory.idSubcategoria}>{subcategory.nombre}</option>)}
          </select>
        </div>
      </div>
      {loading ? <Loading /> : (
        <div className="table-responsive admin-table-wrap">
          <table className="table align-middle admin-table"><thead><tr><th>Producto</th><th>Categoría</th><th>Subcategoría</th><th>Origen</th><th>Precio</th><th>Stock</th><th>Estado</th><th className="text-end">Acción</th></tr></thead><tbody>
            {filtered.map((product) => <tr key={product.idProducto}><td><div className="admin-product"><img src={product.imagenUrl || placeholder} alt="" /><strong>{product.nombre}</strong></div></td><td>{product.nombreCategoria}</td><td>{product.nombreSubcategoria}</td><td>{product.publicadoPorVendedor ? <Link to={`/vendedores/${product.idVendedor}`}>{product.nombreVendedor} {product.apellidoVendedor}</Link> : 'Administración'}</td><td>{formatPrice(product.precio)}</td><td>{product.stock}</td><td><span className={`badge ${product.activo ? 'text-bg-success' : 'text-bg-secondary'}`}>{product.activo ? 'Activo' : 'Pendiente'}</span></td><td className="text-end"><button className={`btn btn-sm ${product.activo ? 'btn-outline-danger' : 'btn-outline-success'}`} onClick={() => toggleProduct(product)}>{product.activo ? 'Desactivar' : 'Aprobar'}</button></td></tr>)}
            {!filtered.length && <tr><td colSpan="8" className="text-center text-muted py-5">No hay productos para mostrar.</td></tr>}
          </tbody></table>
        </div>
      )}
    </div>
  );
}

function NotFoundPage() {
  return <div className="container page-container"><EmptyState icon="bi-compass" title="Esta página no está disponible" description="Volvé al inicio y seguí explorando el catálogo." action="Ir al inicio" /></div>;
}

export default App;
