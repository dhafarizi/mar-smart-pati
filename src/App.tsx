import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './pages/LoginPage';
import { AppShell } from './components/AppShell';
import { MapPage } from './pages/MapPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PriorityTablePage } from './pages/PriorityTablePage';
import { MethodologyPage } from './pages/MethodologyPage';
import { PageSkeleton } from './components/PageSkeleton';
import { ToastContainer } from './components/ToastContainer';
import { ComparisonModal } from './components/ComparisonModal';
import { PrintSiteModal } from './components/PrintSiteModal';

const AppContent: React.FC = () => {
  const { user, activePage, isPageLoading, printSiteId } = useApp();

  if (!user) {
    return (
      <>
        <LoginPage />
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    if (isPageLoading) return <PageSkeleton />;
    switch (activePage) {
      case 'map':
        return <MapPage />;
      case 'simulator':
        return <SimulatorPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'table':
        return <PriorityTablePage />;
      case 'methodology':
        return <MethodologyPage />;
    }
  };

  return (
    <>
      <div className={printSiteId ? 'no-print' : undefined}>
        <AppShell>{renderPage()}</AppShell>
      </div>
      <ComparisonModal />
      <PrintSiteModal />
      <ToastContainer />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
