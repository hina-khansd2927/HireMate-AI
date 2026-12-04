import { useEffect, useState } from 'react';
import {
  Briefcase,
  FileBarChart2,
  FileUp,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Users,
  X,
} from 'lucide-react';
import { fetchAppState } from './api/client';
import { Avatar } from './components/Avatar';
import { CandidatesView } from './components/CandidatesView';
import { DashboardView } from './components/DashboardView';
import { InterviewsView } from './components/InterviewsView';
import { JobsView } from './components/JobsView';
import { ReportsView } from './components/ReportsView';
import { ScreeningView } from './components/ScreeningView';
import type { AppStateResponse } from './types';

type NavTab =
  | 'dashboard'
  | 'screening'
  | 'candidates'
  | 'interviews'
  | 'jobs'
  | 'reports';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'screening', label: 'CV Screening', icon: FileUp },
  { id: 'candidates', label: 'Candidates', icon: Users },
  { id: 'interviews', label: 'AI Interviews', icon: MessageSquare },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [focusedCandidateId, setFocusedCandidateId] = useState<
    string | undefined
  >(undefined);
  const [showCreateJobForm, setShowCreateJobForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [appState, setAppState] = useState<AppStateResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAppState()
      .then((data) => {
        if (!active) return;
        setAppState(data);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'Failed to load workspace data.'
        );
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function navigateTo(tab: NavTab, candidateId?: string) {
    setActiveTab(tab);
    if (candidateId) {
      setFocusedCandidateId(candidateId);
    }
    setMobileMenuOpen(false);
  }

  const activeLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar (248px) */}
      <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0">
            HireMate AI
          </span>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex-1 px-3 py-5 space-y-1 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <Avatar
              name="Elena Rostova"
              src="/src/assets/images/avatar_hr_lead_1796377718760.jpg"
              size="md"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">
                Elena Rostova
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                VP Talent Acquisition
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
                HireMate AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 lg:h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-500 font-medium whitespace-nowrap">
                HireMate AI
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {activeTab === 'jobs' ? (
              <button
                type="button"
                onClick={() => setShowCreateJobForm(true)}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                New Job Post
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('screening')}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Screen New CVs
              </button>
            )}
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1360px] w-full mx-auto">
          {isLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-8 w-64 bg-slate-200 rounded-lg" />
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[0, 1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-24 bg-white border border-slate-200 rounded-xl"
                  />
                ))}
              </div>
              <div className="h-80 bg-white border border-slate-200 rounded-xl" />
            </div>
          ) : loadError || !appState ? (
            <div className="bg-white border border-red-200 rounded-xl p-6 text-sm text-red-700">
              {loadError ?? 'Unable to load recruitment data.'}
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  jobs={appState.jobs}
                  candidates={appState.candidates}
                  metrics={appState.metrics}
                  onNavigate={(tab, candId) => navigateTo(tab, candId)}
                />
              )}

              {activeTab === 'screening' && (
                <ScreeningView
                  jobs={appState.jobs}
                  onStateUpdate={setAppState}
                  onOpenCandidate={(tab, candId) => navigateTo(tab, candId)}
                />
              )}

              {activeTab === 'candidates' && (
                <CandidatesView
                  jobs={appState.jobs}
                  candidates={appState.candidates}
                  initialSelectedId={focusedCandidateId}
                  onStateUpdate={setAppState}
                  onNavigate={(tab, candId) => navigateTo(tab, candId)}
                />
              )}

              {activeTab === 'interviews' && (
                <InterviewsView
                  jobs={appState.jobs}
                  candidates={appState.candidates}
                  initialSelectedId={focusedCandidateId}
                  onStateUpdate={setAppState}
                  onOpenReport={(candId) => navigateTo('reports', candId)}
                />
              )}

              {activeTab === 'jobs' && (
                <JobsView
                  jobs={appState.jobs}
                  candidates={appState.candidates}
                  showCreateModal={showCreateJobForm}
                  onToggleCreateModal={setShowCreateJobForm}
                  onStateUpdate={setAppState}
                  onScreenForJob={() => navigateTo('screening')}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  jobs={appState.jobs}
                  candidates={appState.candidates}
                  initialSelectedId={focusedCandidateId}
                  onStateUpdate={setAppState}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
