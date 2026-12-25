import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from 'next-themes';
import { I18nProvider } from '@/lib/i18n';
import { AuthProvider } from '@/lib/auth';
import { SponsorProvider } from '@/lib/sponsor';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <I18nProvider>
      <AuthProvider>
        <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange>
          <SponsorProvider>
            <App />
          </SponsorProvider>
        </ThemeProvider>
      </AuthProvider>
    </I18nProvider>
  </React.StrictMode>
);
