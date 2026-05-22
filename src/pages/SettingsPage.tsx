import { useState } from 'react';
import { AppData } from '../types';
import { CURRENCIES, PAYMENT_METHODS_LOCAL, PAYMENT_METHODS_INTL, DEFAULT_WALLET_NAMES } from '../constants';
import ConfirmModal from '../components/ConfirmModal';

interface Props {
  data: AppData;
  setData: (d: AppData) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const wKeys = ['wahda', 'naqdw', 'emergency', 'shamal'] as const;
const Section = ({ title, icon, children, open, onToggle }: any) => (
  <div className="bg-[#1a2035] rounded-2xl mb-3 overflow-hidden">
    <button onClick={onToggle} className="w-full flex justify-between items-center p-4 select-none">
      <span className="text-sm font-bold text-white">{icon} {title}</span>
      <span className="text-[#666] text-lg">{open ? '▲' : '▼'}</span>
    </button>
    {open && <div className="px-4 pb-4">{children}</div>}
  </div>
);
export default function SettingsPage({ data, setData, showToast }: Props) {
  const [walNames, setWalNames] = useState({ ...data.walletNames });
  const [confirmReset, setConfirmReset] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinSection, setPinSection] = useState(false);
  const [notifSection, setNotifSection] = useState(false);
  const [paySection, setPaySection] = useState(false);
  const [subSection, setSubSection] = useState(false);

  const sym = data.currencySymbol;

  const applyWalletNames = () => {
    setData({ ...data, walletNames: walNames });
    showToast('تم تطبيق الأسماء الجديدة ✅', 'success');
  };

  const handleCurrencyChange = (code: string) => {
    const c = CURRENCIES.find(x => x.code === code);
    if (c) { setData({ ...data, currency: c.code, currencySymbol: c.symbol }); showToast('تم تغيير العملة', 'success'); }
  };

  const savePin = () => {
    if (pinInput.length !== 4) { showToast('الرمز يجب أن يكون 4 أرقام', 'error'); return; }
    if (pinInput !== pinConfirm) { showToast('الرمزان غير متطابقان', 'error'); return; }
    setData({ ...data, pin: pinInput, pinEnabled: true });
    setPinInput(''); setPinConfirm('');
    showToast('تم تفعيل رمز الحماية ✅', 'success');
  };

  const disablePin = () => {
    setData({ ...data, pin: '', pinEnabled: false });
    showToast('تم إلغاء رمز الحماية', 'info');
  };

  const doReset = () => {
    const goal = data.savingsGoal || 6000;
    const names = data.walletNames;
    setData({
      ...data,
      salary: 0, bonus: 0, budgetLimit: 0,
      wallets: { wahda: 0, naqdw: 0, emergency: 0, shamal: 0 },
      limits: { wahda: 0, naqdw: 0, emergency: 0, shamal: 0 },
      expenses: [], transfers: [], monthHistory: [],
      currentMonth: '', savingsGoal: goal, walletNames: names,
    });
    showToast('تم مسح البيانات - جاهز للبدء من جديد', 'info');
  };

  const toggleNotifType = (key: keyof typeof data.notifTypes) => {
    setData({ ...data, notifTypes: { ...data.notifTypes, [key]: !data.notifTypes[key] } });
  };

  // Trial info
  const trialStart = data.trialStartDate ? new Date(data.trialStartDate) : new Date();
  const trialEnd = new Date(trialStart);
  trialEnd.setDate(trialEnd.getDate() + 7);
  const daysLeft = Math.max(0, Math.ceil((trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
  const trialActive = daysLeft > 0;

  

  return (
    <div className="pb-36 px-3 pt-3">
      <div className="text-lg font-black text-white mb-4">⚙️ الإعدادات</div>

      {/* Currency */}
      <div className="bg-[#1a2035] rounded-2xl p-4 mb-3">
        <div className="text-xs text-purple-400 font-bold mb-3">💱 العملة الحالية: {sym}</div>
        <div className="grid grid-cols-3 gap-2">
          {CURRENCIES.map(c => (
            <button key={c.code} onClick={() => handleCurrencyChange(c.code)}
              className={`py-2 px-2 rounded-xl text-xs font-bold border-2 select-none ${data.currency === c.code ? 'border-purple-500 bg-purple-900/30 text-purple-300' : 'border-[#334] bg-[#243050] text-[#aaa]'}`}>
              <div className="text-base">{c.symbol}</div>
              <div>{c.name.split(' ')[0]}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Wallet Names */}
      <div className="bg-[#1a2035] rounded-2xl p-4 mb-3">
        <div className="text-xs text-purple-400 font-bold mb-3">👜 تخصيص المحافظ</div>
        {wKeys.map(k => (
          <div key={k} className="bg-[#243050] rounded-xl p-3 mb-2">
            <div className="text-[10px] text-[#666] mb-2">({DEFAULT_WALLET_NAMES[k].name})</div>
            <div className="flex gap-2">
              <input value={walNames[k].icon} onChange={e => setWalNames(p => ({ ...p, [k]: { ...p[k], icon: e.target.value } }))}
                className="w-12 bg-[#1a2035] border border-[#334] rounded-lg p-2 text-white text-center outline-none focus:border-purple-500" maxLength={2} />
              <input value={walNames[k].name} onChange={e => setWalNames(p => ({ ...p, [k]: { ...p[k], name: e.target.value } }))}
                className="flex-1 bg-[#1a2035] border border-[#334] rounded-lg p-2 text-white text-sm outline-none focus:border-purple-500" placeholder="اسم المحفظة" />
            </div>
            <input value={walNames[k].desc} onChange={e => setWalNames(p => ({ ...p, [k]: { ...p[k], desc: e.target.value } }))}
              className="w-full mt-2 bg-[#1a2035] border border-[#334] rounded-lg p-2 text-[#aaa] text-xs outline-none focus:border-purple-500" placeholder="وصف قصير" />
          </div>
        ))}
        <button onClick={applyWalletNames} className="w-full py-3 rounded-xl font-bold text-white text-sm mt-1 select-none" style={{ background: 'linear-gradient(90deg,#6d28d9,#7c3aed)' }}>
          ✅ تطبيق الأسماء
        </button>
      </div>

      {/* Notifications */}
      <Section title="الإشعارات" icon="🔔" open={notifSection} onToggle={() => setNotifSection(!notifSection)}>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#aaa]">تفعيل الإشعارات</span>
            <button onClick={() => setData({ ...data, notificationsEnabled: !data.notificationsEnabled })}
              className={`w-12 h-6 rounded-full transition-all select-none ${data.notificationsEnabled ? 'bg-purple-600' : 'bg-[#334]'}`}>
              <div className={`w-5 h-5 bg-white rounded-full mx-0.5 transition-all ${data.notificationsEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          {data.notificationsEnabled && (
            <>
              {[
                { key: 'daily' as const, label: 'تذكير يومي بتسجيل المصاريف' },
                { key: 'savings' as const, label: 'نصائح الادخار' },
                { key: 'tips' as const, label: 'نصائح الاستثمار' },
                { key: 'budget' as const, label: 'تحذير تجاوز الميزانية' },
              ].map(({ key, label }) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-[#aaa]">{label}</span>
                  <button onClick={() => toggleNotifType(key)}
                    className={`w-12 h-6 rounded-full transition-all select-none ${data.notifTypes[key] ? 'bg-green-600' : 'bg-[#334]'}`}>
                    <div className={`w-5 h-5 bg-white rounded-full mx-0.5 transition-all ${data.notifTypes[key] ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </Section>

      {/* PIN Protection */}
      <Section title="حماية التطبيق" icon="🔐" open={pinSection} onToggle={() => setPinSection(!pinSection)}>
        <div className="space-y-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-[#aaa]">رمز PIN مفعّل</span>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${data.pinEnabled ? 'bg-green-900 text-green-400' : 'bg-[#334] text-[#aaa]'}`}>
              {data.pinEnabled ? '✅ مفعّل' : '❌ معطّل'}
            </span>
          </div>
          {!data.pinEnabled ? (
            <>
              <input value={pinInput} onChange={e => setPinInput(e.target.value.slice(0, 4))} type="password" maxLength={4} placeholder="رمز جديد (4 أرقام)"
                className="w-full bg-[#243050] border border-[#334] rounded-xl p-3 text-white text-center text-xl tracking-widest outline-none focus:border-purple-500" />
              <input value={pinConfirm} onChange={e => setPinConfirm(e.target.value.slice(0, 4))} type="password" maxLength={4} placeholder="تأكيد الرمز"
                className="w-full bg-[#243050] border border-[#334] rounded-xl p-3 text-white text-center text-xl tracking-widest outline-none focus:border-purple-500" />
              <button onClick={savePin} className="w-full py-3 rounded-xl bg-purple-800 text-purple-200 font-bold text-sm select-none">🔐 تفعيل الحماية</button>
            </>
          ) : (
            <button onClick={disablePin} className="w-full py-3 rounded-xl bg-red-900 text-red-400 font-bold text-sm select-none">🔓 إلغاء الحماية</button>
          )}
          <div className="text-[10px] text-[#666] text-center">الحماية بـ PIN تمنع الوصول غير المصرح به</div>
        </div>
      </Section>

      {/* Payment Methods */}
      <Section title="وسائل الدفع والاشتراك" icon="💳" open={paySection} onToggle={() => setPaySection(!paySection)}>
        <div>
          <div className="text-xs text-green-400 font-bold mb-2">🇱🇾 وسائل دفع محلية (ليبيا)</div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {PAYMENT_METHODS_LOCAL.map(m => (
              <div key={m.id} className="bg-[#243050] rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">{m.icon}</div>
                <div className="text-xs text-white font-bold">{m.name}</div>
                <div className="text-[10px] text-[#666]">{m.country}</div>
              </div>
            ))}
          </div>
          <div className="text-xs text-blue-400 font-bold mb-2">🌍 وسائل دفع دولية</div>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {PAYMENT_METHODS_INTL.map(m => (
              <div key={m.id} className="bg-[#243050] rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">{m.icon}</div>
                <div className="text-xs text-white font-bold">{m.name}</div>
                <div className="text-[10px] text-[#666]">{m.country}</div>
              </div>
            ))}
          </div>
          <div className="bg-yellow-900/30 border border-yellow-700 rounded-xl p-3 text-center">
            <div className="text-yellow-400 text-xs font-bold">⚠️ قريباً</div>
            <div className="text-[#aaa] text-[10px] mt-1">سيتم تفعيل الدفع عبر هذه الوسائل قريباً</div>
          </div>
        </div>
      </Section>

      {/* Subscription */}
      <Section title="الاشتراك" icon="⭐" open={subSection} onToggle={() => setSubSection(!subSection)}>
        <div>
          <div className={`rounded-xl p-4 mb-3 text-center ${trialActive ? 'bg-green-900/30 border border-green-700' : 'bg-red-900/30 border border-red-700'}`}>
            <div className="text-2xl mb-2">{trialActive ? '🎉' : '⏰'}</div>
            <div className={`font-black text-lg ${trialActive ? 'text-green-400' : 'text-red-400'}`}>
              {trialActive ? `متبقي ${daysLeft} يوم من التجربة المجانية` : 'انتهت الفترة التجريبية'}
            </div>
            <div className="text-[#aaa] text-xs mt-1">فترة تجريبية مجانية لمدة 7 أيام</div>
          </div>

          <div className="bg-[#243050] rounded-xl p-4 mb-3">
            <div className="text-purple-400 font-bold text-sm mb-3">💎 خطط الاشتراك</div>
            {[
              { name: 'شهري', price: '4.99', sym: '$', period: '/شهر', color: '#60a5fa' },
              { name: 'سنوي', price: '39.99', sym: '$', period: '/سنة', color: '#4ade80', badge: 'وفّر 33%' },
            ].map((plan, i) => (
              <div key={i} className="flex justify-between items-center py-3 border-b border-[#334] last:border-0">
                <div>
                  <span className="text-white font-bold text-sm">{plan.name}</span>
                  {plan.badge && <span className="text-[10px] bg-green-900 text-green-400 px-1.5 py-0.5 rounded-full mr-2">{plan.badge}</span>}
                </div>
                <div className="text-right">
                  <span className="font-black" style={{ color: plan.color }}>{plan.sym}{plan.price}</span>
                  <span className="text-[#666] text-xs">{plan.period}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-purple-900/20 border border-purple-800 rounded-xl p-3 text-center">
            <div className="text-purple-400 text-xs font-bold mb-1">🔒 الدفع الآمن</div>
            <div className="text-[#aaa] text-[10px]">جميع بيانات الدفع مشفرة ومؤمنة. لا نحتفظ ببيانات البطاقات.</div>
          </div>
        </div>
      </Section>

      {/* Danger zone */}
      <div className="bg-[#1a2035] rounded-2xl p-4 mb-3">
        <div className="text-xs text-red-400 font-bold mb-3">⚠️ منطقة الخطر</div>
        <button onClick={() => setConfirmReset(true)}
          className="w-full py-3 rounded-xl bg-red-900 text-red-400 font-bold text-sm select-none">
          🗑️ مسح كل البيانات
        </button>
      </div>

      {/* App info */}
      <div className="text-center text-[#444] text-xs pb-4 space-y-1">
        <div className="text-purple-700 font-black text-base">MyBudget</div>
        <div>الإصدار 2.0.0 • ميزانيتي</div>
        <div>Developed with Precision by <span className="text-purple-600">Mahmoud</span></div>
      </div>

      <ConfirmModal
        open={confirmReset}
        icon="🗑️" title="مسح كل البيانات" message="سيتم مسح جميع البيانات والأرصدة بشكل نهائي. لا يمكن التراجع!"
        onConfirm={() => { doReset(); setConfirmReset(false); }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}