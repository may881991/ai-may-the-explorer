import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { LocaleProvider } from './lib/i18n.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { ResourcesLibraryPage } from './pages/ResourcesLibraryPage.tsx';
import { ResourceDetailPage } from './pages/ResourceDetailPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <LocaleProvider>
      <BrowserRouter>
        <ScrollManager />
        <div className="min-h-screen flex flex-col bg-[#F5F0E8] text-[#18264A]">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/resources" replace />} />
              <Route path="/resources" element={<ResourcesLibraryPage />} />
              <Route path="/resources/:slug" element={<ResourceDetailPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/resources" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </LocaleProvider>
  );
}
