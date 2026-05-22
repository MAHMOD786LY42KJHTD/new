import { useEffect, useRef } from 'react';
import { AppData } from '../types';
import { NOTIF_TIPS } from '../constants';

export function useNotifications(
  data: AppData,
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void
) {
  const notifiedRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // On app open - show welcome notification
  useEffect(() => {
    if (!data.notificationsEnabled || notifiedRef.current) return;
    notifiedRef.current = true;

    const now = new Date();
    const hour = now.getHours();

    setTimeout(() => {
      if (data.notifTypes.daily) {
        if (hour >= 6 && hour < 12) {
          showToast('🌅 صباح الخير! لا تنسَ تسجيل مصاريفك اليوم', 'info');
        } else if (hour >= 12 && hour < 18) {
          showToast('☀️ كيف حال ميزانيتك اليوم؟ سجّل مصاريفك الآن', 'info');
        } else {
          showToast('🌙 راجع مصاريف اليوم قبل النوم 📊', 'info');
        }
      }
    }, 2000);

    // Budget warning
    setTimeout(() => {
      if (data.notifTypes.budget && data.budgetLimit > 0 && data.salary > 0) {
        const monthExp = data.expenses.filter(e => {
          const d = new Date(e.date);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        const total = monthExp.reduce((s, e) => s + e.amount, 0);
        const pct = (total / data.budgetLimit) * 100;
        if (pct >= 80 && pct < 100) {
          setTimeout(() => showToast(`⚠️ تنبيه: استخدمت ${pct.toFixed(0)}% من ميزانيتك!`, 'warning'), 4000);
        } else if (pct >= 100) {
          setTimeout(() => showToast('🚨 تجاوزت الميزانية المحددة! راجع مصاريفك', 'error'), 4000);
        }
      }
    }, 3000);

    // Savings tip
    setTimeout(() => {
      if (data.notifTypes.savings || data.notifTypes.tips) {
        const tip = NOTIF_TIPS[Math.floor(Math.random() * NOTIF_TIPS.length)];
        showToast(tip, 'info');
      }
    }, 6000);

  }, []);

  // Periodic notifications every few minutes while app is open
  useEffect(() => {
    if (!data.notificationsEnabled) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      if (data.notifTypes.tips) {
        const tip = NOTIF_TIPS[Math.floor(Math.random() * NOTIF_TIPS.length)];
        showToast(tip, 'info');
      }
    }, 5 * 60 * 1000); // every 5 minutes

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [data.notificationsEnabled, data.notifTypes.tips]);

  // Request browser notifications permission
  useEffect(() => {
    if (data.notificationsEnabled && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(perm => {
          if (perm === 'granted') {
            // Schedule daily notification
            scheduleDailyNotif(data);
          }
        });
      } else if (Notification.permission === 'granted') {
        scheduleDailyNotif(data);
      }
    }
  }, [data.notificationsEnabled]);
}

function scheduleDailyNotif(data: AppData) {
  if (!data.notificationsEnabled || Notification.permission !== 'granted') return;

  // Show immediate browser notification on first open
  try {
    const tip = NOTIF_TIPS[Math.floor(Math.random() * NOTIF_TIPS.length)];
    new Notification('MyBudget - ميزانيتي 💰', {
      body: tip,
      icon: 'https://img.icons8.com/emoji/192/money-bag.png',
      badge: 'https://img.icons8.com/emoji/192/money-bag.png',
    });
  } catch {
    // Notifications not supported or blocked
  }

  // Schedule next notification in 24 hours
  const last = localStorage.getItem('mybudget_last_notif');
  const now = Date.now();
  if (!last || now - parseInt(last) > 12 * 60 * 60 * 1000) {
    localStorage.setItem('mybudget_last_notif', String(now));
    try {
      setTimeout(() => {
        if (Notification.permission === 'granted') {
          const tip2 = NOTIF_TIPS[Math.floor(Math.random() * NOTIF_TIPS.length)];
          new Notification('تذكير MyBudget 📊', {
            body: data.notifTypes.daily ? 'هل سجّلت مصاريف اليوم؟ ' + tip2 : tip2,
            icon: 'https://img.icons8.com/emoji/192/money-bag.png',
          });
        }
      }, 8 * 60 * 60 * 1000); // 8 hours later
    } catch {}
  }
}
