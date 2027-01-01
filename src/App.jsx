import { Component, lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import Button from './components/ui/Button';
import { Toasts } from './components/ui/Overlay';
import { ease, useCalm, useGlassLight } from './lib/motion';
import { AreaProvider } from './lib/area';
import { StoreProvider } from './lib/store';
import HomePage from './pages/HomePage';

const AnalysisPage = lazy(() => import('./pages/AnalysisPage'));
const ReadingPage = lazy(() => import('./pages/ReadingPage'));
const RoutinePage = lazy(() => import('./pages/RoutinePage'));
const FormulasPage = lazy(() => import('./pages/FormulasPage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AssessmentPage = lazy(() => import('./pages/AssessmentPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'));
const LabelPage = lazy(() => import('./pages/LabelPage'));
const AppointmentPage = lazy(() => import('./pages/AppointmentPage'));
const PlacePage = lazy(() => import('./pages/PlacePage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const titles = {
  '/': 'Luxora: care that knows you',
  '/assessment': 'Build your beauty profile | Luxora',
  '/dashboard': 'Your dashboard | Luxora',
  '/discover': 'Discover near you | Luxora',
  '/check': 'Check a label | Luxora',
  '/appointment': 'Appointment sheet | Luxora',
  '/privacy': 'Privacy and terms | Luxora',
  '/analysis': 'Analyse a photo | Luxora',
  '/routine': 'Your routine | Luxora',
  '/formulas': 'Formulas and ingredients | Luxora',
  '/journal': 'Your journal | Luxora',
  '/profile': 'Profile and settings | Luxora',
  '/contact': 'Contact | Luxora',
};

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(prev) { if (prev.path !== this.props.path && this.state.failed) this.setState({ failed: false }); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="mx-auto flex min-h-[80svh] max-w-page flex-col items-start justify-center px-5 pt-32 sm:px-8">
        <h1 className="text-title">This page did not load</h1>
        <p className="mt-5 max-w-md text-espresso-soft">Your journal is safe in this browser. Reload to try again; if you are offline, reconnect first.</p>
        <Button className="mt-8" onClick={() => window.location.reload()}>Reload the page</Button>
      </section>
    );
  }
}

const Loading = () => (
  <div className="mx-auto max-w-page px-5 pt-40 sm:px-8" role="status">
    <span className="sr-only">Loading</span>
    <div className="shimmer h-20 w-2/3 max-w-lg rounded-3xl" />
    <div className="shimmer mt-8 h-[55svh] rounded-[2.5rem]" />
  </div>
);

function scrollToHash(hash) {
  const el = hash && document.getElementById(hash.slice(1));
  if (el) el.scrollIntoView({ behavior: 'smooth' });
  return Boolean(el);
}

function Shell() {
  const location = useLocation();
  const { pathname, hash } = location;
  const calm = useCalm();
  useGlassLight();

  useEffect(() => { document.title = titles[pathname] ?? (pathname.startsWith('/reading/') ? 'Your reading | Luxora' : 'Luxora'); }, [pathname]);
  useEffect(() => {
    if (!hash) return undefined;
    // The target may still be mounting behind the page transition.
    let tries = 0;
    const timer = setInterval(() => { tries += 1; if (scrollToHash(hash) || tries > 20) clearInterval(timer); }, 120);
    return () => clearInterval(timer);
  }, [pathname, hash, location.key]);

  const fade = calm ? {} : {
    initial: { opacity: 0, filter: 'blur(12px)' },
    animate: { opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
    exit: { opacity: 0, filter: 'blur(12px)' },
  };

  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'never'}>
      <a href="#main" className="sr-only z-[70] rounded-full bg-espresso px-5 py-3 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <div className="ambient" aria-hidden><i /><i /><i /></div>
      <Navbar />
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => { if (!hash) window.scrollTo(0, 0); }}>
        <motion.div key={pathname} {...fade} transition={{ duration: 0.32, ease }}>
          <main id="main" tabIndex={-1} className="min-h-[90svh] outline-none">
            <ErrorBoundary path={pathname}>
              <Suspense fallback={<Loading />}>
                <Routes location={location}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/analysis" element={<AnalysisPage />} />
                  <Route path="/reading/:id" element={<ReadingPage />} />
                  <Route path="/routine" element={<RoutinePage />} />
                  <Route path="/formulas" element={<FormulasPage />} />
                  <Route path="/journal" element={<JournalPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/assessment" element={<AssessmentPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/discover" element={<DiscoverPage />} />
                  <Route path="/place/:provider/:id" element={<PlacePage />} />
                  <Route path="/check" element={<LabelPage />} />
                  <Route path="/appointment" element={<AppointmentPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
          <Footer />
        </motion.div>
      </AnimatePresence>
      <Toasts />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AreaProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </AreaProvider>
    </StoreProvider>
  );
}
