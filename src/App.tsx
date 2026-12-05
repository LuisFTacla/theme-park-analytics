// src/App.tsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from '@/pages/Home';
import { Dashboard } from '@/pages/Dashboard';
import { WakeUpBanner } from '@/components/WakeUpBanner';
import { ThemeProvider } from '@/hooks/useTheme';
import { PrivacyBanner, useAnalyticsConsent } from '@/components/PrivacyBanner';

export default function App() {
  const { consent, updateConsent } = useAnalyticsConsent();

  return (
    <ThemeProvider>
      <BrowserRouter>
        <WakeUpBanner />
        <Routes>
          <Route path="/"             element={<Home />} />
          <Route path="/park/:parkId" element={<Dashboard />} />
          <Route path="*"             element={<Home />} />
        </Routes>
        <PrivacyBanner
          consent={consent}
          onAccept={() => updateConsent('granted')}
          onDecline={() => updateConsent('denied')}
        />
      </BrowserRouter>
    </ThemeProvider>
  );
}