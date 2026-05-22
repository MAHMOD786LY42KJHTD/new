import { useState } from 'react';
import { AppData } from '../types';
import { MONTHS } from '../constants';



interface Props {
  data: AppData;
  setData: (d: AppData) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  onOpenExpense: () => void;
}

const wKeys = ['wahda', 'naqdw', 'emergency', 'shamal'] as const;
const wColors: Record<string, string> = {
  wahda: '#60a5fa', naqdw: '#fbbf24', emergency: '#a78bfa', shamal: '#4ade80'
};
const wBar: Record<string, string> = {
  wahda: 'bg-blue-400', naqdw: 'bg-yellow-400', emergency: 'bg-purple-400', shamal: 'bg-green-400'
};

export default function HomePage({ data, setData, showToast, onOpenExpense }: Props) {
  const [showSalaryModal, setShowSalaryModal] = useState(false);
  const [showBonusModal, setShowBonusModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showCloseMonth, setShowCloseMonth] = useState(false);


  // Salary form
  const [salTotal, setSalTotal] = useState('');
  const [salDist, setSalDist] = useState({ wahda: '', shamal: '', naqdw: '', emergency: '' });
  const [budgetLimit, setBudgetLimit] = useState('');
  const [budgetWarned, setBudgetWarned] = useState(false);

  // Bonus form
  const [bonTotal, setBonTotal] = useState('');
  const [bonDist, setBonDist] = useState({ wahda: '', shamal: '', naqdw: '', emergency: '' });

  // Transfer form
  const [trFrom, setTrFrom] = useState<typeof wKeys[number]>('wahda');
  const [trTo, setTrTo] = useState<typeof wKeys[number]>('naqdw');
  const [trAmount, setTrAmount] = useState('');
  const [trNote, setTrNote] = useState('');

  // Close month data
  const [pendingClose, setPendingClose] = useState<any>(null);

  const sym = data.currencySymbol;
  const gw = (k: string) => data.walletNames[k as keyof typeof data.walletNames];

  const now = new Date();
  const dateStr = now.toLocaleDateString('ar-LY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const monthStr = MONTHS[now.getMonth()] + ' ' + now.getFullYear();

  const getMonthExp = () => {
    const n = new Date();
    return data.expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
    });
  };

  const todayExp = data.expenses.filter(e => new Date(e.date).toDateString() === now.toDateString());
  const monthExp = getMonthExp();
  const todayTotal = todayExp.reduce((s, e) => s + e.amount, 0);
  const monthTotal = monthExp.reduce((s, e) => s + e.amount, 0);

  const salSum = Object.values(salDist).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const salRem = (parseFloat(salTotal) || 0) - salSum;

  const bonSum = Object.values(bonDist).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const bonRem = (parseFloat(bonTotal) || 0) - bonSum;

  // Check new month
  const checkNewMonth = (newSal: number, dist: Record<string, number>, bLimit: number): boolean => {
    if (data.salary > 0 && data.expenses.length > 0) {
      const mE = getMonthExp();
      const totE = mE.reduce((s, e) => s + e.amount, 0);
      const pm = MONTHS[now.getMonth() === 0 ? 11 : now.getMonth() - 1];
      const py = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      const catBreak: Record<string, number> = {};
      const walBreak: Record<string, number> = {};
      mE.forEach(e => {
        catBreak[e.cat] = (catBreak[e.cat] || 0) + e.amount;
        walBreak[e.wallet] = (walBreak[e.wallet] || 0) + e.amount;
      });
      setPendingClose({
        newSal, dist, bLimit,
        monthName: pm + ' ' + py,
        salary: data.salary,
        totalExpenses: totE,
        remaining: data.salary - totE,
        expCount: mE.length,
        categoryBreakdown: catBreak,
        walletBreakdown: walBreak,
      });
      setShowSalaryModal(false);
      setShowCloseMonth(true);
      return true;
    }
    return false;
  };

  const confirmCloseMonth = () => {
    if (!pendingClose) return;
    const p = pendingClose;
    const newHistory = {
      monthName: p.monthName, salary: p.salary,
      totalExpenses: p.totalExpenses, remaining: p.remaining,
      expCount: p.expCount, date: new Date().toISOString(),
      categoryBreakdown: p.categoryBreakdown,
      walletBreakdown: p.walletBreakdown,
      budgetLimit: data.budgetLimit,
    };
    const newW = { ...data.wallets };
    Object.keys(p.dist).forEach(k => { newW[k as keyof typeof newW] += p.dist[k] || 0; });
    const newLim = { ...data.limits };
    Object.keys(p.dist).forEach(k => { newLim[k as keyof typeof newLim] = Math.max(newLim[k as keyof typeof newLim], p.dist[k] || 0); });
    setData({
      ...data,
      expenses: [], salary: p.newSal, bonus: 0,
      budgetLimit: p.bLimit,
      wallets: newW, limits: newLim,
      monthHistory: [...(data.monthHistory || []), newHistory],
    });
    setPendingClose(null);
    setShowCloseMonth(false);
    showToast('تم إقفال الشهر وبدء شهر جديد 🎉', 'success');
  };

  const saveSalary = () => {
    const t = parseFloat(salTotal) || 0;
    const w = parseFloat(salDist.wahda) || 0;
    const s = parseFloat(salDist.shamal) || 0;
    const n = parseFloat(salDist.naqdw) || 0;
    const em = parseFloat(salDist.emergency) || 0;
    const sum = w + s + n + em;
    const bLimit = parseFloat(budgetLimit) || 0;

    if (t <= 0) { showToast('أدخل إجمالي الراتب', 'error'); return; }
    if (sum > t) { showToast('مجموع التوزيع أكبر من الراتب!', 'error'); return; }
    if (sum < t) { showToast('يجب توزيع الراتب كاملاً - متبقي ' + (t - sum) + ' ' + sym, 'warning'); return; }

    const dist = { wahda: w, shamal: s, naqdw: n, emergency: em };

    if (bLimit > 0 && !budgetWarned) {
      setBudgetWarned(true);
      showToast('تم تحديد ميزانية ' + bLimit + ' ' + sym + ' لهذا الشهر. لا يمكن تعديلها لاحقاً إلا بالموافقة.', 'info');
    }

    if (checkNewMonth(t, dist, bLimit)) return;

    const newW = { ...data.wallets, wahda: data.wallets.wahda + w, shamal: data.wallets.shamal + s, naqdw: data.wallets.naqdw + n, emergency: data.wallets.emergency + em };
    const newLim = { wahda: Math.max(data.limits.wahda, w), shamal: Math.max(data.limits.shamal, s), naqdw: Math.max(data.limits.naqdw, n), emergency: Math.max(data.limits.emergency, em) };
    setData({ ...data, salary: data.salary + t, wallets: newW, limits: newLim, budgetLimit: bLimit });
    setShowSalaryModal(false);
    setSalTotal(''); setSalDist({ wahda: '', shamal: '', naqdw: '', emergency: '' }); setBudgetLimit(''); setBudgetWarned(false);
    showToast('تم توزيع الراتب بنجاح 🎉', 'success');
  };

  const saveBonus = () => {
    const t = parseFloat(bonTotal) || 0;
    const w = parseFloat(bonDist.wahda) || 0;
    const s = parseFloat(bonDist.shamal) || 0;
    const n = parseFloat(bonDist.naqdw) || 0;
    const em = parseFloat(bonDist.emergency) || 0;
    const sum = w + s + n + em;
    if (t <= 0) { showToast('أدخل إجمالي المكافأة', 'error'); return; }
    if (sum > t) { showToast('مجموع التوزيع أكبر من المكافأة!', 'error'); return; }
    if (sum < t) { showToast('وزّع المكافأة كاملاً - متبقي ' + (t - sum) + ' ' + sym, 'warning'); return; }
    const newW = { ...data.wallets, wahda: data.wallets.wahda + w, shamal: data.wallets.shamal + s, naqdw: data.wallets.naqdw + n, emergency: data.wallets.emergency + em };
    setData({ ...data, bonus: data.bonus + t, wallets: newW });
    setShowBonusModal(false);
    setBonTotal(''); setBonDist({ wahda: '', shamal: '', naqdw: '', emergency: '' });
    showToast('تم توزيع المكافأة بنجاح 🎉', 'success');
  };

  const doTransfer = () => {
    const amt = parseFloat(trAmount) || 0;
    if (amt <= 0) { showToast('أدخل مبلغاً صحيحاً', 'error'); return; }
    if (trFrom === trTo) { showToast('المحفظتان متطابقتان!', 'error'); return; }
    if (data.wallets[trFrom] < amt) { showToast('الرصيد غير كافٍ في ' + gw(trFrom).name, 'error'); return; }
    const newW = { ...data.wallets };
    newW[trFrom] -= amt;
    newW[trTo] += amt;
    const newTransfers = [...(data.transfers || []), {
      id: Date.now().toString(),
      from: trFrom, to: trTo, amount: amt,
      note: trNote, date: new Date().toISOString()
    }];
    setData({ ...data, wallets: newW, transfers: newTransfers });
    setShowTransferModal(false);
    setTrAmount(''); setTrNote('');
    showToast(`تم تحويل ${amt} ${sym} من ${gw(trFrom).name} إلى ${gw(trTo).name} ✅`, 'success');
  };

  return (
    <div className="pb-36">
      {/* ===== HEADER ===== */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(180deg,#0a0d14 0%,#0f1520 100%)' }}>
        {/* Glow top line */}
        <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(90deg,transparent,#6d28d9,#a78bfa,#6d28d9,transparent)' }} />

        {/* Dev credit */}
        <div className="flex justify-center pt-2 pb-1 border-b border-purple-900/20">
          <span className="text-[10px] text-[#4b5563] tracking-widest font-mono uppercase">
            Developed with Precision by <span className="text-purple-700 font-black">Mahmoud</span>
          </span>
        </div>

        {/* Main header */}
        <div className="flex justify-between items-center px-4 pt-4 pb-3">
          {/* Left: Transfer button */}
          <button
            onClick={() => setShowTransferModal(true)}
            className="w-11 h-11 rounded-full flex items-center justify-center select-none"
            style={{ background: 'linear-gradient(135deg,#1e3a5f,#1e2a40)', border: '1px solid rgba(96,165,250,0.3)' }}
          >
            <span className="text-xl">↔️</span>
          </button>

          {/* Center branding */}
          <div className="flex-1 flex flex-col items-center gap-1">
            <div className="text-[11px] tracking-[6px] font-mono font-black" style={{ color: '#6d28d9', letterSpacing: '0.35em' }}>✦ MY BUDGET ✦</div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-3xl" style={{ filter: 'drop-shadow(0 0 10px rgba(167,139,250,0.6))' }}>💼</span>
              <div>
                <div className="text-3xl font-black leading-none" style={{ background: 'linear-gradient(135deg,#c4b5fd,#7c3aed,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  ميزانيتي
                </div>
              </div>
            </div>
          </div>

          {/* Right: Add expense */}
          <button
            onClick={onOpenExpense}
            className="w-11 h-11 rounded-full flex items-center justify-center select-none text-xl font-black text-white"
            style={{ background: 'linear-gradient(135deg,#6d28d9,#7c3aed)', boxShadow: '0 4px 15px rgba(109,40,217,0.5)' }}
          >
            +
          </button>
        </div>

        {/* Date & Month row */}
        <div className="mx-3 mb-3 rounded-2xl flex justify-between items-center px-4 py-3" style={{ background: 'linear-gradient(135deg,#131d2e,#1a2540)', border: '1px solid rgba(109,40,217,0.2)' }}>
          <div className="flex items-center gap-2">
            <span>🗓️</span>
            <span className="text-xs text-[#9ca3af]">
              اليوم: <span className="text-[#c4b5fd] font-bold">{dateStr}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl px-3 py-1.5" style={{ background: 'rgba(109,40,217,0.15)', border: '1px solid rgba(109,40,217,0.3)' }}>
            <span>📅</span>
            <span className="text-xs font-bold text-[#a78bfa]">{monthStr}</span>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 mx-3 mb-4 gap-2">
          {[
            { label: 'عمليات اليوم', val: todayExp.length, color: '#a78bfa' },
            { label: 'مصاريف اليوم', val: todayTotal.toFixed(0) + ' ' + sym, color: '#f87171' },
            { label: 'مصاريف الشهر', val: monthTotal.toFixed(0) + ' ' + sym, color: '#fbbf24' },
          ].map((s, i) => (
            <div key={i} className="rounded-xl py-2 px-2 text-center" style={{ background: 'rgba(30,42,60,0.8)', border: '1px solid rgba(109,40,217,0.15)' }}>
              <div className="text-base font-black" style={{ color: s.color }}>{s.val}</div>
              <div className="text-[10px] text-[#666] mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="h-px mx-3" style={{ background: 'linear-gradient(90deg,transparent,rgba(109,40,217,0.4),transparent)' }} />
      </div>

      {/* ===== SALARY CARD ===== */}
      <div className="mx-3 mt-3 rounded-2xl p-4 cursor-pointer" style={{ background: 'linear-gradient(135deg,#1a2540,#1e3a5f)' }} onClick={() => setShowSalaryModal(true)}>
        <div className="text-xs text-[#aaa] mb-1">الراتب الشهري</div>
        <div className="text-4xl font-black text-blue-400">{data.salary.toLocaleString()} <span className="text-xl">{sym}</span></div>
        {data.budgetLimit > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-[#666]">الميزانية المحددة:</span>
            <span className="text-xs font-bold text-yellow-400">{data.budgetLimit.toLocaleString()} {sym}</span>
            <span className="text-xs" style={{ color: monthTotal > data.budgetLimit ? '#f87171' : '#4ade80' }}>
              {monthTotal > data.budgetLimit ? '⚠️ تجاوزت' : '✅ ضمن الحد'}
            </span>
          </div>
        )}
        <div className="text-[#aaa] text-xs mt-1">اضغط للإضافة أو التوزيع</div>
      </div>

      {/* ===== BONUS CARD ===== */}
      <div className="mx-3 mt-3 rounded-2xl p-4" style={{ background: 'linear-gradient(135deg,#2a1a1a,#3d1515)' }}>
        <div className="text-xs text-red-400 mb-1">🎁 المكافأة الإضافية</div>
        <div className="text-4xl font-black text-red-400">{data.bonus.toLocaleString()} <span className="text-xl">{sym}</span></div>
        <button
          onClick={() => setShowBonusModal(true)}
          className="w-full mt-3 py-3 rounded-xl font-bold text-red-300 text-sm select-none"
          style={{ background: '#7f1d1d' }}
        >
          🎉 وصلت مكافأة — وزّعها الآن
        </button>
      </div>

      {/* ===== DISTRIBUTION GRID ===== */}
      <div className="mx-3 mt-3 rounded-2xl p-4" style={{ background: '#1a2035' }}>
        <div className="text-xs text-[#aaa] mb-3">📊 توزيع الراتب</div>
        <div className="grid grid-cols-2 gap-2">
          {wKeys.map(k => {
            const wn = gw(k);
            return (
              <div key={k} className="rounded-xl p-3 text-center" style={{ background: '#243050' }}>
                <div className="text-2xl mb-1">{wn.icon}</div>
                <div className="text-xs text-[#aaa]">{wn.name}</div>
                <div className="text-lg font-black mt-1" style={{ color: wColors[k] }}>{data.wallets[k].toLocaleString()}</div>
                <div className="text-[10px] text-[#666]">{sym}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== WALLETS BALANCE ===== */}
      <div className="mx-3 mt-3 rounded-2xl p-4" style={{ background: '#1a2035' }}>
        <div className="text-xs text-[#aaa] mb-3">👜 رصيد المحافظ</div>
        {wKeys.map(k => {
          const wn = gw(k);
          const bal = data.wallets[k];
          const lim = data.limits[k] || 1;
          const pct = Math.min(100, (bal / lim) * 100);
          return (
            <div key={k} className="mb-4 last:mb-0">
              <div className="flex justify-between items-start mb-1">
                <div>
                  <span style={{ color: wColors[k] }} className="text-2xl font-black">{bal.toLocaleString()}</span>
                  <span className="text-xs text-[#666] mr-1">{sym}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-white">{wn.icon} {wn.name}</div>
                  <div className="text-[10px] text-[#666]">{wn.desc}</div>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-[#243050] overflow-hidden">
                <div className={`h-full rounded-full ${wBar[k]}`} style={{ width: pct + '%', transition: 'width 0.4s' }} />
              </div>
              <div className="text-[10px] text-[#666] mt-0.5 text-left">من {lim.toLocaleString()} {sym}</div>
            </div>
          );
        })}
      </div>

      {/* ===== TRANSFER BUTTON ===== */}
      <div className="mx-3 mt-3">
        <button
          onClick={() => setShowTransferModal(true)}
          className="w-full py-4 rounded-2xl font-bold text-white text-base select-none"
          style={{ background: 'linear-gradient(90deg,#1e3a5f,#1e2a40)', border: '1px solid rgba(96,165,250,0.3)' }}
        >
          ↔️ تحويل بين المحافظ
        </button>
      </div>

      {/* ===== SALARY MODAL ===== */}
      {showSalaryModal && (
        <div className="fixed inset-0 bg-black/70 z-[300] flex items-end" onClick={e => e.target === e.currentTarget && setShowSalaryModal(false)}>
          <div className="bg-[#1a2035] rounded-t-3xl p-5 w-full max-h-[95vh] overflow-y-auto">
            <div className="w-10 h-1 bg-[#444] rounded-full mx-auto mb-4" />
            <div className="text-xl font-black text-center mb-4">💰 إدراج الراتب وتوزيعه</div>

            <label className="text-[#aaa] text-xs block mb-1">إجمالي الراتب</label>
            <input value={salTotal} onChange={e => setSalTotal(e.target.value)} type="number" placeholder="0" className="w-full bg-[#243050] border border-[#334] rounded-xl p-3 text-white text-lg text-center outline-none focus:border-purple-500 mb-3" />

            <label className="text-[#aaa] text-xs block mb-1">🎯 الميزانية المقدرة لهذا الشهر (اختياري)</label>
            <input value={budgetLimit} onChange={e => setBudgetLimit(e.target.value)} type="number" placeholder="0 (اتركه فارغاً إذا لم تريد تحديده)" className="w-full bg-[#243050] border border-[#334] rounded-xl p-3 text-white text-sm text-center outline-none focus:border-purple-500 mb-1" />
            <p className="text-[10px] text-yellow-500 mb-3">⚠️ بعد التحديد لا يمكن تعديل الميزانية المخصصة إلا بالموافقة</p>

            <div className="text-[#aaa] text-xs mb-2">توزيع على المحافظ</div>
            {wKeys.map(k => (
              <div key={k} className="flex items-center gap-2 mb-2">
                <span className="text-lg">{gw(k).icon}</span>
                <span className="text-xs text-[#aaa] w-28 text-right">{gw(k).name}</span>
                <input value={salDist[k]} onChange={e => setSalDist(p => ({ ...p, [k]: e.target.value }))} type="number" placeholder="0" className="flex-1 bg-[#243050] border border-[#334] rounded-xl p-2.5 text-white text-center outline-none focus:border-purple-500" />
              </div>
            ))}

            {/* Preview */}
            {parseFloat(salTotal) > 0 && (
              <div className="bg-[#243050] rounded-xl p-3 mt-2 mb-3">
                <div className="flex justify-between text-xs mb-1"><span className="text-[#aaa]">إجمالي الراتب</span><span className="text-blue-400 font-bold">{salTotal} {sym}</span></div>
                <div className="flex justify-between text-xs mb-1"><span className="text-[#aaa]">مجموع التوزيع</span><span className="text-white font-bold">{salSum} {sym}</span></div>
                <div className="flex justify-between text-xs"><span className="text-[#aaa]">المتبقي</span>
                  <span className={`font-bold ${salRem === 0 ? 'text-green-400' : salRem > 0 ? 'text-yellow-400' : 'text-red-400'}`}>{salRem} {sym}</span>
                </div>
              </div>
            )}

            <button onClick={saveSalary} className="w-full py-4 rounded-2xl font-black text-white text-base mb-2 select-none" style={{ background: 'linear-gradient(90deg,#6d28d9,#7c3aed)' }}>
              ✅ توزيع الراتب
            </button>
            <button onClick={() => setShowSalaryModal(false)} className="w-full py-3 text-[#aaa] text-sm select-none">إلغاء</button>
          </div>
        </div>
      )}

      {/* ===== BONUS MODAL ===== */}
      {showBonusModal && (
        <div className="fixed inset-0 bg-black/70 z-[300] flex items-end" onClick={e => e.target === e.currentTarget && setShowBonusModal(false)}>
          <div className="bg-[#1a2035] rounded-t-3xl p-5 w-full max-h-[90vh] overflow-y-auto">
            <div className="w-10 h-1 bg-[#444] rounded-full mx-auto mb-4" />
            <div className="text-xl font-black text-center mb-4">🎁 إدراج المكافأة</div>
            <label className="text-[#aaa] text-xs block mb-1">إجمالي المكافأة</label>
            <input value={bonTotal} onChange={e => setBonTotal(e.target.value)} type="number" placeholder="0" className="w-full bg-[#243050] border border-[#334] rounded-xl p-3 text-white text-lg text-center outline-none focus:border-purple-500 mb-3" />
            <div className="text-[#aaa] text-xs mb-2">توزيع على المحافظ</div>
            {wKeys.map(k => (
              <div key={k} className="flex items-center gap-2 mb-2">
                <span className="text-lg">{gw(k).icon}</span>
                <span className="text-xs text-[#aaa] w-28 text-right">{gw(k).name}</span>
                <input value={bonDist[k]} onChange={e => setBonDist(p => ({ ...p, [k]: e.target.value }))} type="number" placeholder="0" className="flex-1 bg-[#243050] border border-[#334] rounded-xl p-2.5 text-white text-center outline-none focus:border-purple-500" />
              </div>
            ))}
            {parseFloat(bonTotal) > 0 && (
              <div className="flex justify-between text-xs bg-[#243050] rounded-xl p-3 mt-2 mb-3">
                <span className="text-[#aaa]">المتبقي</span>
                <span className={`font-bold ${bonRem === 0 ? 'text-green-400' : bonRem > 0 ? 'text-yellow-400' : 'text-red-400'}`}>{bonRem} {sym}</span>
              </div>
            )}
            <button onClick={saveBonus} className="w-full py-4 rounded-2xl font-black text-white text-base mb-2 select-none" style={{ background: 'linear-gradient(90deg,#7f1d1d,#991b1b)' }}>🎉 توزيع المكافأة</button>
            <button onClick={() => setShowBonusModal(false)} className="w-full py-3 text-[#aaa] text-sm select-none">إلغاء</button>
          </div>
        </div>
      )}

      {/* ===== TRANSFER MODAL ===== */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/70 z-[300] flex items-end" onClick={e => e.target === e.currentTarget && setShowTransferModal(false)}>
          <div className="bg-[#1a2035] rounded-t-3xl p-5 w-full max-h-[90vh] overflow-y-auto">
            <div className="w-10 h-1 bg-[#444] rounded-full mx-auto mb-4" />
            <div className="text-xl font-black text-center mb-4">↔️ تحويل بين المحافظ</div>
            <p className="text-center text-xs text-[#666] mb-4">التحويل لا يؤثر على الميزانية - فقط نقل بين محافظك</p>

            <div className="text-[#aaa] text-xs mb-2">من محفظة</div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {wKeys.map(k => (
                <button key={k} onClick={() => setTrFrom(k)}
                  className={`py-3 rounded-xl text-sm font-bold select-none ${trFrom === k ? 'border-2 border-purple-500 bg-purple-900/30 text-purple-300' : 'bg-[#243050] text-[#aaa]'}`}>
                  {gw(k).icon} {gw(k).name}<br />
                  <span className="text-xs" style={{ color: wColors[k] }}>{data.wallets[k].toLocaleString()} {sym}</span>
                </button>
              ))}
            </div>

            <div className="text-[#aaa] text-xs mb-2">إلى محفظة</div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {wKeys.map(k => (
                <button key={k} onClick={() => setTrTo(k)}
                  className={`py-3 rounded-xl text-sm font-bold select-none ${trTo === k ? 'border-2 border-blue-500 bg-blue-900/30 text-blue-300' : 'bg-[#243050] text-[#aaa]'}`}>
                  {gw(k).icon} {gw(k).name}<br />
                  <span className="text-xs" style={{ color: wColors[k] }}>{data.wallets[k].toLocaleString()} {sym}</span>
                </button>
              ))}
            </div>

            {/* Arrow indicator */}
            <div className="flex items-center justify-center gap-3 mb-4 py-2 rounded-xl bg-[#243050]">
              <span className="text-sm font-bold text-[#aaa]">{gw(trFrom).icon} {gw(trFrom).name}</span>
              <span className="text-purple-400 text-xl">→</span>
              <span className="text-sm font-bold text-[#aaa]">{gw(trTo).icon} {gw(trTo).name}</span>
            </div>

            <label className="text-[#aaa] text-xs block mb-1">المبلغ</label>
            <input value={trAmount} onChange={e => setTrAmount(e.target.value)} type="number" placeholder="0" className="w-full bg-[#243050] border border-[#334] rounded-xl p-3 text-white text-lg text-center outline-none focus:border-purple-500 mb-3" />

            <label className="text-[#aaa] text-xs block mb-1">ملاحظة (اختياري)</label>
            <input value={trNote} onChange={e => setTrNote(e.target.value)} type="text" placeholder="سبب التحويل..." className="w-full bg-[#243050] border border-[#334] rounded-xl p-3 text-white text-sm outline-none focus:border-purple-500 mb-4" />

            <button onClick={doTransfer} className="w-full py-4 rounded-2xl font-black text-white text-base mb-2 select-none" style={{ background: 'linear-gradient(90deg,#1e3a5f,#1e4080)' }}>
              ↔️ تنفيذ التحويل
            </button>
            <button onClick={() => setShowTransferModal(false)} className="w-full py-3 text-[#aaa] text-sm select-none">إلغاء</button>
          </div>
        </div>
      )}

      {/* ===== CLOSE MONTH MODAL ===== */}
      {showCloseMonth && pendingClose && (
        <div className="fixed inset-0 bg-black/80 z-[350] flex items-end">
          <div className="bg-[#1a2035] rounded-t-3xl p-5 w-full max-h-[95vh] overflow-y-auto">
            <div className="w-10 h-1 bg-[#444] rounded-full mx-auto mb-4" />
            <div className="text-2xl text-center mb-1">📊</div>
            <div className="text-xl font-black text-center text-purple-400 mb-1">تقرير إقفال الشهر</div>
            <div className="text-sm text-center text-[#aaa] mb-4">{pendingClose.monthName}</div>

            {/* Financial Summary */}
            <div className="bg-[#243050] rounded-xl p-4 mb-3">
              <div className="text-xs text-purple-400 font-bold mb-3">💰 الوضع المالي</div>
              {[
                { label: 'الراتب', val: pendingClose.salary, color: '#60a5fa' },
                { label: 'إجمالي المصاريف', val: pendingClose.totalExpenses.toFixed(2), color: '#f87171' },
                { label: 'المتبقي', val: pendingClose.remaining.toFixed(2), color: pendingClose.remaining >= 0 ? '#4ade80' : '#f87171' },
                { label: 'عدد العمليات', val: pendingClose.expCount + ' عملية', color: '#a78bfa' },
              ].map((r, i) => (
                <div key={i} className="flex justify-between py-2 border-b border-[#334] last:border-0">
                  <span className="text-[#aaa] text-sm">{r.label}</span>
                  <span className="font-bold text-sm" style={{ color: r.color }}>{r.val} {typeof r.val === 'number' ? sym : ''}</span>
                </div>
              ))}
            </div>

            {/* Category breakdown */}
            {Object.keys(pendingClose.categoryBreakdown).length > 0 && (
              <div className="bg-[#243050] rounded-xl p-4 mb-3">
                <div className="text-xs text-yellow-400 font-bold mb-3">🏷️ تفصيل المصاريف بالفئات</div>
                {Object.entries(pendingClose.categoryBreakdown)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([cat, amt]: [string, any]) => {
                    const pct = pendingClose.totalExpenses > 0 ? (amt / pendingClose.totalExpenses) * 100 : 0;
                    return (
                      <div key={cat} className="mb-2">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-white font-bold">{cat}</span>
                          <span className="text-yellow-400">{amt.toFixed(2)} {sym} ({pct.toFixed(1)}%)</span>
                        </div>
                        <div className="h-1.5 bg-[#1a2035] rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-500 rounded-full" style={{ width: pct + '%' }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Wallet breakdown */}
            {Object.keys(pendingClose.walletBreakdown).length > 0 && (
              <div className="bg-[#243050] rounded-xl p-4 mb-4">
                <div className="text-xs text-blue-400 font-bold mb-3">👜 الإنفاق بالمحفظة</div>
                {Object.entries(pendingClose.walletBreakdown)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .map(([wal, amt]: [string, any]) => {
                    const wn = gw(wal);
                    return (
                      <div key={wal} className="flex justify-between py-1.5 border-b border-[#334] last:border-0">
                        <span className="text-[#aaa] text-sm">{wn?.icon} {wn?.name || wal}</span>
                        <span className="font-bold text-sm" style={{ color: wColors[wal] || '#aaa' }}>{amt.toFixed(2)} {sym}</span>
                      </div>
                    );
                  })}
              </div>
            )}

            <button onClick={confirmCloseMonth} className="w-full py-4 rounded-2xl font-black text-white text-base mb-2 select-none" style={{ background: 'linear-gradient(90deg,#6d28d9,#7c3aed)' }}>
              ✅ إقفال الشهر وبدء جديد
            </button>
            <button onClick={() => { setShowCloseMonth(false); setPendingClose(null); }} className="w-full py-3 text-[#aaa] text-sm select-none">إلغاء</button>
          </div>
        </div>
      )}

      
    </div>
  );
}
