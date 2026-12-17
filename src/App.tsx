// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Home } from '@/pages/Home';
import { ParksPage } from '@/pages/ParksPage';
import { AboutPage } from '@/pages/AboutPage';
import { Dashboard } from '@/pages/Dashboard';
import { WakeUpBanner } from '@/components/WakeUpBanner';
import { ThemeProvider } from '@/hooks/useTheme';
import { PrivacyBanner, useAnalyticsConsent } from '@/components/PrivacyBanner';
import { Footer } from './components/Footer';

export default function App() {
  const { consent, updateConsent } = useAnalyticsConsent();

  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-brand-bg text-brand-text flex flex-col">
          <WakeUpBanner />
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/"             element={<Home />} />
              <Route path="/parques"      element={<ParksPage />} />
              <Route path="/sobre"        element={<AboutPage />} />
              <Route path="/park/:parkId" element={<Dashboard />} />
              <Route path="*"             element={<Home />} />
            </Routes>
          </div>
          <PrivacyBanner
            consent={consent}
            onAccept={() => updateConsent('granted')}
            onDecline={() => updateConsent('denied')}
          />
          <Footer />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}