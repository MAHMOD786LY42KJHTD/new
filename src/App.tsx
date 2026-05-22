import { useState, useCallback, useEffect } from 'react';
import { AppData, PageName } from './types';
import { loadData, saveData } from './storage';
import Toast, { ToastMsg } from './components/Toast';
import OnboardingModal from './components/OnboardingModal';
import PinLock from './components/PinLock';
import HomePage from './pages/HomePage';
import ExpensesPage from './pages/ExpensesPage';
import AnalysisPage from './pages/AnalysisPage';
import SavingsPage from './pages/SavingsPage';
import SettingsPage from './pages/SettingsPage';
import { useNotifications } from './hooks/useNotifications';

const NAV_ITEMS: { id: PageName; icon: string; label: string }[] = [
  { id: 'home', icon: '🏠', label: 'الرئيسية' },
  { id: 'expenses', icon: '📋', label: 'المصاريف' },
  { id: 'analysis', icon: '📈', label: 'تحليل' },
  { id: 'savings', icon: '💰', label: 'مدخرات' },
  { id: 'settings', icon: '⚙️', label: 'الإعدادات' },
];

export default function App() {
  const [data, setDataRaw] = useState<AppData>(() => loadData());
  const [page, setPage] = useState<PageName>('home');
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [expModalOpen, setExpModalOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const setData = useCallback((d: AppData) => {
    setDataRaw(d);
    saveData(d);
  }, []);

  const showToast = useCallback((text: string, type: ToastMsg['type']) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, text, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Notifications hook
  useNotifications(data, showToast);

  // Auto-save
  useEffect(() => {
    saveData(data);
  }, [data]);

  // Check if PIN locked
  const isPinLocked = data.pinEnabled && data.pin && !unlocked;

  if (isPinLocked) {
    return (
      <>
        <PinLock correctPin={data.pin} onSuccess={() => setUnlocked(true)} />
        <Toast toasts={toasts} removeToast={removeToast} />
      </>
    );
  }

  // Onboarding for first-time users
  if (data.isFirstTime) {
    return (
      <>
        <OnboardingModal onDone={(partial) => setData({ ...data, ...partial })} />
        <Toast toasts={toasts} removeToast={removeToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-white" style={{ userSelect: 'none', WebkitUserSelect: 'none' }}>
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Pages */}
      <div className={page === 'home' ? '' : 'hidden'}>
        <HomePage data={data} setData={setData} showToast={showToast} onOpenExpense={() => setExpModalOpen(true)} />
      </div>
      <div className={page === 'expenses' ? '' : 'hidden'}>
        <ExpensesPage data={data} setData={setData} showToast={showToast} modalOpen={expModalOpen} setModalOpen={setExpModalOpen} />
      </div>
      <div className={page === 'analysis' ? '' : 'hidden'}>
        <AnalysisPage data={data} />
      </div>
      <div className={page === 'savings' ? '' : 'hidden'}>
        <SavingsPage data={data} setData={setData} showToast={showToast} />
      </div>
      <div className={page === 'settings' ? '' : 'hidden'}>
        <SettingsPage data={data} setData={setData} showToast={showToast} />
      </div>

      {/* Add Expense FAB - shown on home & expenses */}
      {(page === 'home' || page === 'expenses') && (
        <button
          onClick={() => setExpModalOpen(true)}
          className="fixed bottom-20 left-3 right-3 z-50 py-4 rounded-2xl font-black text-white text-base select-none"
          style={{ background: 'linear-gradient(90deg,#6d28d9,#7c3aed)', boxShadow: '0 4px 24px rgba(109,40,217,0.5)' }}
        >
          ➕ إضافة مصروف
        </button>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-[200] flex justify-around items-center py-2 pb-3"
        style={{ background: '#1a2035', borderTop: '1px solid rgba(109,40,217,0.2)' }}>
        {NAV_ITEMS.map(({ id, icon, label }) => (
          <button
            key={id}
            onClick={() => setPage(id)}
            className={`flex flex-col items-center gap-1 min-w-[56px] py-1 select-none outline-none focus:outline-none ${page === id ? 'text-[#a78bfa]' : 'text-[#666]'}`}
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <span className="text-2xl">{icon}</span>
            <span className="text-[10px] font-bold">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
