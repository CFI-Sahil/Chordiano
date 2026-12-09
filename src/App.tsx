import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { SongListActionModal } from './components/SongListActionModal';
import { SongListsProvider } from './context/SongListsContext';
import { useKeepAwake } from './hooks/useKeepAwake';
import { HomePage } from './pages/HomePage';

const ListPage = lazy(() => import('./pages/ListPage').then((m) => ({ default: m.ListPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const SongPage = lazy(() => import('./pages/SongPage').then((m) => ({ default: m.SongPage })));

function BackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const listenerPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (location.pathname !== '/') {
        if (canGoBack) {
          navigate(-1);
        } else {
          navigate('/', { replace: true });
        }
      } else {
        void CapApp.exitApp();
      }
    });

    return () => {
      void listenerPromise.then((listener) => listener.remove());
    };
  }, [location.pathname, navigate]);

  return null;
}

export function App() {
  useKeepAwake();
  return (
    <SongListsProvider>
      <BrowserRouter>
        <BackButtonHandler />
        <div className="min-h-screen bg-surface text-on-surface">
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/song/:id" element={<SongPage />} />
              <Route path="/list/:id" element={<ListPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div>
        <SongListActionModal />
      </BrowserRouter>
    </SongListsProvider>
  );
}

export default App;
