import React, { useMemo, useState } from 'react';
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Users,
  Wallet,
  TrendingUp,
  Search,
  X,
  Phone,
  MessageCircle,
  CalendarPlus,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Client, getArrearsAmount, getClientDelay } from '../utils/portfolio';

interface InstallmentCalendarScreenProps {
  clients: Client[];
  onViewClientDetails: (client: Client) => void;
  onScheduleFollowUp: (client: Client) => void;
}

const monthLabel = (y: number, m: number) =>
  new Date(y, m, 1).toLocaleDateString('ar-EG', {
    month: 'long',
    year: 'numeric'
  });

const fmtArabicDate = (d: string) =>
  d
    ? new Date(d + 'T12:00:00').toLocaleDateString('ar-EG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : '—';

const getCleanPhone = (phone?: string) => {
  if (!phone) return '';
  let p = String(phone).replace(/[^0-9]/g, '');
  if (p.startsWith('01') && p.length === 11) {
    p = '2' + p;
  }
  return p;
};

/**
 * Extracts day-of-month (1..31) and normalized display string from a client's due/disbursal date.
 */
const extractDueDayInfo = (client: Client): { day: number | null; sourceDate: string } => {
  const raw =
    client.dueDate ??
    client['تاريخ الاستحقاق'] ??
    client.endDate ??
    client['تاريخ نهاية الاستحقاق'] ??
    client.disbursalDate ??
    client['تاريخ الصرف'] ??
    '';

  if (raw === null || raw === undefined || String(raw).trim() === '') {
    return { day: null, sourceDate: '' };
  }

  // Case 1: Plain day-of-month number (1..31)
  if (typeof raw === 'number' && raw >= 1 && raw <= 31) {
    return { day: Math.floor(raw), sourceDate: `يوم ${Math.floor(raw)}` };
  }

  // Case 2: Excel serial date number (e.g. > 20000)
  if (typeof raw === 'number' && raw > 20000) {
    const utcDays = Math.floor(raw - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(d.getTime())) {
      const iso = d.toISOString().slice(0, 10);
      return { day: d.getUTCDate(), sourceDate: iso };
    }
  }

  const str = String(raw).trim();

  // Case 3: Pure numeric string (either 1..31 or Excel serial)
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    if (num >= 1 && num <= 31) {
      return { day: num, sourceDate: `يوم ${num}` };
    }
    if (num > 20000) {
      const utcDays = Math.floor(num - 25569);
      const d = new Date(utcDays * 86400 * 1000);
      if (!Number.isNaN(d.getTime())) {
        const iso = d.toISOString().slice(0, 10);
        return { day: d.getUTCDate(), sourceDate: iso };
      }
    }
  }

  // Case 4: YYYY-MM-DD or YYYY/MM/DD (optionally with time)
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymdMatch) {
    const day = Number(ymdMatch[3]);
    if (day >= 1 && day <= 31) {
      return {
        day,
        sourceDate: `${ymdMatch[1]}-${ymdMatch[2].padStart(2, '0')}-${ymdMatch[3].padStart(2, '0')}`
      };
    }
  }

  // Case 5: DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const first = Number(dmyMatch[1]);
    const second = Number(dmyMatch[2]);
    // If second > 12, it's MM/DD/YYYY; otherwise assume DD/MM/YYYY (standard in Egypt/MENA)
    const day = second > 12 && first <= 12 ? second : first;
    if (day >= 1 && day <= 31) {
      return { day, sourceDate: str };
    }
  }

  // Fallback JS Date parse
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return { day: parsed.getDate(), sourceDate: str };
  }

  return { day: null, sourceDate: str };
};

interface EnrichedClient {
  client: Client;
  dueDay: number;
  sourceDate: string;
  installment: number;
  delay: number;
  arrears: number;
  balance: number;
}

export const InstallmentCalendarScreen: React.FC<InstallmentCalendarScreenProps> = ({
  clients,
  onViewClientDetails,
  onScheduleFollowUp
}) => {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDate());
  const [statusFilter, setStatusFilter] = useState<'all' | 'regular' | 'late'>('all');
  const [search, setSearch] = useState('');

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const firstDayOffset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 1) % 7;
  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === month.getFullYear() && today.getMonth() === month.getMonth();
  const todayDateNum = today.getDate();

  // Clamp selected day when switching to a shorter month
  const activeDay = Math.min(selectedDay, daysInMonth);
  const selectedDateISO = `${monthPrefix}-${String(activeDay).padStart(2, '0')}`;

  const { distributed, undatedCount } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: EnrichedClient[] = [];
    let noDate = 0;

    for (const c of clients) {
      const delay = getClientDelay(c);
      if (statusFilter === 'regular' && delay > 0) continue;
      if (statusFilter === 'late' && delay === 0) continue;

      if (q) {
        const match =
          (c.name || '').toLowerCase().includes(q) ||
          (c.phone || '').includes(q) ||
          (c.business || '').toLowerCase().includes(q) ||
          (c.productCode || '').toLowerCase().includes(q) ||
          (c.accountNumber || '').toLowerCase().includes(q);
        if (!match) continue;
      }

      const { day, sourceDate } = extractDueDayInfo(c);
      if (day === null) {
        noDate++;
        continue;
      }

      list.push({
        client: c,
        dueDay: day,
        sourceDate,
        installment: Number(c.installment || 0),
        delay,
        arrears: getArrearsAmount(c),
        balance: Number(c.currentLoanBalance || c.loanAmount || 0)
      });
    }

    return { distributed: list, undatedCount: noDate };
  }, [clients, statusFilter, search]);

  // Group clients by calendar day of the viewed month (clamping day 29..31 to daysInMonth)
  const dayMap = useMemo(() => {
    const map = new Map<number, EnrichedClient[]>();
    for (let d = 1; d <= daysInMonth; d++) {
      map.set(d, []);
    }
    for (const item of distributed) {
      const effectiveDay = Math.min(item.dueDay, daysInMonth);
      const bucket = map.get(effectiveDay);
      if (bucket) bucket.push(item);
    }
    // Sort each day's clients: highest installment first
    for (const [, bucket] of map) {
      bucket.sort((a, b) => b.installment - a.installment);
    }
    return map;
  }, [distributed, daysInMonth]);

  const monthStats = useMemo(() => {
    let totalInstallments = 0;
    let peakDay = 0;
    let peakCount = 0;
    let peakValue = 0;
    let maxDayValue = 0;

    for (const [d, items] of dayMap.entries()) {
      const sum = items.reduce((acc, x) => acc + x.installment, 0);
      totalInstallments += sum;
      if (sum > maxDayValue) maxDayValue = sum;
      if (items.length > peakCount || (items.length === peakCount && sum > peakValue)) {
        peakCount = items.length;
        peakValue = sum;
        peakDay = d;
      }
    }

    return {
      totalClients: distributed.length,
      totalInstallments,
      peakDay,
      peakCount,
      peakValue,
      maxDayValue
    };
  }, [dayMap, distributed.length]);

  const selectedDayClients = dayMap.get(activeDay) || [];
  const selectedDayTotalInstallments = useMemo(
    () => selectedDayClients.reduce((acc, x) => acc + x.installment, 0),
    [selectedDayClients]
  );
  const selectedDayLateClients = useMemo(
    () => selectedDayClients.filter((x) => x.delay > 0),
    [selectedDayClients]
  );

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <CalendarRange size={22} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black text-slate-900">تقويم استحقاقات الأقساط</h2>
              <p className="text-xs text-slate-500">
                توزيع العملاء يوميًا على الشهر حسب يوم تاريخ الاستحقاق لمتابعة أحمال التحصيل اليومية
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px] sm:w-60">
              <Search
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث بالاسم أو النشاط أو الهاتف..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pr-9 pl-8 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {[
                { key: 'all', label: 'الكل' },
                { key: 'regular', label: 'منتظمون' },
                { key: 'late', label: 'متأخرون' }
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStatusFilter(opt.key as 'all' | 'regular' | 'late')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    statusFilter === opt.key
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">عملاء لديهم استحقاق</p>
            <p className="text-xl font-black text-slate-900 font-mono">
              {monthStats.totalClients} <span className="text-xs font-bold text-slate-500">عميل</span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Wallet size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">إجمالي الأقساط الشهرية</p>
            <p className="text-xl font-black text-emerald-700 font-mono truncate">
              {monthStats.totalInstallments.toLocaleString()}{' '}
              <span className="text-xs font-bold">ج.م</span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <TrendingUp size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">أعلى يوم ذروة بالشهر</p>
            {monthStats.peakCount > 0 ? (
              <p className="text-sm font-black text-slate-900 truncate">
                يوم {monthStats.peakDay} ({monthStats.peakCount} عميل ·{' '}
                {monthStats.peakValue.toLocaleString()} ج)
              </p>
            ) : (
              <p className="text-sm font-bold text-slate-400">—</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Clock size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 font-medium">استحقاقات يوم {activeDay}</p>
            <p className="text-sm font-black text-indigo-700 truncate">
              {selectedDayClients.length} عميل · {selectedDayTotalInstallments.toLocaleString()} ج.م
            </p>
          </div>
        </div>
      </div>

      {/* Undated warning if any */}
      {undatedCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-800 font-medium flex items-center gap-2">
          <AlertTriangle size={15} className="shrink-0 text-amber-600" />
          يوجد {undatedCount} عميل بدون تاريخ استحقاق أو تاريخ صرف مسجل، لذا لم يتم توزيعهم على الأيام.
        </div>
      )}

      {/* Monthly Distribution Calendar */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base md:text-lg font-black text-slate-900">
              {monthLabel(month.getFullYear(), month.getMonth())}
            </h3>
            <p className="text-xs text-slate-500">
              اضغط على أي يوم في التقويم لعرض تفاصيل العملاء وأقساطهم المستحقة في ذلك اليوم
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedDay(now.getDate());
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              اليوم ({todayDateNum})
            </button>
            <button
              type="button"
              title="الشهر السابق"
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 transition"
            >
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              title="الشهر التالي"
              onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 transition"
            >
              <ChevronLeft size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[680px]">
            {/* Weekday headers (Saturday-first) */}
            <div className="grid grid-cols-7 gap-2 mb-2 text-center">
              {['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(
                (dayName) => (
                  <div
                    key={dayName}
                    className="py-2 text-xs font-bold text-slate-500 bg-slate-50 rounded-xl border border-slate-100"
                  >
                    {dayName}
                  </div>
                )
              )}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDayOffset }, (_, i) => (
                <div
                  key={'blank-' + i}
                  className="min-h-[112px] rounded-xl bg-slate-50/50 border border-dashed border-slate-100"
                />
              ))}

              {days.map((d) => {
                const items = dayMap.get(d) || [];
                const dayTotal = items.reduce((acc, x) => acc + x.installment, 0);
                const lateInDay = items.filter((x) => x.delay > 0).length;
                const isSelected = d === activeDay;
                const isToday = isCurrentMonth && d === todayDateNum;
                const intensity =
                  monthStats.maxDayValue > 0 ? dayTotal / monthStats.maxDayValue : 0;

                return (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setSelectedDay(d)}
                    className={`min-h-[112px] p-2 rounded-xl border text-right flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20 shadow-sm'
                        : isToday
                        ? 'border-indigo-300 bg-indigo-50/30 hover:border-indigo-400'
                        : items.length > 0
                        ? 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/60'
                        : 'border-slate-100 bg-slate-50/40 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span
                        className={`text-xs font-black w-6 h-6 rounded-lg flex items-center justify-center ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : isToday
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-700'
                        }`}
                      >
                        {d}
                      </span>

                      {items.length > 0 && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                            lateInDay > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {items.length} عميل
                        </span>
                      )}
                    </div>

                    {items.length > 0 ? (
                      <div className="space-y-1.5 mt-1.5 w-full">
                        <div className="flex flex-col gap-0.5">
                          {items.slice(0, 2).map((item) => (
                            <div
                              key={item.client.id}
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded truncate ${
                                item.delay > 0
                                  ? 'bg-red-50 text-red-700 border border-red-100'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              }`}
                            >
                              {item.client.name}
                            </div>
                          ))}
                          {items.length > 2 && (
                            <span className="text-[10px] font-bold text-slate-500 px-1">
                              +{items.length - 2} عملاء آخرين
                            </span>
                          )}
                        </div>

                        <div className="pt-1 border-t border-slate-100">
                          <div className="text-[10px] font-black font-mono text-slate-800 truncate">
                            {dayTotal.toLocaleString()} ج
                          </div>
                          <div className="w-full h-1 rounded-full bg-slate-100 mt-1 overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${Math.max(12, Math.round(intensity * 100))}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-300 font-medium mt-auto">
                        لا توجد أقساط
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Selected Day Due Tasks */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base md:text-lg font-black text-slate-900">
              استحقاقات {fmtArabicDate(selectedDateISO)}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              إجمالي {selectedDayClients.length} عميل · قيمة الأقساط:{' '}
              <span className="font-bold text-emerald-700 font-mono">
                {selectedDayTotalInstallments.toLocaleString()} ج.م
              </span>
              {selectedDayLateClients.length > 0 && (
                <span className="text-red-600 font-bold mr-2">
                  ({selectedDayLateClients.length} عميل متأخر)
                </span>
              )}
            </p>
          </div>
        </div>

        {selectedDayClients.length === 0 ? (
          <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400">
            <CalendarRange size={36} className="text-slate-300" />
            <p className="text-sm font-bold text-slate-600">لا يوجد عملاء مستحقون في يوم {activeDay}</p>
            <p className="text-xs">اختر يوماً آخر من التقويم أعلاه لعرض توزيع الأقساط.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {selectedDayClients.map(({ client, dueDay, sourceDate, installment, delay, arrears, balance }) => {
              const isLate = delay > 0;
              const cleanPhone = getCleanPhone(client.phone);
              return (
                <article
                  key={client.id}
                  className={`rounded-xl border p-4 shadow-sm flex flex-col gap-3 transition-shadow hover:shadow-md ${
                    isLate ? 'bg-red-50/60 border-red-100' : 'bg-emerald-50/40 border-emerald-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${
                      isLate ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {isLate ? <AlertTriangle size={17} /> : <CheckCircle size={17} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onViewClientDetails(client)}
                        className="font-bold text-sm text-slate-900 text-right truncate block w-full hover:text-blue-700 transition-colors"
                      >
                        {client.name}
                      </button>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {client.business || 'بدون نشاط مسجل'}
                        {client.productCode && <span className="mr-2 font-mono">· {client.productCode}</span>}
                      </p>
                    </div>
                    <span className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-bold ${
                      isLate ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {isLate ? `متأخر ${delay} يوم` : 'منتظم'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-white/80 p-2.5">
                      <p className="text-[10px] text-slate-500 font-medium">قيمة القسط</p>
                      <p className="text-sm font-black text-slate-900 font-mono mt-0.5">{installment.toLocaleString()} ج.م</p>
                    </div>
                    <div className="rounded-lg bg-white/80 p-2.5">
                      <p className="text-[10px] text-slate-500 font-medium">الرصيد الحالي</p>
                      <p className="text-sm font-bold text-slate-700 font-mono mt-0.5">{balance.toLocaleString()} ج.م</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock size={13} /> {sourceDate || `استحقاق يوم ${dueDay}`}
                    </span>
                    <span className={`font-bold font-mono ${arrears > 0 ? 'text-red-600' : 'text-slate-500'}`}>
                      متأخرات: {arrears.toLocaleString()} ج.م
                    </span>
                  </div>
                  {dueDay > daysInMonth && (
                    <p className="text-[10px] text-amber-700 font-medium -mt-2">
                      تم ترحيل يوم الاستحقاق الأصلي ({dueDay}) إلى آخر يوم بالشهر.
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2 border-t border-slate-200/70 pt-3">
                    {client.phone ? (
                      <>
                        <a
                          href={`tel:${client.phone}`}
                          className="py-2 rounded-lg bg-white border border-emerald-100 text-emerald-700 text-[11px] font-bold flex items-center justify-center gap-1 hover:bg-emerald-50 transition"
                        >
                          <Phone size={14} /> اتصال
                        </a>
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2 rounded-lg bg-white border border-emerald-100 text-emerald-700 text-[11px] font-bold flex items-center justify-center gap-1 hover:bg-emerald-50 transition"
                        >
                          <MessageCircle size={14} /> واتساب
                        </a>
                      </>
                    ) : (
                      <span className="text-[11px] text-slate-400 text-center py-2">لا يوجد رقم تواصل</span>
                    )}
                    <button
                      type="button"
                      onClick={() => onScheduleFollowUp(client)}
                      className="py-2 rounded-lg bg-violet-50 border border-violet-200 text-[#39266b] text-[11px] font-bold flex items-center justify-center gap-1 hover:bg-violet-100 transition"
                      title="إنشاء مهمة متابعة بالتقويم"
                    >
                      <CalendarPlus size={13} /> متابعة
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
