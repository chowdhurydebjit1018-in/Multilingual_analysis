import { useState } from 'react';
import { PageType } from './types';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import DemoPage from './pages/DemoPage';
import LiveVoiceDemo2Page from './pages/LiveVoiceDemo2Page';
import UploadPage from './pages/UploadPage';
import WorkspacePage from './pages/WorkspacePage';
import AnalyticsPage from './pages/AnalyticsPage';
import AccessibilityPage from './pages/AccessibilityPage';
import APIPage from './pages/APIPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('landing');
  const [accessibilityMode, setAccessibilityMode] = useState(false);

  const handleNavigate = (page: PageType) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleAccessibility = () => {
    const next = !accessibilityMode;
    setAccessibilityMode(next);
    if (next) handleNavigate('accessibility');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={handleNavigate} />;
      case 'demo':
        return <DemoPage />;
      case 'liveVoice2':
        return <LiveVoiceDemo2Page />;
      case 'upload':
        return <UploadPage />;
      case 'workspace':
        return <WorkspacePage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'accessibility':
        return <AccessibilityPage />;
      case 'api':
        return <APIPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        accessibilityMode={accessibilityMode}
        onToggleAccessibility={toggleAccessibility}
      />
      <main>
        {renderPage()}
      </main>
    </div>
  );
}
