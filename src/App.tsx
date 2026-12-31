import { lazy, Suspense, type ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStoreProvider } from './store/AppStore';
import { Cursor, Toaster } from './components/ui/Primitives';

const Landing = lazy(() => import('./components/landing/Landing'));
const DashboardLayout = lazy(() => import('./components/dashboard/DashboardLayout'));
const Overview = lazy(() => import('./components/dashboard/Overview'));
const CrisisScanner = lazy(() => import('./components/dashboard/CrisisScanner'));
const DependencyMapper = lazy(() => import('./components/dashboard/DependencyMapper'));
const Strategies = lazy(() => import('./components/dashboard/Strategies'));
const Budget = lazy(() => import('./components/dashboard/Budget'));
const Substitution = lazy(() => import('./components/dashboard/Substitution'));
const StressTester = lazy(() => import('./components/dashboard/StressTester'));
const Reports = lazy(() => import('./components/dashboard/Reports'));
const Settings = lazy(() => import('./components/dashboard/Settings'));
const Compare = lazy(() => import('./components/dashboard/Compare'));
const Catalogue = lazy(() => import('./components/dashboard/Catalogue'));

function FullLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-obsidian" aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.4em] text-champagne">ALTURA</span>
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-champagne/25 border-t-champagne" />
      </div>
    </div>
  );
}

function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="grid h-[50vh] place-items-center" aria-label="Loading module">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-copper/25 border-t-copper" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <HashRouter>
        <Cursor />
        <Routes>
          <Route
            path="/"
            element={
              <Suspense fallback={<FullLoader />}>
                <Landing />
              </Suspense>
            }
          />
          <Route
            path="/app"
            element={
              <Suspense fallback={<FullLoader />}>
                <DashboardLayout />
              </Suspense>
            }
          >
            <Route index element={<Page><Overview /></Page>} />
            <Route path="scanner" element={<Page><CrisisScanner /></Page>} />
            <Route path="dependencies" element={<Page><DependencyMapper /></Page>} />
            <Route path="strategies" element={<Page><Strategies /></Page>} />
            <Route path="budget" element={<Page><Budget /></Page>} />
            <Route path="substitution" element={<Page><Substitution /></Page>} />
            <Route path="stress" element={<Page><StressTester /></Page>} />
            <Route path="compare" element={<Page><Compare /></Page>} />
            <Route path="catalogue" element={<Page><Catalogue /></Page>} />
            <Route path="reports" element={<Page><Reports /></Page>} />
            <Route path="settings" element={<Page><Settings /></Page>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </HashRouter>
    </AppStoreProvider>
  );
}
