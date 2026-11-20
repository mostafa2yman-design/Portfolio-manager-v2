import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  List,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  UserRound,
  CheckCircle2,
  CircleAlert,
  Download,
  X,
  Save,
  CalendarCheck,
  Trash2,
  MessageCircle,
  Phone,
  AlertTriangle,
  Clock,
  Settings,
  ExternalLink
} from 'lucide-react';
import { Client, getArrearsAmount, getClientDelay } from '../utils/portfolio';

export type FollowUpStatus = 'جديدة' | 'قيد التنفيذ' | 'تمت' | 'مؤجلة';

export interface FollowUpTask {
  id: string;
  customerId: string;
  date: string;
  time: string;
  kind: string;
  notes: string;
  status: FollowUpStatus;
}

interface MappedCustomer {
  id: string;
  raw: Client;
  name: string;
  phone: string;
  installment: number | null;
  daysLate: number;
  dueDate: string;
  totalOverdue: number;
  loanBalance: number | null;
  currentAccountBalance: number | null;
  currentAccount: string;
  cif: string;
  address: string;
  business: string;
  notes: string;
}

const TASKS_STORAGE_KEY = 'mf_followup_tasks_v1';

const TASK_KINDS = [
  'اتصال هاتفي',
  'زيارة العميل',
  'استكمال مستندات',
  'متابعة طلب التمويل',
  'تحصيل',
  'عرض أسعار',
  'أخرى'
];

const TASK_STATUSES: FollowUpStatus[] = ['جديدة', 'قيد التنفيذ', 'تمت', 'مؤجلة'];

const toLocalISODate = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const fmtArabicDate = (d: string) =>
  d
    ? new Date(d + 'T12:00:00').toLocaleDateString('ar-EG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : '—';

const monthLabel = (y: number, m: number) =>
  new Date(y, m, 1).toLocaleDateString('ar-EG', {
    month: 'long',
    year: 'numeric'
  });

const uid = (prefix: string) =>
  prefix + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();

const parseOptionalNumber = (v: any): number | null => {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const n = Number(String(v).replace(/[,،]/g, '').trim());
  return Number.isFinite(n) ? n : null;
};

const getCleanPhone = (phone?: string) => {
  if (!phone) return '';
  let p = String(phone).replace(/[^0-9]/g, '');
  if (p.startsWith('01') && p.length === 11) {
    p = '2' + p;
  }
  return p;
};

const mapClientToFollowUp = (c: Client): MappedCustomer => {
  const rawBalance = c.currentLoanBalance ?? c.loanAmount ?? c['رصيد القرض'] ?? c['الرصيد الحالي'];
  const rawCurrentAccBal =
    c.currentAccountBalance ?? c['رصيد الحساب الجاري'] ?? c['الرصيد الجاري'];
  const rawDueDate = c.endDate || c.dueDate || c['تاريخ الاستحقاق'] || '';

  return {
    id: c.id,
    raw: c,
    name: String(c.name || c['اسم العميل'] || 'عميل غير مسمى').trim(),
    phone: String(c.phone ?? c['رقم التليفون'] ?? c['رقم الهاتف'] ?? '').trim(),
    installment: parseOptionalNumber(c.installment ?? c['قيمة القسط']),
    daysLate: getClientDelay(c),
    dueDate: rawDueDate ? String(rawDueDate).trim() : '',
    totalOverdue: getArrearsAmount(c),
    loanBalance: parseOptionalNumber(rawBalance),
    currentAccountBalance: parseOptionalNumber(rawCurrentAccBal),
    currentAccount: String(
      c.accountNumber ?? c.currentAccount ?? c['رقم الحساب الجاري'] ?? c['الحساب الجاري'] ?? ''
    ).trim(),
    cif: String(c.cif ?? c['رقم الـ CIF'] ?? c['رقم CIF'] ?? c['CIF'] ?? '').trim(),
    address: String(c.address ?? c['العنوان'] ?? '').trim(),
    business: String(c.business ?? c['النشاط'] ?? '').trim(),
    notes: String(c.notes ?? '').trim()
  };
};

const statusBadgeStyles = (s: FollowUpStatus) => {
  switch (s) {
    case 'تمت':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'قيد التنفيذ':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'مؤجلة':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'جديدة':
    default:
      return 'bg-violet-50 text-violet-700 border-violet-200';
  }
};

const calendarChipStyles = (s: FollowUpStatus) => {
  switch (s) {
    case 'تمت':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'قيد التنفيذ':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'مؤجلة':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    case 'جديدة':
    default:
      return 'bg-[#39266b]/10 text-[#39266b] border-[#39266b]/20';
  }
};

interface FollowUpCalendarScreenProps {
  clients: Client[];
  onViewClientDetails: (client: Client) => void;
  onNavigateToSettings: () => void;
  pendingAddForClient?: { clientId: string; nonce: number; notes?: string } | null;
  onConsumePendingAdd?: () => void;
}

export const FollowUpCalendarScreen: React.FC<FollowUpCalendarScreenProps> = ({
  clients,
  onViewClientDetails,
  onNavigateToSettings,
  pendingAddForClient,
  onConsumePendingAdd
}) => {
  const customers = useMemo(() => clients.map(mapClientToFollowUp), [clients]);

  const [tasks, setTasks] = useState<FollowUpTask[]>(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
      return [];
    } catch {
      return [];
    }
  });

  const [view, setView] = useState<'calendar' | 'list' | 'customer'>('calendar');
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => toLocalISODate());
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(() => clients[0]?.id || '');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('الكل');

  // Task modal state
  const [taskModal, setTaskModal] = useState(false);
  const [editing, setEditing] = useState<FollowUpTask | null>(null);
  const [modalCustomerSearch, setModalCustomerSearch] = useState('');
  const [taskForm, setTaskForm] = useState({
    customerId: '',
    date: toLocalISODate(),
    time: '10:00',
    kind: 'اتصال هاتفي',
    notes: '',
    status: 'جديدة' as FollowUpStatus
  });

  // No-clients notice or delete confirmation modal
  const [confirmModal, setConfirmModal] = useState<{
    type: 'task' | 'clear_tasks' | 'no_clients';
    id?: string;
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error(e);
    }
  }, [tasks]);

  // Keep selectedCustomerId synced if clients list changes
  useEffect(() => {
    if (customers.length === 0) {
      if (selectedCustomerId) setSelectedCustomerId('');
    } else if (!customers.some((c) => c.id === selectedCustomerId)) {
      setSelectedCustomerId(customers[0].id);
    }
  }, [customers, selectedCustomerId]);

  const lastConsumedNonceRef = React.useRef<number | null>(null);

  useEffect(() => {
    if (!pendingAddForClient) return;
    if (lastConsumedNonceRef.current === pendingAddForClient.nonce) return;
    const target = customers.find((c) => c.id === pendingAddForClient.clientId);
    if (target) {
      lastConsumedNonceRef.current = pendingAddForClient.nonce;
      setView('calendar');
      setSelectedCustomerId(target.id);
      setEditing(null);
      setModalCustomerSearch('');
      setTaskForm({
        customerId: target.id,
        date: selectedDate || toLocalISODate(),
        time: '10:00',
        kind: 'اتصال هاتفي',
        notes: pendingAddForClient.notes || '',
        status: 'جديدة'
      });
      setTaskModal(true);
    }
    onConsumePendingAdd?.();
  }, [pendingAddForClient, customers, onConsumePendingAdd, selectedDate]);

  const customerMap = useMemo(() => {
    const map = new Map<string, MappedCustomer>();
    for (const c of customers) {
      map.set(c.id, c);
    }
    return map;
  }, [customers]);

  const getCustomer = (id: string) => customerMap.get(id);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (statusFilter !== 'الكل' && t.status !== statusFilter) return false;
        const c = customerMap.get(t.customerId);
        if (!q) return true;
        return (
          (c?.name.toLowerCase().includes(q) ?? false) ||
          (c?.phone.includes(q) ?? false) ||
          (c?.cif.toLowerCase().includes(q) ?? false) ||
          (c?.currentAccount.toLowerCase().includes(q) ?? false) ||
          (c?.business.toLowerCase().includes(q) ?? false) ||
          t.notes.toLowerCase().includes(q) ||
          t.kind.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [tasks, customerMap, search, statusFilter]);

  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
  const monthTasks = useMemo(
    () => filteredTasks.filter((t) => t.date.startsWith(monthPrefix)),
    [filteredTasks, monthPrefix]
  );

  const selectedDayTasks = useMemo(
    () => filteredTasks.filter((t) => t.date === selectedDate),
    [filteredTasks, selectedDate]
  );

  const customerTasks = useMemo(
    () =>
      filteredTasks
        .filter((t) => t.customerId === selectedCustomerId)
        .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
    [filteredTasks, selectedCustomerId]
  );

  const doneCount = useMemo(() => tasks.filter((t) => t.status === 'تمت').length, [tasks]);

  const modalFilteredCustomers = useMemo(() => {
    const q = modalCustomerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.cif.toLowerCase().includes(q) ||
        c.currentAccount.toLowerCase().includes(q)
    );
  }, [customers, modalCustomerSearch]);

  const openAddTask = (date = selectedDate, preferredCustomerId?: string) => {
    if (customers.length === 0) {
      setConfirmModal({
        type: 'no_clients',
        title: 'لا يوجد عملاء في المحفظة',
        message: 'يرجى استيراد بيانات العملاء من شاشة الإعدادات أو إضافة عميل أولاً قبل تسجيل متابعة.'
      });
      return;
    }
    setEditing(null);
    setModalCustomerSearch('');
    setTaskForm({
      customerId: preferredCustomerId || selectedCustomerId || customers[0].id,
      date,
      time: '10:00',
      kind: 'اتصال هاتفي',
      notes: '',
      status: 'جديدة'
    });
    setTaskModal(true);
  };

  const openEditTask = (t: FollowUpTask) => {
    setEditing(t);
    setModalCustomerSearch('');
    setTaskForm({
      customerId: t.customerId,
      date: t.date,
      time: t.time,
      kind: t.kind,
      notes: t.notes,
      status: t.status
    });
    setTaskModal(true);
  };

  const saveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.customerId) return;
    const nextTask: FollowUpTask = {
      ...taskForm,
      id: editing?.id || uid('T')
    };
    setTasks((old) =>
      editing ? old.map((x) => (x.id === nextTask.id ? nextTask : x)) : [...old, nextTask]
    );
    setSelectedDate(nextTask.date);
    const [y, m] = nextTask.date.split('-').map(Number);
    if (!Number.isNaN(y) && !Number.isNaN(m)) {
      setMonth(new Date(y, m - 1, 1));
    }
    setTaskModal(false);
  };

  const deleteTask = (id: string) => {
    setTasks((old) => old.filter((t) => t.id !== id));
    setConfirmModal(null);
  };

  const clearAllTasks = () => {
    setTasks([]);
    try {
      localStorage.removeItem(TASKS_STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
    setConfirmModal(null);
  };

  const changeTaskStatus = (id: string, status: FollowUpStatus) => {
    setTasks((old) => old.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const exportTasksBackup = () => {
    const payload = tasks.map((t) => {
      const c = getCustomer(t.customerId);
      return {
        ...t,
        customerName: c?.name || '',
        customerPhone: c?.phone || '',
        customerCif: c?.cif || c?.currentAccount || ''
      };
    });
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), tasks: payload }, null, 2)], {
      type: 'application/json'
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `followup-tasks-${toLocalISODate()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // Calendar grid math (Saturday-first)
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const firstDayOffset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 1) % 7;
  const todayISO = toLocalISODate();

  const activeCustomer = getCustomer(selectedCustomerId);

  const customerFields: [string, string][] = activeCustomer
    ? [
        ['قيمة القسط', activeCustomer.installment !== null ? `${activeCustomer.installment.toLocaleString()} ج.م` : '—'],
        ['عدد أيام التأخير', `${activeCustomer.daysLate} يوم`],
        ['تاريخ الاستحقاق', activeCustomer.dueDate || '—'],
        ['إجمالي المتأخرات', `${activeCustomer.totalOverdue.toLocaleString()} ج.م`],
        ['رصيد القرض', activeCustomer.loanBalance !== null ? `${activeCustomer.loanBalance.toLocaleString()} ج.م` : '—'],
        [
          'رصيد الحساب الجاري',
          activeCustomer.currentAccountBalance !== null
            ? `${activeCustomer.currentAccountBalance.toLocaleString()} ج.م`
            : '—'
        ],
        ['الحساب الجاري', activeCustomer.currentAccount || '—'],
        ['رقم الـ CIF', activeCustomer.cif || '—'],
        ['النشاط', activeCustomer.business || '—'],
        ['العنوان', activeCustomer.address || '—']
      ]
    : [];

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Header & Sub-navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#39266b] text-white flex items-center justify-center shrink-0 shadow-sm">
              <CalendarCheck size={22} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black text-slate-900">التقويم والمتابعات</h2>
              <p className="text-xs text-slate-500">
                مرتبط مباشرة ببيانات المحفظة ({customers.length} عميل مستورد/مسجل)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[210px] sm:w-64">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث بالاسم أو التليفون أو CIF..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pr-9 pl-8 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-[#39266b] focus:ring-2 focus:ring-[#39266b]/15 transition"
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

            <button
              type="button"
              onClick={exportTasksBackup}
              disabled={tasks.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs font-bold transition"
              title="تصدير نسخة احتياطية للمتابعات"
            >
              <Download size={15} />
              <span className="hidden sm:inline">نسخة احتياطية</span>
            </button>

            {tasks.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setConfirmModal({
                    type: 'clear_tasks',
                    title: 'حذف جميع المتابعات المسجلة؟',
                    message: `سيتم حذف كافة المهام والمتابعات (${tasks.length} مهمة) فقط، ولن تتأثر بيانات العملاء الأساسية.`
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition"
                title="مسح سجل المتابعات"
              >
                <Trash2 size={15} />
                <span className="hidden sm:inline">مسح المتابعات</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openAddTask()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39266b] hover:bg-[#2c1d54] text-white text-xs font-bold shadow-sm transition"
            >
              <Plus size={16} />
              إضافة متابعة
            </button>
          </div>
        </div>

        {/* Sub-view Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                view === 'calendar'
                  ? 'bg-[#39266b] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <CalendarDays size={15} />
              التقويم الشهري
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                view === 'list'
                  ? 'bg-[#39266b] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <List size={15} />
              الجدول اليومي ({filteredTasks.length})
            </button>
            <button
              type="button"
              onClick={() => setView('customer')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                view === 'customer'
                  ? 'bg-[#39266b] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <UserRound size={15} />
              سجل العملاء ({customers.length})
            </button>
          </div>

          {view !== 'customer' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {['الكل', ...TASK_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition border ${
                    statusFilter === st
                      ? 'bg-[#39266b]/10 text-[#39266b] border-[#39266b]/30'
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Empty Clients Banner if portfolio is empty */}
      {customers.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-900">لا يوجد عملاء مستوردون أو مسجلون حالياً</p>
              <p className="text-xs text-amber-700">
                تعتمد شاشة التقويم والمتابعات على بيانات العملاء المستوردة من إعدادات المحفظة الرئيسية.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateToSettings}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shrink-0"
          >
            <Settings size={15} />
            الذهاب إلى الإعدادات للاستيراد
          </button>
        </div>
      )}

      {/* CALENDAR VIEW */}
      {view === 'calendar' && (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-violet-100 text-[#39266b] flex items-center justify-center shrink-0">
                <CalendarDays size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">إجمالي المهام</p>
                <p className="text-xl font-black text-slate-900 font-mono">{tasks.length}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">تمت</p>
                <p className="text-xl font-black text-emerald-700 font-mono">{doneCount}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <CircleAlert size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">متبقية</p>
                <p className="text-xl font-black text-amber-700 font-mono">{tasks.length - doneCount}</p>
              </div>
            </div>
          </div>

          {/* Monthly Calendar Panel */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-base md:text-lg font-black text-slate-900">
                  {monthLabel(month.getFullYear(), month.getMonth())}
                </h3>
                <p className="text-xs text-slate-500">اختار يومًا لعرض المتابعات أو إضافة مهمة جديدة</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                    setSelectedDate(toLocalISODate(now));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  اليوم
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
              <div className="min-w-[640px]">
                {/* Weekday Header */}
                <div className="grid grid-cols-7 gap-2 mb-2 text-center">
                  {['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map((dayName) => (
                    <div
                      key={dayName}
                      className="py-2 text-xs font-bold text-slate-500 bg-slate-50 rounded-xl border border-slate-100"
                    >
                      {dayName}
                    </div>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: firstDayOffset }, (_, i) => (
                    <div key={'blank-' + i} className="min-h-[104px] rounded-xl bg-slate-50/50 border border-dashed border-slate-100" />
                  ))}

                  {days.map((d) => {
                    const dateISO = `${monthPrefix}-${String(d).padStart(2, '0')}`;
                    const dayTasks = monthTasks.filter((t) => t.date === dateISO);
                    const isSelected = dateISO === selectedDate;
                    const isToday = dateISO === todayISO;

                    return (
                      <button
                        type="button"
                        key={dateISO}
                        onClick={() => setSelectedDate(dateISO)}
                        className={`min-h-[104px] p-2 rounded-xl border text-right flex flex-col items-stretch justify-start gap-1 transition-all ${
                          isSelected
                            ? 'border-[#39266b] bg-[#39266b]/[0.04] ring-2 ring-[#39266b]/20 shadow-sm'
                            : isToday
                            ? 'border-blue-300 bg-blue-50/30 hover:border-blue-400'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 w-full">
                          <span
                            className={`text-xs font-black w-6 h-6 rounded-lg flex items-center justify-center ${
                              isSelected
                                ? 'bg-[#39266b] text-white'
                                : isToday
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-700'
                            }`}
                          >
                            {d}
                          </span>
                          {dayTasks.length > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                              {dayTasks.length} {dayTasks.length === 1 ? 'مهمة' : 'مهام'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-1 w-full mt-1">
                          {dayTasks.slice(0, 2).map((t) => (
                            <span
                              key={t.id}
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border truncate text-right ${calendarChipStyles(
                                t.status
                              )}`}
                            >
                              {getCustomer(t.customerId)?.name || 'عميل'} · {t.kind}
                            </span>
                          ))}
                          {dayTasks.length > 2 && (
                            <span className="text-[10px] font-bold text-[#39266b] px-1">
                              +{dayTasks.length - 2} أخرى
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Selected Day Tasks Panel */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base md:text-lg font-black text-slate-900">{fmtArabicDate(selectedDate)}</h3>
                <p className="text-xs text-slate-500">{selectedDayTasks.length} متابعة في هذا اليوم</p>
              </div>
              <button
                type="button"
                onClick={() => openAddTask(selectedDate)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-[#39266b] border border-violet-200 text-xs font-bold transition"
              >
                <Plus size={16} />
                أضف مهمة لهذا اليوم
              </button>
            </div>

            <TaskTable
              tasks={selectedDayTasks}
              getCustomer={getCustomer}
              onEdit={openEditTask}
              onDelete={(id) =>
                setConfirmModal({
                  type: 'task',
                  id,
                  title: 'حذف المتابعة؟',
                  message: 'هل أنت متأكد من حذف هذه المتابعة نهائيًا؟'
                })
              }
              onStatus={changeTaskStatus}
              onSelectCustomer={(id) => {
                setSelectedCustomerId(id);
                setView('customer');
              }}
            />
          </section>
        </>
      )}

      {/* LIST VIEW */}
      {view === 'list' && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base md:text-lg font-black text-slate-900">كل المتابعات</h3>
              <p className="text-xs text-slate-500">مرتبة حسب التاريخ والساعة</p>
            </div>
            <button
              type="button"
              onClick={() => openAddTask()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-[#39266b] border border-violet-200 text-xs font-bold transition"
            >
              <Plus size={16} />
              إضافة مهمة
            </button>
          </div>

          <TaskTable
            tasks={filteredTasks}
            getCustomer={getCustomer}
            onEdit={openEditTask}
            onDelete={(id) =>
              setConfirmModal({
                type: 'task',
                id,
                title: 'حذف المتابعة؟',
                message: 'هل أنت متأكد من حذف هذه المتابعة نهائيًا؟'
              })
            }
            onStatus={changeTaskStatus}
            onSelectCustomer={(id) => {
              setSelectedCustomerId(id);
              setView('customer');
            }}
          />
        </section>
      )}

      {/* CUSTOMER PROFILE & TIMELINE VIEW */}
      {view === 'customer' && (
        <>
          {activeCustomer ? (
            <>
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6 space-y-6">
                {/* Customer Selector Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-4 border-b border-slate-100">
                  <label className="text-xs font-bold text-slate-600 shrink-0">اختيار العميل من المحفظة:</label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#39266b]"
                  >
                    {customers.map((c) => (
                      <option value={c.id} key={c.id}>
                        {c.name} {c.phone ? `— ${c.phone}` : ''} {c.cif ? `(CIF: ${c.cif})` : c.currentAccount ? `(${c.currentAccount})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Customer Hero */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#39266b]/10 text-[#39266b] flex items-center justify-center shrink-0">
                      <UserRound size={28} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-black text-slate-900">{activeCustomer.name}</h3>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                            activeCustomer.daysLate > 0
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {activeCustomer.daysLate > 0 ? `متأخر ${activeCustomer.daysLate} يوم` : 'منتظم'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 font-medium">
                        <span dir="ltr" className="font-mono">{activeCustomer.phone || 'بدون هاتف'}</span>
                        {activeCustomer.cif ? ` · CIF: ${activeCustomer.cif}` : ''}
                        {activeCustomer.business ? ` · ${activeCustomer.business}` : ''}
                      </p>
                      <p className="text-xs text-slate-400">{activeCustomer.address || 'العنوان غير مسجل'}</p>
                      {activeCustomer.notes && (
                        <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 mt-1">
                          <span className="font-bold">ملاحظات العميل: </span>
                          {activeCustomer.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activeCustomer.phone && (
                      <>
                        <a
                          href={`https://wa.me/${getCleanPhone(activeCustomer.phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1faa53] text-white text-xs font-bold transition shadow-sm"
                        >
                          <MessageCircle size={15} /> واتساب
                        </a>
                        <a
                          href={`tel:${activeCustomer.phone}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition"
                        >
                          <Phone size={15} /> اتصال
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onViewClientDetails(activeCustomer.raw)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                    >
                      <ExternalLink size={14} /> بطاقة العميل الكاملة
                    </button>
                    <button
                      type="button"
                      onClick={() => openAddTask(selectedDate, activeCustomer.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39266b] hover:bg-[#2c1d54] text-white text-xs font-bold transition shadow-sm"
                    >
                      <Plus size={16} /> متابعة جديدة
                    </button>
                  </div>
                </div>

                {/* Customer Fields Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {customerFields.map(([label, value]) => (
                    <div
                      key={label}
                      className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col gap-1"
                    >
                      <span className="text-[11px] font-medium text-slate-400">{label}</span>
                      <span className="text-xs font-bold text-slate-800 break-words">{value}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Customer Timeline */}
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h3 className="text-base md:text-lg font-black text-slate-900">سجل المتابعات</h3>
                    <p className="text-xs text-slate-500">{customerTasks.length} متابعة محفوظة لهذا العميل</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddTask(selectedDate, activeCustomer.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-[#39266b] border border-violet-200 text-xs font-bold transition"
                  >
                    <Plus size={15} /> إضافة متابعة للعميل
                  </button>
                </div>

                {customerTasks.length === 0 ? (
                  <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400">
                    <CalendarDays size={36} className="text-slate-300" />
                    <p className="text-sm font-bold text-slate-600">لا توجد متابعات مسجلة لهذا العميل حتى الآن</p>
                    <p className="text-xs">يمكنك تسجيل أول متابعة له بالضغط على الزر بالأعلى.</p>
                  </div>
                ) : (
                  <div className="space-y-4 relative before:content-[''] before:absolute before:top-2 before:bottom-2 before:right-3.5 before:w-0.5 before:bg-slate-200">
                    {customerTasks.map((t) => (
                      <div key={t.id} className="relative pr-10">
                        <div className="w-3.5 h-3.5 rounded-full bg-[#39266b] border-2 border-white shadow-sm absolute right-2 top-3" />
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-black text-slate-800">{fmtArabicDate(t.date)}</span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${statusBadgeStyles(
                                t.status
                              )}`}
                            >
                              {t.status}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-[#39266b] flex items-center gap-1.5">
                            <Clock size={13} />
                            {t.kind} · {t.time}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {t.notes || 'لا توجد ملاحظات'}
                          </p>
                          <div className="flex items-center gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() => openEditTask(t)}
                              className="text-xs font-bold text-blue-600 hover:text-blue-800 transition"
                            >
                              تعديل المتابعة
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmModal({
                                  type: 'task',
                                  id: t.id,
                                  title: 'حذف المتابعة؟',
                                  message: 'هل تريد حذف هذه المتابعة من سجل العميل؟'
                                })
                              }
                              className="text-xs font-bold text-red-600 hover:text-red-800 transition"
                            >
                              حذف
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center flex flex-col items-center justify-center gap-3">
              <UserRound size={40} className="text-slate-300" />
              <h3 className="text-base font-black text-slate-800">لا يوجد عملاء في المحفظة حالياً</h3>
              <p className="text-xs text-slate-500 max-w-md">
                يعتمد سجل المتابعات على العملاء المستوردين أو المسجلين في المحفظة الرئيسية. قم باستيراد ملف Excel من شاشة الإعدادات.
              </p>
              <button
                type="button"
                onClick={onNavigateToSettings}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#39266b] hover:bg-[#2c1d54] text-white text-xs font-bold transition"
              >
                <Settings size={16} />
                الذهاب إلى إعدادات المحفظة
              </button>
            </div>
          )}
        </>
      )}

      {/* ADD / EDIT TASK MODAL */}
      {taskModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setTaskModal(false);
          }}
        >
          <form
            onSubmit={saveTask}
            className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-xl border border-slate-200 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editing ? 'تعديل المتابعة' : 'إضافة متابعة جديدة'}
                </h3>
                <p className="text-xs text-slate-500">تسجيل متابعة مرتبطة بعميل من المحفظة الأساسية</p>
              </div>
              <button
                type="button"
                onClick={() => setTaskModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-bold text-slate-700">العميل</label>
                {customers.length > 10 && (
                  <input
                    type="text"
                    value={modalCustomerSearch}
                    onChange={(e) => setModalCustomerSearch(e.target.value)}
                    placeholder="تصفية سريعة لقائمة العملاء بالاسم أو الهاتف..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs outline-none focus:border-[#39266b]"
                  />
                )}
                <select
                  required
                  value={taskForm.customerId}
                  onChange={(e) => setTaskForm({ ...taskForm, customerId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#39266b]"
                >
                  {modalFilteredCustomers.length === 0 ? (
                    <option value="">لا توجد نتائج مطابقة للبحث</option>
                  ) : (
                    modalFilteredCustomers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.phone ? `— ${c.phone}` : ''} {c.cif ? `(CIF: ${c.cif})` : ''}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">تاريخ المتابعة</label>
                <input
                  type="date"
                  required
                  value={taskForm.date}
                  onChange={(e) => setTaskForm({ ...taskForm, date: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#39266b]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">الساعة</label>
                <input
                  type="time"
                  required
                  value={taskForm.time}
                  onChange={(e) => setTaskForm({ ...taskForm, time: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#39266b]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">نوع المهمة</label>
                <select
                  value={taskForm.kind}
                  onChange={(e) => setTaskForm({ ...taskForm, kind: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#39266b]"
                >
                  {TASK_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">حالة المهمة</label>
                <select
                  value={taskForm.status}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, status: e.target.value as FollowUpStatus })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#39266b]"
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">ملاحظات المتابعة</label>
                <textarea
                  rows={4}
                  value={taskForm.notes}
                  onChange={(e) => setTaskForm({ ...taskForm, notes: e.target.value })}
                  placeholder="اكتب المطلوب أو نتيجة المتابعة..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 outline-none focus:border-[#39266b] resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setTaskModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#39266b] hover:bg-[#2c1d54] text-white text-xs font-bold shadow-sm transition"
              >
                <Save size={15} />
                حفظ المتابعة
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRMATION / NOTICE MODAL */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConfirmModal(null);
          }}
        >
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl border border-slate-200 space-y-5">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  confirmModal.type === 'no_clients'
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3
                  className={`text-base font-black ${
                    confirmModal.type === 'no_clients' ? 'text-slate-900' : 'text-red-700'
                  }`}
                >
                  {confirmModal.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{confirmModal.message}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                {confirmModal.type === 'no_clients' ? 'إغلاق' : 'تراجع'}
              </button>
              {confirmModal.type === 'no_clients' ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmModal(null);
                    onNavigateToSettings();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#39266b] hover:bg-[#2c1d54] text-white text-xs font-bold transition"
                >
                  الذهاب للإعدادات
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (confirmModal.type === 'task' && confirmModal.id) {
                      deleteTask(confirmModal.id);
                    } else if (confirmModal.type === 'clear_tasks') {
                      clearAllTasks();
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition"
                >
                  {confirmModal.type === 'clear_tasks' ? 'تأكيد مسح المتابعات' : 'تأكيد الحذف'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface TaskTableProps {
  tasks: FollowUpTask[];
  getCustomer: (id: string) => MappedCustomer | undefined;
  onEdit: (t: FollowUpTask) => void;
  onDelete: (id: string) => void;
  onStatus: (id: string, s: FollowUpStatus) => void;
  onSelectCustomer: (id: string) => void;
}

const TaskTable: React.FC<TaskTableProps> = ({
  tasks,
  getCustomer,
  onEdit,
  onDelete,
  onStatus,
  onSelectCustomer
}) => {
  if (!tasks.length) {
    return (
      <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400">
        <CalendarDays size={36} className="text-slate-300" />
        <p className="text-sm font-bold text-slate-600">لا توجد مهام في هذا العرض</p>
        <p className="text-xs">يمكنك إضافة متابعة جديدة من الزر بالأعلى.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500">
            <th className="py-3 px-4">التاريخ والوقت</th>
            <th className="py-3 px-4">العميل</th>
            <th className="py-3 px-4">نوع المهمة</th>
            <th className="py-3 px-4">الملاحظات</th>
            <th className="py-3 px-4">الحالة</th>
            <th className="py-3 px-4">إجراء</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs">
          {tasks.map((t) => {
            const cust = getCustomer(t.customerId);
            return (
              <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4 whitespace-nowrap">
                  <div className="font-bold text-slate-800 font-mono">{t.date}</div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 mt-0.5">
                    <Clock size={11} /> {t.time}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => onSelectCustomer(t.customerId)}
                    className="font-bold text-[#39266b] hover:underline text-right block"
                  >
                    {cust?.name || 'عميل غير موجود بالمحفظة الحالية'}
                  </button>
                  {cust?.phone && (
                    <div dir="ltr" className="text-[11px] text-slate-500 font-mono w-fit">
                      {cust.phone}
                    </div>
                  )}
                  {(cust?.cif || cust?.currentAccount) && (
                    <div className="text-[10px] text-slate-400">
                      {cust.cif ? `CIF: ${cust.cif}` : `حساب: ${cust.currentAccount}`}
                    </div>
                  )}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <span className="font-semibold text-slate-700">{t.kind}</span>
                </td>
                <td className="py-3 px-4 max-w-[260px] text-slate-600">{t.notes || '—'}</td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <select
                    value={t.status}
                    onChange={(e) => onStatus(t.id, e.target.value as FollowUpStatus)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border outline-none cursor-pointer ${statusBadgeStyles(
                      t.status
                    )}`}
                  >
                    {TASK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(t)}
                      className="text-xs font-bold text-blue-600 hover:text-blue-800 transition"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(t.id)}
                      title="حذف المتابعة"
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
