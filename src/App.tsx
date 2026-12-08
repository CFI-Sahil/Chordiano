import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { SongListActionModal } from './components/SongListActionModal';
import { SongListsProvider } from './context/SongListsContext';
import { useKeepAwake } from './hooks/useKeepAwake';
import { HomePage } from './pages/HomePage';
import { ListPage } from './pages/ListPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SongPage } from './pages/SongPage';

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
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/song/:id" element={<SongPage />} />
            <Route path="/list/:id" element={<ListPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
        <SongListActionModal />
      </BrowserRouter>
    </SongListsProvider>
  );
}

export default App;
