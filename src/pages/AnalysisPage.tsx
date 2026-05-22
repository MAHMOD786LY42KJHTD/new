import { AppData } from '../types';
import { CAT_ICONS, CAT_COLORS, WAL_COLORS } from '../constants';
import DonutChart from '../components/DonutChart';

interface Props {
  data: AppData;
}

const DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

export default function AnalysisPage({ data }: Props) {
  const sym = data.currencySymbol;
  const now = new Date();

  const monthExp = data.expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const total = monthExp.reduce((s, e) => s + e.amount, 0);

  // Category breakdown
  const catTotals: Record<string, number> = {};
  monthExp.forEach(e => { catTotals[e.cat] = (catTotals[e.cat] || 0) + e.amount; });
  const catSorted = Object.entries(catTotals).sort(([, a], [, b]) => b - a);

  // Wallet breakdown
  const walTotals: Record<string, number> = {};
  monthExp.forEach(e => { walTotals[e.wallet] = (walTotals[e.wallet] || 0) + e.amount; });
  const walSorted = Object.entries(walTotals).sort(([, a], [, b]) => b - a);

  // Donut segments
  const catSegments = catSorted.map(([cat, val]) => ({
    value: val, color: CAT_COLORS[cat] || '#9ca3af', label: cat
  }));

  // Generate unique colors for wallets - distinct from each other
  const walUniqueColors: Record<string, string> = {
    wahda: '#60a5fa',    // blue
    naqdw: '#fbbf24',    // yellow
    emergency: '#c084fc', // light purple (different from wahda)
    shamal: '#4ade80',   // green
  };

  const walSegments = walSorted.map(([wal, val]) => ({
    value: val, color: walUniqueColors[wal] || WAL_COLORS[wal] || '#9ca3af', label: wal
  }));

  // Health score
  const pct = data.salary > 0 ? (total / data.salary) * 100 : 0;
  let score = Math.max(0, Math.min(100, 100 - Math.round(pct * 0.8)));
  let healthLabel = '🌟 ممتاز', healthColor = '#22c55e';
  if (score < 40) { healthLabel = '😟 تجاوزت الميزانية'; healthColor = '#f87171'; }
  else if (score < 60) { healthLabel = '⚠️ مرتفع'; healthColor = '#fbbf24'; }
  else if (score < 80) { healthLabel = '👍 جيد'; healthColor = '#60a5fa'; }

  // Week chart
  const d7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const ds = d.toDateString();
    const sum = data.expenses.filter(e => new Date(e.date).toDateString() === ds).reduce((s, e) => s + e.amount, 0);
    return { name: DAYS[d.getDay()], sum, isToday: i === 6 };
  });
  const maxD = Math.max(...d7.map(d => d.sum), 1);

  const gw = (k: string) => data.walletNames[k as keyof typeof data.walletNames];

  return (
    <div className="pb-36 px-3 pt-3">
      <div className="text-lg font-black text-white mb-4">📈 تحليل الميزانية</div>

      {/* Health Score */}
      <div className="bg-[#1a2035] rounded-2xl p-5 mb-3">
        <div className="text-xs text-[#aaa] mb-3">💪 الصحة المالية</div>
        <div className="text-6xl font-black text-center mb-1" style={{ color: healthColor }}>{score}</div>
        <div className="text-center text-base mb-3">{healthLabel}</div>
        <div className="h-2.5 bg-[#243050] rounded-full overflow-hidden mb-4">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: score + '%', background: healthColor }} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'المصاريف', val: total.toFixed(2), color: '#f87171' },
            { label: 'الميزانية', val: data.salary.toFixed(2), color: '#60a5fa' },
            { label: '% الإنفاق', val: pct.toFixed(1) + '%', color: '#fbbf24' },
            { label: 'المتبقي', val: (data.salary - total).toFixed(2), color: data.salary - total >= 0 ? '#4ade80' : '#f87171' },
          ].map((r, i) => (
            <div key={i} className="bg-[#243050] rounded-xl p-3 text-center">
              <div className="text-sm font-black" style={{ color: r.color }}>{r.val}</div>
              <div className="text-[10px] text-[#666] mt-0.5">{r.label} {sym}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Week Chart */}
      <div className="bg-[#1a2035] rounded-2xl p-4 mb-3">
        <div className="text-xs text-[#aaa] mb-3">📅 مصاريف آخر 7 أيام</div>
        <div className="flex items-end justify-around h-20 mb-2">
          {d7.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1 flex-1">
              <div
                className="w-6 rounded-t-md"
                style={{
                  height: Math.max(4, (d.sum / maxD) * 70) + 'px',
                  background: d.isToday ? '#a78bfa' : '#6d28d9',
                  minHeight: '4px'
                }}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-around">
          {d7.map((d, i) => (
            <div key={i} className="flex-1 text-center text-[10px]" style={{ color: d.isToday ? '#a78bfa' : '#666' }}>
              {d.name.slice(0, 3)}
            </div>
          ))}
        </div>
      </div>

      {/* Category Donut */}
      <div className="bg-[#1a2035] rounded-2xl p-4 mb-3">
        <div className="text-xs text-[#aaa] mb-3">🏷️ توزيع المصاريف بالفئة</div>
        {catSegments.length === 0 ? (
          <div className="text-center text-[#666] py-8">لا توجد بيانات</div>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              <DonutChart segments={catSegments} total={total} centerLabel={`${sym} المصاريف`} />
            </div>
            <div className="space-y-2">
              {catSorted.map(([cat, amt]) => {
                const pctCat = total > 0 ? (amt / total) * 100 : 0;
                const color = CAT_COLORS[cat] || '#9ca3af';
                return (
                  <div key={cat}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                        <span className="text-sm text-white">{CAT_ICONS[cat] || '📦'} {cat}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black" style={{ color }}>{amt.toFixed(2)} {sym}</span>
                        <span className="text-[10px] text-[#666] mr-2">({pctCat.toFixed(1)}%)</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-[#243050] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: pctCat + '%', background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Wallet Donut */}
      <div className="bg-[#1a2035] rounded-2xl p-4 mb-3">
        <div className="text-xs text-[#aaa] mb-3">👜 توزيع المصاريف بالمحفظة</div>
        {walSegments.length === 0 ? (
          <div className="text-center text-[#666] py-8">لا توجد بيانات</div>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              <DonutChart segments={walSegments} total={total} centerLabel={`${sym} المصاريف`} />
            </div>
            <div className="space-y-2">
              {walSorted.map(([wal, amt]) => {
                const pctWal = total > 0 ? (amt / total) * 100 : 0;
                const wn = gw(wal);
                const color = walUniqueColors[wal] || '#aaa';
                return (
                  <div key={wal}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                        <span className="text-sm text-white">{wn?.icon} {wn?.name || wal}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black" style={{ color }}>{amt.toFixed(2)} {sym}</span>
                        <span className="text-[10px] text-[#666] mr-2">({pctWal.toFixed(1)}%)</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-[#243050] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: pctWal + '%', background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Budget limit indicator */}
      {data.budgetLimit > 0 && (
        <div className="bg-[#1a2035] rounded-2xl p-4 mb-3">
          <div className="text-xs text-[#aaa] mb-2">🎯 الميزانية المحددة للشهر</div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-[#aaa]">المنفق</span>
            <span className="font-black" style={{ color: total > data.budgetLimit ? '#f87171' : '#4ade80' }}>
              {total.toFixed(2)} / {data.budgetLimit.toLocaleString()} {sym}
            </span>
          </div>
          <div className="h-3 bg-[#243050] rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{
              width: Math.min(100, (total / data.budgetLimit) * 100) + '%',
              background: total > data.budgetLimit ? '#ef4444' : '#22c55e'
            }} />
          </div>
          <div className="text-[10px] text-center mt-1" style={{ color: total > data.budgetLimit ? '#f87171' : '#aaa' }}>
            {total > data.budgetLimit ? `⚠️ تجاوزت بـ ${(total - data.budgetLimit).toFixed(2)} ${sym}` : `متبقي ${(data.budgetLimit - total).toFixed(2)} ${sym}`}
          </div>
        </div>
      )}
    </div>
  );
}
