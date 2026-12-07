import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsapp from './components/FloatingWhatsapp';
import AssistantDrawer from './components/AssistantDrawer';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import CustomDesign from './pages/CustomDesign';
import Info from './pages/Info';
import Admin from './pages/Admin';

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
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
          <div className="text-center p-8 max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm">
            <h1 className="text-3xl font-display font-extrabold text-slate-900 uppercase mb-3">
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
    title: "Q'Parche | Camisetas Motorsport y Fórmula 1 Personalizadas",
    description:
      "Camisetas inspiradas en el automovilismo personalizadas con tu nombre y número. Sublimación full color en Barranquilla con envíos a toda Colombia.",
  },
  '/f1': {
    title: "Catálogo Fórmula 1 | Q'Parche Camisetas Motorsport",
    description:
      "Explora 15 ediciones de camisetas inspiradas en escuderías de F1. Personalización con nombre y número incluida por $70.000 COP.",
  },
  '/crear': {
    title: "Crea tu Camiseta Personalizada | Q'Parche",
    description:
      "Sube tu propio diseño o idea y personaliza talla y color. Confección bajo pedido por $75.000 COP con envío gratis en Barranquilla.",
  },
  '/info': {
    title: "Envíos, Tiempos y Pagos | Q'Parche",
    description:
      "Conoce nuestros tiempos de confección, pagos 50/50, garantía de calidad y cobertura de envíos en Barranquilla y toda Colombia.",
  },
  '/admin': {
    title: "Panel Operativo | Q'Parche AI",
    description: "Consola administrativa privada de Q'Parche AI.",
  },
};

const AppShell: React.FC = () => {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const location = useLocation();
  const isDirectAdminPath =
    typeof window !== 'undefined' &&
    window.location.pathname.replace(/\/+$/, '') === '/admin';
  const isAdminRoute = isDirectAdminPath || location.pathname === '/admin';

  useEffect(() => {
    const seo = ROUTE_SEO[isAdminRoute ? '/admin' : location.pathname] || ROUTE_SEO['/'];
    document.title = seo.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', seo.description);
    }
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash, isAdminRoute]);

  if (isAdminRoute) {
    return (
      <ErrorBoundary>
        <Admin />
      </ErrorBoundary>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-body">
      <Navbar onOpenAssistant={() => setAssistantOpen(true)} />
      <main className="flex-grow">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home onOpenAssistant={() => setAssistantOpen(true)} />} />
            <Route
              path="/f1"
              element={
                <Catalog
                  category="deportiva"
                  subset="f1"
                  onOpenAssistant={() => setAssistantOpen(true)}
                />
              }
            />
            <Route path="/crear" element={<CustomDesign />} />
            <Route path="/info" element={<Info />} />
            <Route path="/admin" element={<Admin />} />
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