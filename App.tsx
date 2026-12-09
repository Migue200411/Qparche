import React, { useEffect, useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsapp from './components/FloatingWhatsapp';
import AssistantDrawer from './components/AssistantDrawer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import CollectionPage from './pages/CollectionPage';
import CustomDesign from './pages/CustomDesign';
import ProductDetail from './pages/ProductDetail';
import Info from './pages/Info';
import Admin from './pages/Admin';
import { STORE_PRODUCT_BY_ID } from './data/collectionsData';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: { hasError: boolean };
  props: any;
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
          <div className="text-center p-8 max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm">
            <h1 className="text-3xl font-display font-extrabold text-[#111111] uppercase mb-3">
              Ups, algo salió mal
            </h1>
            <p className="text-slate-600 text-sm mb-6">
              Hubo un inconveniente cargando esta sección. Puedes volver al inicio e intentarlo de nuevo.
            </p>
            <a
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 bg-[#E10600] hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors"
            >
              Volver al Inicio
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: "Q'Parche | Motorsport & Sportswear — Camisetas F1, Buzos y Polos Polux",
    description:
      "Tu estilo, tu equipo y tu pasión. Camisetas F1 personalizadas ($70.000), buzos deportivos y Burda, polos Polux y diseños propios bajo pedido en Colombia.",
  },
  '/camisetas': {
    title: "Camisetas Fórmula 1 Personalizadas | Q'Parche Motorsport",
    description:
      'Explora 15 modelos de camisetas F1 con sublimación full color y personalización de nombre y dorsal incluida por $70.000 COP.',
  },
  '/buzos': {
    title: "Buzos Motorsport (Deportivo y Burda) | Q'Parche",
    description:
      'Buzos inspirados en Ferrari, Mercedes, McLaren, Red Bull y Cadillac. Disponibles en Buzo deportivo ($84.900) y Buzo Burda ($99.900 COP).',
  },
  '/polos': {
    title: "Polos Polux Motorsport | Q'Parche Sportswear",
    description:
      'Polos Polux ($74.900 COP) inspiradas en Ferrari, Mercedes, McLaren, Red Bull y Cadillac. Confección bajo pedido en tallas S–XXL.',
  },
  '/personaliza': {
    title: "Personaliza tu Camiseta o Sube tu Diseño | Q'Parche",
    description:
      'Sube tu propio diseño o idea y personaliza talla y color base por $75.000 COP con envío gratis en Barranquilla y Soledad.',
  },
  '/info': {
    title: "Envíos, Tiempos de Confección y Pagos | Q'Parche",
    description:
      'Conoce tiempos de confección, reserva 50/50 con Nequi, Daviplata o Bancolombia, envíos gratis en Barranquilla y despachos por Interrapidísimo.',
  },
  '/admin': {
    title: "Panel Operativo | Q'Parche AI",
    description: "Consola administrativa privada de Q'Parche AI.",
  },
};

function upsertMetaTag(attr: 'name' | 'property', key: string, value: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

const AppShell: React.FC = () => {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  const isAdminRoute = normalizedPath === '/admin';

  useEffect(() => {
    const productMatch = normalizedPath.match(/^\/producto\/([^/]+)$/);
    const matchedProduct = productMatch ? STORE_PRODUCT_BY_ID[productMatch[1]] : undefined;

    const seo = matchedProduct
      ? {
          title: `${matchedProduct.name} | Q'Parche Motorsport & Sportswear`,
          description: matchedProduct.description,
        }
      : ROUTE_SEO[normalizedPath] || ROUTE_SEO['/'];

    document.title = seo.title;
    upsertMetaTag('name', 'description', seo.description);
    upsertMetaTag('property', 'og:title', seo.title);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('name', 'twitter:title', seo.title);
    upsertMetaTag('name', 'twitter:description', seo.description);

    if (typeof window !== 'undefined') {
      const canonicalHref = `${window.location.origin}${normalizedPath}`;
      upsertMetaTag('property', 'og:url', canonicalHref);
      const socialImageHref = matchedProduct
        ? `${window.location.origin}${matchedProduct.image}`
        : `${window.location.origin}/images/collections/og-qparche-inicio.jpg`;
      upsertMetaTag('property', 'og:image', socialImageHref);
      upsertMetaTag('name', 'twitter:image', socialImageHref);
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalHref);
    }

    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [normalizedPath, location.hash]);

  if (isAdminRoute) {
    return (
      <ErrorBoundary>
        <Admin />
      </ErrorBoundary>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-body">
      <Navbar onOpenAssistant={() => setAssistantOpen(true)} />
      <main className="flex-grow">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home onOpenAssistant={() => setAssistantOpen(true)} />} />
            <Route
              path="/camisetas"
              element={
                <Catalog
                  category="deportiva"
                  subset="f1"
                  onOpenAssistant={() => setAssistantOpen(true)}
                />
              }
            />
            <Route path="/f1" element={<Navigate to="/camisetas" replace />} />
            <Route
              path="/buzos"
              element={
                <CollectionPage
                  collection="buzos"
                  onOpenAssistant={() => setAssistantOpen(true)}
                />
              }
            />
            <Route
              path="/polos"
              element={
                <CollectionPage
                  collection="polos"
                  onOpenAssistant={() => setAssistantOpen(true)}
                />
              }
            />
            <Route path="/personaliza" element={<CustomDesign />} />
            <Route path="/crear" element={<Navigate to="/personaliza" replace />} />
            <Route path="/producto/:id" element={<ProductDetail />} />
            <Route path="/info" element={<Info />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <Footer />
      <FloatingWhatsapp />
      <AssistantDrawer
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AppShell />
    </Router>
  );
};

export default App;