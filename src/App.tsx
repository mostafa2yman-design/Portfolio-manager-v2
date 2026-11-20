import React, { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, Users, PlusCircle, CalendarCheck, CalendarDays, CalendarRange, CalendarPlus, Activity, 
  Search, X, AlertTriangle, CheckCircle, Clock, ChevronLeft, MapPin, Database, Upload, Briefcase, PhoneCall, Settings, Trash2, Edit, Map, PieChart, Download, FileSpreadsheet, Sparkles, Loader2, TrendingUp, Sun, Moon
} from 'lucide-react';
const AdvancedAnalyticsScreen = lazy(() => import('./components/AdvancedAnalyticsScreen').then(module => ({ default: module.AdvancedAnalyticsScreen })));
const FollowUpCalendarScreen = lazy(() => import('./components/FollowUpCalendarScreen').then(module => ({ default: module.FollowUpCalendarScreen })));
const InstallmentCalendarScreen = lazy(() => import('./components/InstallmentCalendarScreen').then(module => ({ default: module.InstallmentCalendarScreen })));

const PORTFOLIO_PRODUCT_GROUPS = [
  { id: 'official', label: 'منتجات رسمي', codes: ['960', '956', '٩٦٠', '٩٥٦'] },
  { id: 'unofficial', label: 'منتجات غير رسمي', codes: ['985', '784', '900', '٩٨٥', '٧٨٤', '٩٠٠'] },
  { id: 'transportation', label: 'وسائل نقل', codes: ['705', '٧٠٥'] },
  { id: 'buy_transportation', label: 'شراء وسائل نقل', codes: ['978', '979', '٩٧٨', '٩٧٩'] },
];

// --- Client Name Helper ---
const ClientName = ({ client, className = "text-sm font-bold text-slate-800", onClick }: { client: any, className?: string, onClick?: (e: React.MouseEvent) => void }) => (
  <span 
    className={`${className} ${onClick ? 'cursor-pointer hover:text-blue-600 hover:underline transition-colors block w-fit' : ''}`}
    onClick={onClick}
  >
    {client.name}
    {client.clientType === 'مستورد' && <span className="mr-2 text-[10px] bg-blue-100 text-blue-700 px-1 rounded no-underline">مستورد</span>}
  </span>
);

const LeadCard: React.FC<{ lead: any, onUpdateNotes: (id: string, notes: string) => void, onCompleteFeedback: (id: string, notes: string) => void, onScheduleFollowUp: (lead: any, notes: string) => void, onDelete: (id: string) => void }> = ({ lead, onUpdateNotes, onCompleteFeedback, onScheduleFollowUp, onDelete }) => {
  const [localNotes, setLocalNotes] = useState(lead.notes || '');

  const handleUpdate = () => {
    onUpdateNotes(lead.id, localNotes);
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col group">
      <div className="mb-4">
        <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-2">
          <h3 className="font-black text-slate-900 group-hover:text-blue-700 transition-colors text-base">{lead.name}</h3>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center text-green-700 shrink-0 shadow-sm">
              <PhoneCall size={14} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mb-1">رقم التليفون</p>
              <span dir="ltr" className="font-mono text-sm font-black text-slate-700">{lead.phone || 'غير متاح'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 shrink-0 shadow-sm">
              <Briefcase size={14} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mb-1">جهة العمل</p>
              <span className="text-xs font-bold text-slate-700 block truncate">{lead.business || 'غير متاح'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 shrink-0 shadow-sm">
              <MapPin size={14} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mb-1">العنوان</p>
              <span className="text-xs font-bold text-slate-700 block truncate" title={lead.address}>{lead.address || 'غير متاح'}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-2 text-xs">
        <div className="flex justify-between items-center mb-1">
          <label className="text-slate-400 font-bold">فيد باك / ملاحظات المتابعة:</label>
          <button 
            onClick={handleUpdate} 
            className={`text-[10px] font-bold px-2 py-0.5 rounded transition ${localNotes !== (lead.notes || '') ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400'}`}
          >
            تحديث
          </button>
        </div>
        <textarea 
          className="w-full bg-slate-50 border border-slate-100 rounded-lg p-2 text-slate-700 outline-none focus:ring-1 focus:ring-blue-200 resize-none h-20 text-[11px]" 
          placeholder="سجل نتائج التواصل هنا..."
          value={localNotes}
          onChange={(e) => setLocalNotes(e.target.value)}
        />
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
        <button
          onClick={() => onScheduleFollowUp(lead, localNotes)}
          className="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-700 py-2 rounded-xl flex items-center justify-center gap-2 font-bold text-[10px] transition"
        >
          <CalendarPlus size={14} /> متابعة بالتقويم
        </button>
        <button
          onClick={() => {
            if (!localNotes.trim()) {
              alert('اكتب الفيدباك أولاً لحفظه كمهمة منجزة.');
              return;
            }
            onCompleteFeedback(lead.id, localNotes.trim());
          }}
          className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-2 rounded-xl flex items-center justify-center gap-2 font-bold text-[10px] transition"
        >
          <CheckCircle size={14} /> حفظ كمهمة منجزة
        </button>
      </div>
      {Array.isArray(lead.completedFeedback) && lead.completedFeedback.length > 0 && (
        <p className="mt-2 text-[10px] text-emerald-700 font-bold">مهام فيدباك منجزة: {lead.completedFeedback.length}</p>
      )}

      <div className="mt-2 pt-2 border-t border-slate-100 flex gap-2">
        <a href={`tel:${lead.phone}`} className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 py-2 rounded-xl flex items-center justify-center gap-2 font-bold text-[10px] transition">
          <PhoneCall size={14} /> إتصال
        </a>
        <a 
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.address || '')}`} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-xl flex items-center justify-center gap-2 font-bold text-[10px] transition"
        >
          <MapPin size={14} /> موقع
        </a>
        <button 
          onClick={() => onDelete(lead.id)} 
          className="px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

const getClientDelay = (client: any) => { 
  return Number(client.delayDays ?? client.legacyDelayDays ?? 0); 
};

const getClientStatus = (client: any) => { return getClientDelay(client) > 0 ? 'متأخر' : 'منتظم'; };

const getArrearsAmount = (client: any) => {
  const baseArrears = Number(client.arrearsAmount || client.legacyArrearsAmount || 0);
  const collected = Number(client.collectedArrears || 0);

  // If this is an imported client, we strictly follow (Imported Arrears) - (Collected in App)
  if (client.clientType === 'مستورد') {
    return Number(Math.max(0, baseArrears - collected).toFixed(2));
  }

  // For manual clients, we can still use the calculation logic if no explicit arrearsAmount is set
  if (client.arrearsAmount !== undefined && client.arrearsAmount !== null && client.arrearsAmount > 0) {
    return Number(Math.max(0, baseArrears - collected).toFixed(2));
  }

  const delay = getClientDelay(client);
  if (delay === 0) return 0;
  const lateInstallmentsCount = Math.floor((delay - 1) / 30) + 1;
  const totalDue = lateInstallmentsCount * Number(client.installment || 0);
  const remaining = totalDue - collected;
  return Number(Math.max(0, remaining).toFixed(2));
};

const calculateRiskScore = (client: any) => {
  let score = 0;
  const delayDays = getClientDelay(client);
  const status = getClientStatus(client);
  if (status === 'متأخر') score += 50;
  if (delayDays > 0) score += Math.min(30, delayDays);
  if (client.clientType === 'جديد') score += 10;
  const arrears = getArrearsAmount(client);
  if (arrears > 0) score += 20;
  
  const finalScore = Math.min(100, score);
  let level = 'آمن';
  let color = 'text-green-700';
  let bg = 'bg-green-100';

  if (finalScore >= 80) {
    level = 'خطر مرتفع جداً';
    color = 'text-red-700';
    bg = 'bg-red-100';
  } else if (finalScore >= 50) {
    level = 'خطر متوسط';
    color = 'text-orange-700';
    bg = 'bg-orange-100';
  } else if (finalScore >= 30) {
    level = 'خطر منخفض';
    color = 'text-yellow-700';
    bg = 'bg-yellow-100';
  }

  return { score: finalScore, level, color, bg };
};

const checkRenewalCandidate = (client: any, option: string) => { 
  if (getClientStatus(client) !== 'منتظم') return false;
  if (!client.disbursalDate || !client.duration) return false;
  
  const dDate = new Date(client.disbursalDate);
  if (isNaN(dDate.getTime())) return false;
  
  const durationMonths = Number(client.duration);
  if (isNaN(durationMonths) || durationMonths <= 0) return false;

  const now = new Date();
  const diffTime = now.getTime() - dDate.getTime();
  const diffMonths = diffTime / (1000 * 60 * 60 * 24 * 30.44); // approximate months
  
  if (option === '6_months') {
     return diffMonths >= 6;
  }
  if (option === '9_months') {
     return diffMonths >= 9;
  }
  
  return diffMonths > (durationMonths / 2);
};

const SwipeableTaskCard = ({ client, onComplete, onShowDetails, onScheduleFollowUp, type }: { client: any, onComplete: (c: any) => void, onShowDetails: (c: any) => void, onScheduleFollowUp: (c: any) => void, type: 'late' | 'upcoming' | 'regular', key?: any }) => {
  const isShowingRegular = type === 'regular' || (type === 'late' && getClientStatus(client) === 'منتظم');
  const delay = getClientDelay(client);

  return (
    <div className="relative overflow-hidden rounded-xl bg-green-600">
      <div className="absolute inset-0 flex items-center justify-start pr-6 text-white font-black text-xs select-none">
        <div className="flex items-center gap-2">
          <CheckCircle size={20} />
          <span>إتمام المهمة</span>
        </div>
      </div>
      <motion.div
         drag="x"
         dragDirectionLock
         dragConstraints={{ left: 0, right: 0 }}
         dragElastic={{ left: 0, right: 0.7 }}
         onDragEnd={(_, info) => {
           if (info.offset.x > 100) {
             onComplete(client);
           }
         }}
         whileTap={{ cursor: 'grabbing' }}
         className={`relative z-10 p-3 rounded-xl border transition-shadow cursor-grab active:cursor-grabbing hover:shadow-md ${
           type === 'late' ? (isShowingRegular ? 'bg-green-50/40 border-green-100/50' : 'bg-red-50 border-red-100/50') :
           type === 'upcoming' ? 'bg-slate-50 border-slate-100' :
           'bg-green-50/40 border-green-100/50 hover:bg-green-50'
         }`}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-xs uppercase italic ${
            type === 'upcoming' ? 'bg-blue-50 text-blue-600' :
            (isShowingRegular ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600')
          }`}>
            {type === 'upcoming' ? '📅' : (isShowingRegular ? 'R' : '!')}
          </div>
          <div className="min-w-0 flex-1">
            <ClientName client={client} className={`text-xs font-bold truncate ${isShowingRegular ? 'text-green-900' : (type === 'upcoming' ? 'text-slate-800' : 'text-red-900')}`} onClick={(e) => { e.stopPropagation(); onShowDetails(client); }} />
            <div className="flex justify-between items-center mt-0.5">
              <span className={`text-[9px] font-bold whitespace-nowrap ${isShowingRegular ? 'text-green-700' : (type === 'upcoming' ? 'text-slate-600' : 'text-red-700')}`}>قسط: {Number(client.installment || 0).toLocaleString()} ج</span>
              {type === 'late' && !isShowingRegular && <span className="text-[9px] text-red-500 font-mono">تأخير: {delay} يوم</span>}
              {type === 'upcoming' && <span className="text-[9px] text-blue-500 font-mono font-bold">يوم: {client.endDate}</span>}
              {type === 'regular' && <span className="text-[8px] bg-green-100 text-green-700 px-1 rounded font-bold">{client.productCode}</span>}
            </div>
          </div>
        </div>
        
        <div className="flex gap-1.5">
          {type === 'upcoming' ? (
            <a href={`https://wa.me/${client.phone}`} target="_blank" rel="noreferrer" className="flex-1 text-center py-1 bg-white border border-blue-50 rounded text-green-600 font-bold text-[10px] shadow-sm">واتساب</a>
          ) : (
            <a href={`tel:${client.phone}`} className={`flex-1 text-center py-1 bg-white border rounded font-bold text-[10px] shadow-sm ${isShowingRegular ? 'border-green-100 text-green-600' : 'border-red-100 text-red-600'}`}>اتصال</a>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onScheduleFollowUp(client);
            }}
            className="flex-[1.3] py-1 px-1.5 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded text-[#39266b] font-bold text-[10px] shadow-sm flex items-center justify-center gap-1 whitespace-nowrap transition"
            title="إضافة مهمة للعميل على التقويم"
          >
            <CalendarPlus size={11} /> مهمة بالتقويم
          </button>
          <button onClick={() => onComplete(client)} className={`flex-1 py-1 rounded text-white font-bold text-[10px] shadow-sm flex items-center justify-center gap-1 ${
            type === 'upcoming' ? 'bg-blue-600' : 'bg-green-600'
          }`}>
            <CheckCircle size={10} /> تم
          </button>
        </div>
        {type === 'regular' && (
           <div className="mt-2 pt-2 border-t border-green-100/30 flex justify-between items-center">
              <span className="text-[9px] text-green-700 font-bold">القسط: {Number(client.installment || 0).toLocaleString()} ج</span>
              <span className="text-[9px] text-slate-400 font-mono text-[8px]">رصيد: {Number(client.currentLoanBalance || 0).toLocaleString()} ج</span>
           </div>
        )}
      </motion.div>
    </div>
  );
};

const TasksScreen = ({ clients, completedTasks, setCompletedTasks, setViewingClientDetails, onScheduleFollowUp }: { clients: any[], completedTasks: any[], setCompletedTasks: (tasks: any[]) => void, setViewingClientDetails: (client: any) => void, onScheduleFollowUp: (client: any) => void }) => {
  const [lateFilter, setLateFilter] = React.useState('');
  const [nameSearch, setNameSearch] = React.useState('');
  
  // الحصول على معرفات العملاء الذين تمت متابعتهم اليوم
  const completedTodayIds = completedTasks
    .filter(t => new Date(t.date).toDateString() === new Date().toDateString())
    .map(t => t.clientId);

  const normalizedQuery = nameSearch.trim().toLowerCase();
  const searchableClients = normalizedQuery
    ? clients.filter(c => String(c.name || '').toLowerCase().includes(normalizedQuery))
    : clients;

  const upcoming = searchableClients.filter(c => {
    if (completedTodayIds.includes(c.id)) return false;
    if (!c.disbursalDate) return false;
    const today = new Date();
    today.setHours(0,0,0,0);
    const dDate = new Date(c.disbursalDate);
    
    const nextDue = new Date(today.getFullYear(), today.getMonth(), dDate.getDate());
    if (nextDue < today) {
       nextDue.setMonth(nextDue.getMonth() + 1);
    }
    const daysToNextDue = Math.ceil((nextDue.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysToNextDue >= 2 && daysToNextDue <= 8 && getClientStatus(c) !== 'متأخر';
  });

  const filteredTasks = searchableClients.filter(c => {
    if (completedTodayIds.includes(c.id)) return false;
    
    if (lateFilter === 'regular') {
      return getClientStatus(c) === 'منتظم' && !upcoming.some(u => u.id === c.id);
    }

    if (getClientStatus(c) !== 'متأخر') return false;
    const delay = getClientDelay(c);
    
    if (lateFilter === '1_2') return delay >= 1 && delay <= 2;
    if (lateFilter === '3_30') return delay >= 3 && delay <= 30;
    if (lateFilter === '31_60') return delay >= 31 && delay <= 60;
    if (lateFilter === '61_90') return delay >= 61 && delay <= 90;
    if (lateFilter === '90+') return delay > 90;
    
    return true;
  });

  const isShowingRegular = lateFilter === 'regular';

  const regular = searchableClients.filter(c => 
    getClientStatus(c) === 'منتظم' && 
    !upcoming.some(u => u.id === c.id) &&
    !completedTodayIds.includes(c.id)
  );

  const late = searchableClients.filter(c => {
    if (completedTodayIds.includes(c.id)) return false;
    return getClientStatus(c) === 'متأخر';
  });

  const totalLateBalance = late.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
  const displayedValue = filteredTasks.reduce((acc, curr) => acc + Number(curr.installment || 0), 0);
  const displayedBalance = filteredTasks.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
  const totalUpcomingBalance = upcoming.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
  const totalRegularBalance = regular.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);

  const [completingTask, setCompletingTask] = React.useState<any>(null);
  const [taskNotes, setTaskNotes] = React.useState('');

  const handleCompleteTask = () => {
    if (!completingTask) return;

    // تحديد التصنيف التفصيلي عند الإتمام
    let category = 'منتظمين';
    const status = getClientStatus(completingTask);
    const delay = getClientDelay(completingTask);
    
    if (status === 'متأخر') {
      if (delay >= 1 && delay <= 2) category = 'متأخر (1-2 يوم)';
      else if (delay >= 3 && delay <= 30) category = 'متأخر (3-30 يوم)';
      else if (delay >= 31 && delay <= 60) category = 'متأخر (31-60 يوم)';
      else if (delay >= 61 && delay <= 90) category = 'متأخر (61-90 يوم)';
      else category = 'متأخر (+90 يوم)';
    }

    const newTask = {
      id: Date.now().toString(),
      clientId: completingTask.id,
      clientName: completingTask.name,
      notes: taskNotes,
      date: new Date().toISOString(),
      installment: completingTask.installment,
      type: status === 'متأخر' ? 'متأخر' : 'مستحق',
      category: category
    };
    setCompletedTasks([newTask, ...completedTasks]);
    setCompletingTask(null);
    setTaskNotes('');
  };

  return (
    <div className="flex flex-col gap-6 relative">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-800 text-white p-3 rounded-2xl shadow-sm border border-slate-700">
           <p className="text-[10px] opacity-60 font-bold mb-1">إجمالي رصيد المتابعة</p>
           <p className="text-sm font-black font-mono">{(totalLateBalance + totalUpcomingBalance + totalRegularBalance).toLocaleString()} ج</p>
        </div>
        <div className="bg-red-600 text-white p-3 rounded-2xl shadow-sm">
           <p className="text-[10px] opacity-80 font-bold mb-1">رصيد المتأخرات</p>
           <p className="text-sm font-black font-mono">{totalLateBalance.toLocaleString()} ج</p>
        </div>
        <div className="bg-blue-600 text-white p-3 rounded-2xl shadow-sm">
           <p className="text-[10px] opacity-80 font-bold mb-1">رصيد المستحقات</p>
           <p className="text-sm font-black font-mono">{totalUpcomingBalance.toLocaleString()} ج</p>
        </div>
        <div className="bg-green-600 text-white p-3 rounded-2xl shadow-sm">
           <p className="text-[10px] opacity-80 font-bold mb-1">رصيد المنتظمين</p>
           <p className="text-sm font-black font-mono">{totalRegularBalance.toLocaleString()} ج</p>
        </div>
      </div>

      {/* Name Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={nameSearch}
            onChange={(e) => setNameSearch(e.target.value)}
            placeholder="البحث باسم العميل..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pr-9 pl-9 text-sm text-slate-800 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
          />
          {nameSearch && (
            <button
              type="button"
              onClick={() => setNameSearch('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
              title="مسح البحث"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-5 flex flex-col">
          <div className="mb-4 space-y-3">
            <div className="flex justify-between items-start">
              <h2 className={`text-sm md:text-base font-bold flex items-center gap-2 ${isShowingRegular ? 'text-green-700' : 'text-red-700'}`}>
                {isShowingRegular ? <CheckCircle size={18}/> : <AlertTriangle size={18}/>} 
                {isShowingRegular ? 'منتظمون' : 'متأخرات'}
              </h2>
              <div className="text-left">
                <div className={`px-2 py-0.5 rounded text-[10px] font-bold mb-1 leading-tight text-center ${isShowingRegular ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {filteredTasks.length} عميل
                </div>
                <p className="text-[10px] text-slate-500 font-mono">أقساط: {displayedValue.toLocaleString()} ج</p>
                <p className={`text-[10px] font-black font-mono ${isShowingRegular ? 'text-green-600' : 'text-red-600'}`}>رصيد: {displayedBalance.toLocaleString()} ج</p>
              </div>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <select 
                className={`w-full border rounded-lg py-1 px-3 text-[10px] font-bold outline-none transition-colors ${isShowingRegular ? 'bg-green-50 border-green-200 focus:ring-green-200' : 'bg-slate-50 border-slate-200 focus:ring-red-200'}`}
                value={lateFilter}
                onChange={(e) => setLateFilter(e.target.value)}
              >
                <option value="">كل المتأخرات</option>
                <option value="1_2">1-2 أيام</option>
                <option value="3_30">3-30 يوم</option>
                <option value="31_60">31-60 يوم</option>
                <option value="61_90">61-90 يوم</option>
                <option value="90+">+90 يوم</option>
                <option value="regular">العملاء المنتظمين</option>
              </select>
            </div>
          </div>
          <div className="space-y-3 flex-1 md:pr-2">
            {filteredTasks.length === 0 ? <p className="text-slate-400 text-sm italic">لا يوجد عملاء في هذا الفلتر.</p> : 
              filteredTasks.map((c: any) => (
                <SwipeableTaskCard 
                  key={c.id} 
                  client={c} 
                  onComplete={setCompletingTask} 
                  onShowDetails={setViewingClientDetails} 
                  onScheduleFollowUp={onScheduleFollowUp}
                  type="late" 
                />
              ))
            }
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-5 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-sm md:text-base font-bold text-blue-800 flex items-center gap-2"><Clock size={18}/> مستحقات (7أيام)</h2>
            <div className="text-left">
              <div className="bg-blue-50 px-2 py-0.5 rounded text-[10px] font-bold text-blue-700 mb-1 leading-tight text-center">
                {upcoming.length} عميل
              </div>
              <p className="text-[10px] text-slate-500 font-mono">أقساط: {upcoming.reduce((acc, curr) => acc + Number(curr.installment || 0), 0).toLocaleString()} ج</p>
              <p className="text-[10px] text-blue-600 font-black font-mono">رصيد: {totalUpcomingBalance.toLocaleString()} ج</p>
            </div>
          </div>
          <div className="space-y-3 flex-1 md:pr-2">
            {upcoming.length === 0 ? <p className="text-slate-400 text-sm italic">لا يوجد استحقاقات قريبة.</p> :
              upcoming.map((c: any) => (
                <SwipeableTaskCard 
                  key={c.id} 
                  client={c} 
                  onComplete={setCompletingTask} 
                  onShowDetails={setViewingClientDetails} 
                  onScheduleFollowUp={onScheduleFollowUp}
                  type="upcoming" 
                />
              ))
            }
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-5 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-sm md:text-base font-bold text-green-800 flex items-center gap-2"><CheckCircle size={18}/> منتظمون</h2>
            <div className="text-left">
              <div className="bg-green-50 px-2 py-0.5 rounded text-[10px] font-bold text-green-700 mb-1 leading-tight text-center">
                {regular.length} عميل
              </div>
              <p className="text-[10px] text-slate-500 font-mono">أقساط: {regular.reduce((acc, curr) => acc + Number(curr.installment || 0), 0).toLocaleString()} ج</p>
              <p className="text-[10px] text-green-600 font-black font-mono">رصيد: {totalRegularBalance.toLocaleString()} ج</p>
            </div>
          </div>
          <div className="space-y-3 flex-1 md:pr-2">
            {regular.length === 0 ? <p className="text-slate-400 text-sm italic">لا يوجد عملاء منتظمون حالياً.</p> :
              regular.map((c: any) => (
                <SwipeableTaskCard 
                  key={c.id} 
                  client={c} 
                  onComplete={setCompletingTask} 
                  onShowDetails={setViewingClientDetails} 
                  onScheduleFollowUp={onScheduleFollowUp}
                  type="regular" 
                />
              ))
            }
          </div>
        </div>
      </div>

      {/* Completion Modal */}
      {completingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl border border-slate-100" dir="rtl">
            <h3 className="text-lg font-bold text-slate-800 mb-4">إتمام المتابعة للعميل: {completingTask.name}</h3>
            <textarea
               className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm min-h-[100px] outline-none mb-4 focus:ring-2 focus:ring-blue-100"
               placeholder="اكتب ملاحظات المتابعة (اختياري)..."
               value={taskNotes}
               onChange={(e) => setTaskNotes(e.target.value)}
            />
            <div className="flex gap-3">
              <button onClick={handleCompleteTask} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl text-sm transition shadow-md">حفظ وإتمام</button>
              <button
                onClick={() => { setCompletingTask(null); setTaskNotes(''); }} 
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('mf_theme') as 'light' | 'dark') || 'light');
  const [globalEditClientId, setGlobalEditClientId] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('الكل');
  const [productFilter, setProductFilter] = useState('');
  const [completedTasks, setCompletedTasks] = useState<any[]>([]);
  const [potentialClients, setPotentialClients] = useState<any[]>([]);
  const [settings, setSettings] = useState<{ fundingOfficerName: string, renewalFilterOption?: string }>({ fundingOfficerName: '', renewalFilterOption: 'half_duration' });


  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [showGlobalSearchResults, setShowGlobalSearchResults] = useState(false);
  const [viewingClientDetails, setViewingClientDetails] = useState<any>(null);
  const [followUpRequest, setFollowUpRequest] = useState<{ clientId: string; nonce: number; notes?: string } | null>(null);

  const handleScheduleFollowUpForClient = (client: any, notes = '') => {
    setFollowUpRequest({ clientId: client.id, nonce: Date.now(), notes });
    setActiveTab('followup_calendar');
  };

  const updateClient = (id: string, updates: any) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    if (viewingClientDetails && viewingClientDetails.id === id) {
      setViewingClientDetails({ ...viewingClientDetails, ...updates });
    }
  };

    const ClientDetailsModal = ({ client, onClose }: { client: any, onClose: () => void }) => {
    const [localNotes, setLocalNotes] = useState(client.notes || '');
    const totalPortfolio = clients.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
    const clientBalance = Number(client.currentLoanBalance || client.loanAmount || 0);
    const riskContribution = totalPortfolio > 0 ? (clientBalance / totalPortfolio) * 100 : 0;
    const isRisky = getClientDelay(client) > 30;

    const handleUpdateNotes = () => {
      updateClient(client.id, { notes: localNotes });
    };

    return (
      <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto" dir="rtl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-800">بيانات العميل</h3>
            <button 
              onClick={onClose} 
              className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
              aria-label="إغلاق"
            >
              ✕
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-bold text-slate-800"><ClientName client={client} className="text-lg font-bold" /></h4>
                  <p className="text-slate-500 text-sm">{client.business}</p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-bold ${getClientStatus(client) === 'منتظم' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {getClientStatus(client)}
                </div>
              </div>
              {client.productCode && (
                <div className="mt-2 text-xs">
                  <span className="text-slate-500">كود المنتج: </span>
                  <span className="font-mono bg-white border border-slate-200 px-1 rounded">{client.productCode}</span>
                </div>
              )}
              {client.accountNumber && (
                <div className="mt-2 text-xs">
                  <span className="text-slate-500">رقم الحساب الجاري: </span>
                  <span className="font-mono bg-white border border-slate-200 px-1 rounded">{client.accountNumber}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="block text-xs text-slate-500 mb-1">المبلغ المتبقي</span>
                <span className="font-bold text-slate-800">
                  {Number(client.currentLoanBalance || client.loanAmount || 0).toLocaleString()} <span className="text-xs font-normal text-slate-500">ج.م</span>
                </span>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="block text-xs text-slate-500 mb-1">أيام التأخير</span>
                <span className={`font-bold ${getClientDelay(client) > 0 ? 'text-red-600' : 'text-slate-800'}`}>
                  {getClientDelay(client)} <span className="text-xs font-normal text-slate-500">يوم</span>
                </span>
              </div>
              {/* Arrears Amount Card */}
              <div className={`p-3 border rounded-xl col-span-2 flex justify-between items-center ${getArrearsAmount(client) > 0 ? 'bg-red-50 border-red-200 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                 <div>
                   <span className={`block text-xs mb-1 ${getArrearsAmount(client) > 0 ? 'text-red-500 font-bold' : 'text-slate-500'}`}>المبلغ المتأخر (أقساط لم تُدفع)</span>
                   <span className={`font-bold text-xl ${getArrearsAmount(client) > 0 ? 'text-red-600' : 'text-slate-800'}`}>
                     {getArrearsAmount(client).toLocaleString()} <span className="text-xs font-normal opacity-70">ج.م</span>
                   </span>
                   {isRisky && (
                     <p className="text-[10px] text-red-500 mt-1 font-bold italic">
                       يساهم هذا العميل بـ {riskContribution.toFixed(2)}% من إجمالي مخاطر المحفظة
                     </p>
                   )}
                 </div>
                 {getArrearsAmount(client) > 0 && (
                   <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                     <AlertTriangle size={24} className="animate-pulse" />
                   </div>
                 )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs text-slate-500">رقم الهاتف</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono font-medium">{client.phone}</span>
                  <a href={`tel:${client.phone}`} className="w-8 h-8 flex items-center justify-center rounded-full bg-green-50 text-green-700 hover:bg-green-100 transition-colors" title="اتصال">
                    <PhoneCall size={16} />
                  </a>
                </div>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs text-slate-500">تاريخ الصرف</span>
                <span className="text-sm font-medium">{client.disbursalDate || '---'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs text-slate-500">نهاية الاستحقاق</span>
                <span className="text-sm font-medium">{client.endDate || '---'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs text-slate-500">قيمة القسط</span>
                <span className="text-sm font-medium">{client.installment || '---'} ج.م</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs text-slate-500">العنوان</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{client.address || '---'}</span>
                  {client.address && (
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(client.address)}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                      title="عرض على الخريطة"
                    >
                      <MapPin size={16} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-500">معلومات عن العميل:</label>
                <button
                  onClick={handleUpdateNotes}
                  className={`text-[10px] font-bold px-2 py-1 rounded transition ${localNotes !== (client.notes || '') ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400'}`}
                >
                  تحديث المعلومات
                </button>
              </div>
              <textarea 
                className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 resize-none h-24"
                placeholder="أضف ملاحظات أو معلومات إضافية هنا..."
                value={localNotes}
                onChange={(e) => setLocalNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button 
              onClick={() => {
                const clientId = client.id;
                onClose();
                setActiveTab('portfolio');
                setTimeout(() => setGlobalEditClientId(clientId), 50);
              }} 
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Edit size={16} /> تعديل
            </button>
            {client.location ? (
              <button
                onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${client.location.lat},${client.location.lng}`, '_blank')}
                className="flex-1 py-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
              >
                <MapPin size={16} /> الموقع
              </button>
            ) : (
              <button
                disabled
                className="flex-1 py-2.5 bg-slate-50 text-slate-400 font-bold rounded-xl text-sm border border-slate-100 flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <MapPin size={16} /> لا يوجد موقع
              </button>
            )}
            <button 
              onClick={onClose} 
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors flex items-center justify-center"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    try {
      const savedClients = localStorage.getItem('mf_clients');
      if (savedClients) {
        const parsed = JSON.parse(savedClients);
        if (Array.isArray(parsed)) {
          // Ignore legacy fixture IDs while preserving imported and entered records.
          setClients(parsed.filter(client => !/^sample-\d+$/i.test(String(client?.id ?? ''))));
        }
      }
      const savedSettings = localStorage.getItem('mf_settings');
      if (savedSettings) {
        const parsedNode = JSON.parse(savedSettings);
        if (parsedNode) {
          setSettings({
            fundingOfficerName: parsedNode.fundingOfficerName || '',
            renewalFilterOption: parsedNode.renewalFilterOption || 'half_duration'
          });
        }
      }
      const savedTasks = localStorage.getItem('mf_completed_tasks');
      if (savedTasks) setCompletedTasks(JSON.parse(savedTasks));
      const savedPotentials = localStorage.getItem('mf_potential_clients');
      if (savedPotentials) setPotentialClients(JSON.parse(savedPotentials));
    } catch(e){}
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('mf_theme', theme);
  }, [theme]);

  useEffect(() => { localStorage.setItem('mf_clients', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('mf_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('mf_completed_tasks', JSON.stringify(completedTasks)); }, [completedTasks]);
  useEffect(() => { localStorage.setItem('mf_potential_clients', JSON.stringify(potentialClients)); }, [potentialClients]);



  const PotentialClientsScreen = () => {
    const [searchLeads, setSearchLeads] = useState('');
    const filteredLeads = potentialClients.filter(l => 
      l.name.includes(searchLeads) || 
      (l.phone && l.phone.includes(searchLeads)) ||
      (l.business && l.business.includes(searchLeads)) ||
      (l.address && l.address.includes(searchLeads))
    );

    const updateLeadNotes = (id: string, notes: string) => {
      setPotentialClients(prev => prev.map(l => l.id === id ? { ...l, notes } : l));
    };

    const completeLeadFeedback = (id: string, notes: string) => {
      const completedAt = new Date().toISOString();
      setPotentialClients(prev => prev.map(l => l.id === id ? {
        ...l,
        notes,
        completedFeedback: [...(Array.isArray(l.completedFeedback) ? l.completedFeedback : []), { id: `lead-feedback-${Date.now()}`, notes, completedAt, status: 'تمت' }]
      } : l));
      alert('تم حفظ الفيدباك كمهمة منجزة في بيانات Leads.');
    };

    // التحليل البسيط لجهات العمل
    const businessAnalysis = potentialClients.reduce((acc: any, curr) => {
      const b = curr.business || 'غير محدد';
      acc[b] = (acc[b] || 0) + 1;
      return acc;
    }, {});

    const topBusinesses = Object.entries(businessAnalysis)
      .sort((a: any, b: any) => b[1] - a[1])
      .slice(0, 5);

    return (
      <div className="flex flex-col space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm shrink-0 gap-4">
          <div className="flex flex-col">
            <h2 className="font-black text-slate-800 text-lg md:text-xl">العملاء المحتملون (Leads)</h2>
            <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">إجمالي المستهدفين: {potentialClients.length}</p>
          </div>
          <div className="flex-1 w-full max-w-md relative">
            <Search className="absolute right-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث (الاسم، الهاتف، العمل، العنوان)..." 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-10 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
              value={searchLeads} 
              onChange={e => setSearchLeads(e.target.value)} 
            />
          </div>
          <div className="hidden lg:flex gap-2 shrink-0">
            {topBusinesses.map(([name, count]: any) => (
              <div key={name} className="flex flex-col items-center justify-center bg-slate-50 border border-slate-100 px-3 py-1 rounded-lg">
                <span className="text-[9px] text-slate-400 font-bold leading-none mb-1">{name}</span>
                <span className="text-xs font-black text-blue-600 leading-none">{count}</span>
              </div>
            ))}
          </div>
          <div className="bg-blue-50 px-4 py-2 rounded-lg text-sm font-bold text-blue-700 shrink-0 lg:hidden">
             العدد: {potentialClients.length}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
          {filteredLeads.map(lead => (
            <LeadCard 
              key={lead.id} 
              lead={lead} 
              onUpdateNotes={updateLeadNotes} 
              onCompleteFeedback={completeLeadFeedback}
              onScheduleFollowUp={(item, notes) => {
                updateLeadNotes(item.id, notes);
                handleScheduleFollowUpForClient({ ...item, clientType: 'عميل محتمل' }, notes);
              }}
              onDelete={(id) => {
                if(window.confirm('هل تريد حذف هذا العميل المحتمل؟')) {
                  setPotentialClients(prev => prev.filter(p => p.id !== id));
                }
              }}
            />
          ))}
          {filteredLeads.length === 0 && (
            <div className="col-span-full border-2 border-dashed border-slate-200 p-12 text-center text-slate-400 rounded-2xl flex flex-col items-center justify-center gap-4">
               <PlusCircle size={48} className="text-slate-300" />
               <p>لا يوجد عملاء محتملون. يمكنك استيرادهم من الإعدادات أو البحث بفلتر آخر.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const DashboardScreen = () => {
    const uniqueProducts = Array.from(new Set(clients.map(c => c.productCode).filter(Boolean)));
    const [dashboardProductFilter, setDashboardProductFilter] = useState('');
    const [dashboardDelayFilter, setDashboardDelayFilter] = useState('الكل');
    const [dashboardPortfolioGroup, setDashboardPortfolioGroup] = useState('');

    const dashboardClients = clients.filter(c => {
      const matchProduct = dashboardProductFilter === '' || c.productCode === dashboardProductFilter;
      const selectedGroup = PORTFOLIO_PRODUCT_GROUPS.find(group => group.id === dashboardPortfolioGroup);
      const matchPortfolioGroup = !selectedGroup || selectedGroup.codes.includes(String(c.productCode || ''));
      const delay = getClientDelay(c);
      let matchDelay = false;
      if (dashboardDelayFilter === 'الكل') matchDelay = true;
      else if (dashboardDelayFilter === 'منتظم') matchDelay = delay === 0;
      else if (dashboardDelayFilter === '1_2') matchDelay = delay >= 1 && delay <= 2;
      else if (dashboardDelayFilter === '3_30') matchDelay = delay >= 3 && delay <= 30;
      else if (dashboardDelayFilter === '31_60') matchDelay = delay >= 31 && delay <= 60;
      else if (dashboardDelayFilter === '61_90') matchDelay = delay >= 61 && delay <= 90;
      else if (dashboardDelayFilter === '90+') matchDelay = delay > 90;

      return matchProduct && matchPortfolioGroup && matchDelay;
    });

    const delayedClientsBySegment = {
      s1: dashboardClients.filter(c => { const d = getClientDelay(c); return d >= 1 && d <= 2; }),
      s2: dashboardClients.filter(c => { const d = getClientDelay(c); return d >= 3 && d <= 30; }),
      s3: dashboardClients.filter(c => { const d = getClientDelay(c); return d >= 31 && d <= 60; }),
      s4: dashboardClients.filter(c => { const d = getClientDelay(c); return d >= 61 && d <= 90; }),
      s5: dashboardClients.filter(c => { const d = getClientDelay(c); return d > 90; }),
    };

    const delayedValueBySegment = {
      s1: delayedClientsBySegment.s1.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0),
      s2: delayedClientsBySegment.s2.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0),
      s3: delayedClientsBySegment.s3.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0),
      s4: delayedClientsBySegment.s4.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0),
      s5: delayedClientsBySegment.s5.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0),
    };

    const totalPortfolio = dashboardClients.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
    const regularClientsList = dashboardClients.filter(c => getClientStatus(c) === 'منتظم');
    const lateClientsList = dashboardClients.filter(c => getClientStatus(c) === 'متأخر');
    
    const regularClients = regularClientsList.length;
    const lateClients = lateClientsList.length;

    const regularClientsValue = regularClientsList.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
    const lateClientsValue = lateClientsList.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
    
    // Risk Calculation (PAR > 30)
    const riskPortfolio = dashboardClients
      .filter(c => getClientDelay(c) > 30)
      .reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
    
    const riskPercentage = totalPortfolio > 0 ? (riskPortfolio / totalPortfolio) * 100 : 0;

    return (
      <div className="flex flex-col gap-6">
        {settings.fundingOfficerName && (
          <div className="bg-gradient-to-l from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between shrink-0 gap-4">
            <div className="flex gap-4 items-center">
              <div>
                <p className="text-blue-100 text-sm mb-1">أهلاً بك المنسق،</p>
                <h2 className="text-xl md:text-2xl font-bold">{settings.fundingOfficerName}</h2>
              </div>
              <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10">
                <p className="text-blue-50 text-[10px] font-bold">نسبة مخاطرة المحفظة</p>
                <p className={`text-xl font-black ${riskPercentage > 15 ? 'text-red-300' : 'text-white'}`}>
                  {riskPercentage.toFixed(1)}%
                </p>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-3">
              <select className="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-2 text-sm outline-none w-full md:w-auto [&>option]:text-slate-800" value={dashboardProductFilter} onChange={e => setDashboardProductFilter(e.target.value)}>
                <option value="">كل المنتجات</option>
                {uniqueProducts.map((p: any) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <select aria-label="تقسيم المحفظة" title="تقسيم المحفظة" className="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-2 text-sm outline-none w-full md:w-auto [&>option]:text-slate-800" value={dashboardPortfolioGroup} onChange={e => setDashboardPortfolioGroup(e.target.value)}>
                <option value="">كل التقسيمات</option>
                {PORTFOLIO_PRODUCT_GROUPS.map(group => (
                  <option key={group.id} value={group.id}>{group.label}</option>
                ))}
              </select>
              <select className="bg-white/10 border border-white/20 text-white rounded-xl px-4 py-2 text-sm outline-none w-full md:w-auto [&>option]:text-slate-800" value={dashboardDelayFilter} onChange={e => setDashboardDelayFilter(e.target.value)}>
                <option value="الكل">الكل</option>
                <option value="منتظم">منتظم</option>
                <option value="1_2">تأخير 1-2 أيام</option>
                <option value="3_30">تأخير 3-30 يوم</option>
                <option value="31_60">تأخير 31-60 يوم</option>
                <option value="61_90">تأخير 61-90 يوم</option>
                <option value="90+">تأخير +90 يوم</option>
              </select>
            </div>
          </div>
        )}

        {!settings.fundingOfficerName && (
          <div className="flex justify-end gap-3 mb-2">
            <select className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none" value={dashboardProductFilter} onChange={e => setDashboardProductFilter(e.target.value)}>
              <option value="">كل المنتجات</option>
              {uniqueProducts.map((p: any) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select aria-label="تقسيم المحفظة" title="تقسيم المحفظة" className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none" value={dashboardPortfolioGroup} onChange={e => setDashboardPortfolioGroup(e.target.value)}>
              <option value="">كل التقسيمات</option>
              {PORTFOLIO_PRODUCT_GROUPS.map(group => (
                <option key={group.id} value={group.id}>{group.label}</option>
              ))}
            </select>
            <select className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none" value={dashboardDelayFilter} onChange={e => setDashboardDelayFilter(e.target.value)}>
              <option value="الكل">الكل</option>
              <option value="منتظم">منتظم</option>
              <option value="1_2">تأخير 1-2 أيام</option>
              <option value="3_30">تأخير 3-30 يوم</option>
              <option value="31_60">تأخير 31-60 يوم</option>
              <option value="61_90">تأخير 61-90 يوم</option>
              <option value="90+">تأخير +90 يوم</option>
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-xs text-slate-500 mb-1 font-bold">إجمالي المحفظة</h3>
            <p className="text-lg md:text-xl font-black font-mono text-slate-800">{(totalPortfolio).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs opacity-60">ج</span></p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
             <h3 className="text-xs text-slate-500 mb-1 font-bold">إجمالي العملاء</h3>
             <p className="text-lg md:text-xl font-black font-mono text-blue-600">{dashboardClients.length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-2xl border border-green-100 shadow-sm flex flex-col justify-between">
            <h3 className="text-xs text-green-600/80 mb-1 font-bold">حالة العملاء - منتظم</h3>
            <p className="text-lg md:text-xl font-black font-mono text-green-700 leading-none">{regularClients} <span className="text-xs font-bold text-green-600/70 font-sans">عميل</span></p>
            <p className="text-[10px] font-bold text-green-700/80 font-mono mt-1 pt-1 border-t border-green-200/50">{regularClientsValue.toLocaleString()} ج</p>
          </div>
          <div className="bg-red-50 p-4 rounded-2xl border border-red-100 shadow-sm flex flex-col justify-between">
            <h3 className="text-xs text-red-600/80 mb-1 font-bold">حالة العملاء - متأخر</h3>
            <p className="text-lg md:text-xl font-black font-mono text-red-700 leading-none">{lateClients} <span className="text-xs font-bold text-red-600/70 font-sans">عميل</span></p>
            <p className="text-[10px] font-bold text-red-700/80 font-mono mt-1 pt-1 border-t border-red-200/50">{lateClientsValue.toLocaleString()} ج</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 shrink-0">
          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-bold text-slate-400 mb-1">تأخير 1-2 أيام</span>
            <span className="text-lg font-black text-blue-600 font-mono">{delayedClientsBySegment.s1.length}</span>
            <span className="text-[9px] font-bold text-slate-500 font-mono mt-1">{delayedValueBySegment.s1.toLocaleString()} ج</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-bold text-slate-400 mb-1">تأخير 3-30 يوم</span>
            <span className="text-lg font-black text-amber-600 font-mono">{delayedClientsBySegment.s2.length}</span>
            <span className="text-[9px] font-bold text-slate-500 font-mono mt-1">{delayedValueBySegment.s2.toLocaleString()} ج</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-bold text-slate-400 mb-1">تأخير 31-60 يوم</span>
            <span className="text-lg font-black text-orange-600 font-mono">{delayedClientsBySegment.s3.length}</span>
            <span className="text-[9px] font-bold text-slate-500 font-mono mt-1">{delayedValueBySegment.s3.toLocaleString()} ج</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-bold text-slate-400 mb-1">تأخير 61-90 يوم</span>
            <span className="text-lg font-black text-red-500 font-mono">{delayedClientsBySegment.s4.length}</span>
            <span className="text-[9px] font-bold text-slate-500 font-mono mt-1">{delayedValueBySegment.s4.toLocaleString()} ج</span>
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-bold text-slate-400 mb-1">تأخير +90 يوم</span>
            <span className="text-lg font-black text-red-700 font-mono">{delayedClientsBySegment.s5.length}</span>
            <span className="text-[9px] font-bold text-slate-500 font-mono mt-1">{delayedValueBySegment.s5.toLocaleString()} ج</span>
          </div>
          <div className={`p-3 rounded-xl border shadow-sm flex flex-col items-center justify-center text-center transition-colors ${riskPercentage > 15 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
            <span className={`text-[10px] font-bold mb-1 ${riskPercentage > 15 ? 'text-red-500' : 'text-green-600'}`}>إجمالي المخاطرة</span>
            <span className={`text-lg font-black font-mono ${riskPercentage > 15 ? 'text-red-700' : 'text-green-700'}`}>%{riskPercentage.toFixed(1)}</span>
            <span className={`text-[9px] font-bold font-mono mt-1 ${riskPercentage > 15 ? 'text-red-800/70' : 'text-green-800/70'}`}>{riskPortfolio.toLocaleString()} ج</span>
          </div>
        </div>
      </div>
    );
  };

  const ClientsScreen = () => {
    const uniqueProducts = Array.from(new Set(clients.map(c => c.productCode).filter(Boolean)));

    const filteredClients = clients.filter(c => {
      const matchSearch = c.name.includes(searchQuery) || c.business.includes(searchQuery) || (c.productCode && c.productCode.includes(searchQuery));
      let matchFilter = false;
      const delay = getClientDelay(c);
      if (filter === 'الكل') matchFilter = true;
      else if (filter === 'منتظم') matchFilter = delay === 0;
      else if (filter === '1_2') matchFilter = delay >= 1 && delay <= 2;
      else if (filter === '3_30') matchFilter = delay >= 3 && delay <= 30;
      else if (filter === '31_60') matchFilter = delay >= 31 && delay <= 60;
      else if (filter === '61_90') matchFilter = delay >= 61 && delay <= 90;
      else if (filter === '90+') matchFilter = delay > 90;

      const matchProduct = productFilter === '' || c.productCode === productFilter;

      return matchSearch && matchFilter && matchProduct;
    });

    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 shrink-0">
          <div className="flex flex-col md:flex-row gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-2.5 text-slate-400" size={18} />
              <input type="text" placeholder="بحث بالاسم أو النشاط..." className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-10 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <select className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none" value={productFilter} onChange={e => setProductFilter(e.target.value)}>
              <option value="">كل المنتجات</option>
              {uniqueProducts.map((p: any) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none" value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="الكل">الكل</option>
              <option value="منتظم">منتظم</option>
              <option value="1_2">تأخير 1-2 أيام</option>
              <option value="3_30">تأخير 3-30 يوم</option>
              <option value="31_60">تأخير 31-60 يوم</option>
              <option value="61_90">تأخير 61-90 يوم</option>
              <option value="90+">تأخير +90 يوم</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-500 whitespace-nowrap">
              <tr>
                <th className="p-4 font-semibold border-b border-slate-100">اسم العميل</th>
                <th className="p-4 font-semibold border-b border-slate-100">رقم الهاتف</th>
                <th className="p-4 font-semibold border-b border-slate-100">رقم الحساب الجاري</th>
                <th className="p-4 font-semibold border-b border-slate-100">العنوان</th>
                <th className="p-4 font-semibold border-b border-slate-100">النشاط</th>
                <th className="p-4 font-semibold border-b border-slate-100">كود المنتج</th>
                <th className="p-4 font-semibold border-b border-slate-100">قيمة التمويل الأصلي</th>
                <th className="p-4 font-semibold border-b border-slate-100">قيمة القسط</th>
                <th className="p-4 font-semibold border-b border-slate-100">مدة التمويل</th>
                <th className="p-4 font-semibold border-b border-slate-100">أيام التأخير</th>
                <th className="p-4 font-semibold border-b border-slate-100">المبلغ المتأخر</th>
                <th className="p-4 font-semibold border-b border-slate-100">تاريخ الصرف</th>
                <th className="p-4 font-semibold border-b border-slate-100">تاريخ نهاية الاستحقاق</th>
                <th className="p-4 font-semibold border-b border-slate-100">الرصيد الحالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map((client) => {
                const arrears = getArrearsAmount(client);
                return (
                  <tr 
                    key={client.id} 
                    className="hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    onClick={() => setViewingClientDetails(client)}
                  >
                    <td className="p-4"><ClientName client={client} /></td>
                    <td className="p-4 text-slate-500 font-mono text-xs">{client.phone || '---'}</td>
                    <td className="p-4 text-slate-500 font-mono text-xs text-center">{client.accountNumber || '---'}</td>
                    <td className="p-4 text-slate-600 truncate max-w-[150px]" title={client.address}>{client.address || '---'}</td>
                    <td className="p-4 text-slate-600 truncate max-w-[150px]" title={client.business}>{client.business || '---'}</td>
                    <td className="p-4 text-slate-500 font-mono text-xs text-center">{client.productCode || '---'}</td>
                    <td className="p-4 font-mono font-semibold text-slate-700">{Number(client.loanAmount || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                    <td className="p-4 font-mono text-slate-700">{Number(client.installment || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                    <td className="p-4 text-slate-600 text-center">{client.duration ? `${client.duration} شهر` : '---'}</td>
                    <td className="p-4">
                      {getClientDelay(client) > 0 ? (
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">{getClientDelay(client)} يوم</span>
                      ) : (
                        <span className="text-slate-400 text-xs text-center block">منتظم</span>
                      )}
                    </td>
                    <td className="p-4 font-mono font-bold text-red-600">{arrears > 0 ? Number(arrears).toLocaleString(undefined, {minimumFractionDigits: 2}) : '0.00'}</td>
                    <td className="p-4 font-mono text-slate-500 text-xs">{client.disbursalDate || '---'}</td>
                    <td className="p-4 font-mono text-slate-500 text-xs">{client.endDate || '---'}</td>
                    <td className="p-4 font-mono font-bold text-slate-800">{client.currentLoanBalance ? Number(client.currentLoanBalance).toLocaleString() : '---'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const AddClientScreen = () => {
    const today = new Date().toISOString().split('T')[0];
    const [formData, setFormData] = useState({
      id: '', name: '', phone: '', accountNumber: '', address: '', business: '', productCode: '',
      clientType: 'جديد', loanAmount: '',
      duration: '', installment: '', disbursalDate: today, endDate: '', status: 'منتظم', 
      delayDays: 0, arrearsAmount: 0, currentLoanBalance: '',
      location: null as { lat: number, lng: number } | null
    });
    const [searchClientQuery, setSearchClientQuery] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [isLocating, setIsLocating] = useState(false);

    useEffect(() => {
      if (formData.disbursalDate && formData.duration) {
        const dDate = new Date(formData.disbursalDate);
        dDate.setMonth(dDate.getMonth() + Number(formData.duration));
        setFormData(prev => ({ ...prev, endDate: dDate.toISOString().split('T')[0] }));
      }
    }, [formData.disbursalDate, formData.duration]);

    const handleGetLocation = () => {
      setIsLocating(true);
      if (!navigator.geolocation) {
        alert('المتصفح لا يدعم تحديد الموقع.');
        setIsLocating(false);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData({ ...formData, location: { lat: pos.coords.latitude, lng: pos.coords.longitude } });
          setIsLocating(false);
        },
        () => {
          alert('تعذر استخراج الموقع.');
          setIsLocating(false);
        }
      );
    };

    const handleSave = (e: React.FormEvent) => {
      e.preventDefault();
      const newId = Date.now().toString();
      const client = { ...formData, id: newId };
      setClients([client, ...clients]);
      alert('تم حفظ بيانات العميل بنجاح!');
      setFormData({
        id: '', name: '', phone: '', accountNumber: '', address: '', business: '', productCode: '',
        clientType: 'جديد', loanAmount: '',
        duration: '', installment: '', disbursalDate: today, endDate: '', status: 'منتظم', 
        delayDays: 0, currentLoanBalance: '',
        location: null
      });
    };

    return (
      <div className="max-w-2xl mx-auto w-full">
        <form onSubmit={handleSave} className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base md:text-lg font-bold text-slate-800">إضافة تمويل جديد / عميل جديد</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="md:col-span-2">
                <label className="text-xs text-slate-500 block mb-1">اسم العميل</label>
                <div className="relative">
                  <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.name} onChange={e => {setFormData({...formData, name: e.target.value}); setSearchClientQuery(e.target.value); setShowDropdown(true);}} onFocus={() => setShowDropdown(true)} onBlur={() => setTimeout(() => setShowDropdown(false), 200)} />
                  {showDropdown && searchClientQuery.trim() !== '' && (
                    <div className="absolute top-full left-0 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                      {clients.filter(c => c.name.includes(searchClientQuery)).length > 0 ? clients.filter(c => c.name.includes(searchClientQuery)).map(c => (
                        <div 
                          key={c.id} 
                          className="px-4 py-2 hover:bg-slate-50 cursor-pointer text-sm border-b border-slate-100 last:border-0"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              name: c.name,
                              phone: c.phone || '',
                              accountNumber: c.accountNumber || '',
                              address: c.address || '',
                              business: c.business || '',
                              productCode: c.productCode || '',
                              location: c.location || null
                            }));
                            setShowDropdown(false);
                            setSearchClientQuery(c.name);
                          }}
                        >
                          <div className="font-bold text-slate-800">{c.name}</div>
                          <div className="text-xs text-slate-500">{c.phone} - {c.business}</div>
                        </div>
                      )) : (
                        <div className="px-4 py-3 text-sm text-slate-500 text-center">لا توجد نتائج مطابقة</div>
                      )}
                    </div>
                  )}
                </div>
             </div>
             
             <div>
                <label className="text-xs text-slate-500 block mb-1">رقم الهاتف</label>
                <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
             </div>

             <div>
                <label className="text-xs text-slate-500 block mb-1">رقم الحساب الجاري</label>
                <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} />
             </div>
             
             <div>
                <label className="text-xs text-slate-500 block mb-1">العنوان</label>
                <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
             </div>

             <div>
                <label className="text-xs text-slate-500 block mb-1">النشاط التجاري</label>
                <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.business} onChange={e => setFormData({...formData, business: e.target.value})} />
             </div>

             <div>
                <label className="text-xs text-slate-500 block mb-1">كود المنتج</label>
                <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={formData.productCode} onChange={e => setFormData({...formData, productCode: e.target.value})} />
             </div>

             <div>
                <label className="text-xs text-slate-500 block mb-1">الموقع الجغرافي للنشاط</label>
                <button type="button" onClick={handleGetLocation} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-lg text-sm flex justify-center items-center gap-2 transition">
                  <MapPin size={16} /> 
                  {isLocating ? 'جاري التحديد...' : (formData.location ? 'تم التحديد ✓' : 'تحديد الموقع')}
                </button>
             </div>
          </div>
          
          <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 grid grid-cols-1 md:grid-cols-3 gap-4">

             <div>
                <label className="text-xs text-blue-700 font-semibold block mb-1">قيمة التمويل</label>
                <input required type="number" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.loanAmount} onChange={e => setFormData({...formData, loanAmount: e.target.value})} />
             </div>
             <div>
                <label className="text-xs text-blue-700 font-semibold block mb-1">قيمة القسط</label>
                <input required type="number" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.installment} onChange={e => setFormData({...formData, installment: e.target.value})} />
             </div>
             <div>
                <label className="text-xs text-blue-700 font-semibold block mb-1">مدة التمويل (بالأشهر)</label>
                <input required type="number" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} />
             </div>
             <div>
                <label className="text-xs text-blue-700 font-semibold block mb-1">أيام التأخير السابقة (إن وجدت)</label>
                <input required type="number" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.delayDays} onChange={e => setFormData({...formData, delayDays: Number(e.target.value)})} />
              </div>
              <div>
                 <label className="text-xs text-blue-700 font-semibold block mb-1">المبلغ المتأخر الإجمالي (إن وجد)</label>
                 <input required type="number" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.arrearsAmount} onChange={e => setFormData({...formData, arrearsAmount: Number(e.target.value)})} />
             </div>
             <div>
                <label className="text-xs text-blue-700 font-semibold block mb-1">رصيد القرض الحالي (إن وجد)</label>
                <input required type="number" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" value={formData.currentLoanBalance} onChange={e => setFormData({...formData, currentLoanBalance: e.target.value})} />
             </div>
             <div>
                <label className="text-xs text-blue-700 font-semibold block mb-1">تاريخ الصرف</label>
                <input required type="date" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" value={formData.disbursalDate} onChange={e => setFormData({...formData, disbursalDate: e.target.value})} />
             </div>
             <div>
                <label className="text-xs text-blue-700 font-semibold block mb-1">تاريخ نهاية الاستحقاق</label>
                <input required type="date" className="w-full bg-white border-none rounded-lg py-2.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
             </div>
          </div>
          <div className="pt-4 flex justify-end">
             <button type="submit" className="w-full md:w-auto bg-blue-600 text-white px-6 py-3 md:py-2 rounded-lg font-bold text-sm shadow-sm active:bg-blue-700 transition-colors">
               حفظ بيانات التمويل
             </button>
          </div>
        </form>
      </div>
    );
  };

  const SegmentationScreen = () => {
    const totalPortfolioValue = clients.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);

    const computeStats = (name: string, filterFn: (c: any) => boolean) => {
      const segClients = clients.filter(filterFn);
      const totalValue = segClients.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
      const riskValue = segClients
        .filter(c => getClientDelay(c) > 30)
        .reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
      
      const regularClientsList = segClients.filter(c => getClientStatus(c) === 'منتظم');
      
      const getSegmentStats = (min: number, max: number | null) => {
        const filtered = segClients.filter(c => {
          const d = getClientDelay(c);
          return max !== null ? (d >= min && d <= max) : d > min;
        });
        return {
          count: filtered.length,
          value: filtered.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0)
        };
      };

      return {
        name,
        totalValue,
        activeCount: segClients.length,
        regularCount: regularClientsList.length,
        regularValue: regularClientsList.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0),
        segments: {
          s1_2: getSegmentStats(1, 2),
          s3_30: getSegmentStats(3, 30),
          s31_60: getSegmentStats(31, 60),
          s61_90: getSegmentStats(61, 90),
          s91_plus: getSegmentStats(90, null)
        },
        riskValue,
        riskPercentage: totalValue > 0 ? (riskValue / totalValue) * 100 : 0,
        riskContributionToTotal: totalPortfolioValue > 0 ? (riskValue / totalPortfolioValue) * 100 : 0
      };
    };

    const totalStats = computeStats('إجمالي المحفظة', c => true);

    const segments = PORTFOLIO_PRODUCT_GROUPS.map(group =>
      computeStats(group.label, c => group.codes.includes(String(c.productCode || '')))
    );

    return (
      <div className="flex flex-col gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Database size={18} className="text-blue-600" /> تحليل إجمالي المحفظة
          </h3>
          <div className="bg-slate-800 text-white border border-slate-700 rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <span className="bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm font-black shadow-sm">{totalStats.name}</span>
              <div className="text-left">
                <span className="text-xl font-black font-mono tracking-tight">{totalStats.totalValue.toLocaleString()} <span className="text-sm opacity-60">ج</span></span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-3">
                <span className="text-slate-300 font-bold">نسبة المخاطرة الكلية:</span>
                <span className={`font-black text-base font-mono ${totalStats.riskPercentage > 15 ? 'text-red-400' : 'text-blue-400'}`}>
                  {totalStats.riskPercentage.toFixed(1)}%
                </span>
              </div>
              
              <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-3">
                <span className="text-slate-300 font-bold">قيمة الديون في خطر (<span dir="ltr">30+ يوم</span>):</span>
                <span className={`font-black text-base font-mono ${totalStats.riskValue > 0 ? 'text-red-400' : 'text-blue-400'}`}>
                  {totalStats.riskValue.toLocaleString()} <span className="text-[10px]">ج</span>
                </span>
              </div>

              <div className="bg-slate-900/50 rounded-xl border border-slate-700 p-4 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-300">منتظم:</span>
                  <span className="font-black text-base text-green-400 font-mono tracking-tight">
                    {totalStats.regularCount} <span className="text-xs font-bold text-green-500/80">({totalStats.regularValue.toLocaleString()} ج)</span>
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs border-b border-slate-700/50 pb-2 mt-2">
                   <span className="text-slate-400 font-medium">متأخر (1-2 يوم):</span>
                   <span className="font-extrabold text-blue-400 font-mono text-sm">{totalStats.segments.s1_2.count} <span className="text-[10px] font-bold text-blue-500/80">({totalStats.segments.s1_2.value.toLocaleString()} ج)</span></span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-700/50 pb-2">
                   <span className="text-slate-400 font-medium">متأخر (3-30 يوم):</span>
                   <span className="font-extrabold text-blue-400 font-mono text-sm">{totalStats.segments.s3_30.count} <span className="text-[10px] font-bold text-blue-500/80">({totalStats.segments.s3_30.value.toLocaleString()} ج)</span></span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-700/50 pb-2">
                   <span className="text-slate-400 font-medium">متأخر (31-60 يوم):</span>
                   <span className="font-extrabold text-orange-400 font-mono text-sm">{totalStats.segments.s31_60.count} <span className="text-[10px] font-bold text-orange-500/80">({totalStats.segments.s31_60.value.toLocaleString()} ج)</span></span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-slate-700/50 pb-2">
                   <span className="text-slate-400 font-medium">متأخر (61-90 يوم):</span>
                   <span className="font-extrabold text-red-400 font-mono text-sm">{totalStats.segments.s61_90.count} <span className="text-[10px] font-bold text-red-500/80">({totalStats.segments.s61_90.value.toLocaleString()} ج)</span></span>
                </div>
                <div className="flex justify-between items-center text-xs">
                   <span className="text-slate-400 font-medium">متأخر (91+ يوم):</span>
                   <span className="font-extrabold text-red-500 font-mono text-sm">{totalStats.segments.s91_plus.count} <span className="text-[10px] font-bold text-red-600/80">({totalStats.segments.s91_plus.value.toLocaleString()} ج)</span></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <PieChart size={18} className="text-blue-600" /> تقسيم المحفظة (الرسمي وغير الرسمي)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {segments.map(stat => (
              <div key={stat.name} className="bg-slate-50 border border-slate-100 rounded-xl p-5 shadow-sm hover:border-blue-200 transition-colors">
                <div className="flex justify-between items-center mb-5">
                  <span className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-black shadow-sm">{stat.name}</span>
                  <div className="text-left">
                    <span className="text-lg font-black text-slate-900 font-mono tracking-tight">{stat.totalValue.toLocaleString()} <span className="text-xs opacity-60">ج</span></span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm border-b border-slate-200 pb-3">
                    <span className="text-slate-600 font-bold">نسبة المخاطرة للمحفظة:</span>
                    <span className={`font-black text-base font-mono ${stat.riskPercentage > 15 ? 'text-red-600 underline decoration-red-200 decoration-2' : 'text-blue-600'}`}>
                      {stat.riskPercentage.toFixed(1)}%
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm border-b border-slate-200 pb-3">
                    <span className="text-slate-600 font-bold">حالة المنح:</span>
                    <span className={`font-black text-[10px] px-2 py-1 rounded-lg ${stat.riskPercentage < 15 ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
                      {stat.riskPercentage < 15 ? 'مسموح بالمنح الجديد' : 'موقوف المنح'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm border-b border-slate-200 pb-3">
                    <span className="text-slate-600 font-bold">قيمة الديون في خطر (<span dir="ltr">30+ يوم</span>):</span>
                    <span className={`font-black text-base font-mono ${stat.riskValue > 0 ? 'text-red-600' : 'text-blue-600'}`}>
                      {stat.riskValue.toLocaleString()} <span className="text-[10px]">ج</span>
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center text-sm border-b border-slate-200 pb-3">
                    <span className="text-slate-600 font-bold">المخاطر بالنسبة لإجمالي المحافظ:</span>
                    <span className="font-black text-base font-mono text-red-700">
                      {stat.riskContributionToTotal.toFixed(2)}%
                    </span>
                  </div>
                  
                  <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-700">منتظم:</span>
                      <span className="font-black text-base text-green-700 font-mono tracking-tight">
                        {stat.regularCount} <span className="text-xs font-bold text-green-600 opacity-80">({stat.regularValue.toLocaleString()} ج)</span>
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2 mt-2">
                       <span className="text-slate-500 font-medium">متأخر (1-2 يوم):</span>
                       <span className="font-extrabold text-blue-600 font-mono text-sm">{stat.segments.s1_2.count} <span className="text-[10px] font-bold text-blue-400">({stat.segments.s1_2.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                       <span className="text-slate-500 font-medium">متأخر (3-30 يوم):</span>
                       <span className="font-extrabold text-blue-600 font-mono text-sm">{stat.segments.s3_30.count} <span className="text-[10px] font-bold text-blue-400">({stat.segments.s3_30.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                       <span className="text-slate-500 font-medium">متأخر (31-60 يوم):</span>
                       <span className="font-extrabold text-orange-600 font-mono text-sm">{stat.segments.s31_60.count} <span className="text-[10px] font-bold text-orange-400">({stat.segments.s31_60.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                       <span className="text-slate-500 font-medium">متأخر (61-90 يوم):</span>
                       <span className="font-extrabold text-red-500 font-mono text-sm">{stat.segments.s61_90.count} <span className="text-[10px] font-bold text-red-400">({stat.segments.s61_90.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                       <span className="text-slate-500 font-medium">متأخر (91+ يوم):</span>
                       <span className="font-extrabold text-red-800 font-mono text-sm">{stat.segments.s91_plus.count} <span className="text-[10px] font-bold text-red-600">({stat.segments.s91_plus.value.toLocaleString()} ج)</span></span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const AIScreen = () => {
    const uniqueProducts = Array.from(new Set(clients.map(c => c.productCode).filter(Boolean)));
    const [aiProductFilter, setAiProductFilter] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiInsights, setAiInsights] = useState('');

    const aiClients = aiProductFilter === '' ? clients : clients.filter(c => c.productCode === aiProductFilter);

    const analyzeWithGemini = async () => {
      setIsAnalyzing(true);
      setAiInsights('');
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          alert('الرجاء التأكد من إضافة مفتاح Gemini API في إعدادات التطبيق.');
          setIsAnalyzing(false);
          return;
        }
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({ apiKey });
        
        // Prepare portfolio context without sending too large of a payload
        const reqStr = JSON.stringify(aiClients.slice(0, 40).map(c => ({
            business: c.business,
            delayDays: getClientDelay(c),
            arrearsAmount: getArrearsAmount(c),
            loanAmount: c.loanAmount || c.currentLoanBalance,
            productCode: c.productCode,
        })));
        
        const prompt = `أنت خبير تمويل ومخاطر في مؤسسة إقراض متناهي الصغر.
قم بتحليل المحفظة بشكل سريع ومركز باللغة العربية بناءً على البيانات المقدمة.
حدد أهم 3 مخاطر وقدم توصية استراتيجية واضحة ومختصرة لتحسين التحصيل.
استخدم نقاط (Bullet points) لسهولة القراءة.
بيانات العملاء:
${reqStr}`;

        const response = await ai.models.generateContent({
             model: "gemini-3-flash-preview",
             contents: prompt,
        });

        setAiInsights(response.text || 'لا توجد رؤى متاحة حاليا.');
      } catch (e: any) {
        console.error(e);
        setAiInsights('حدث خطأ أثناء محاولة الاتصال بـ Gemini API: ' + e.message);
      }
      setIsAnalyzing(false);
    };

    const clientsWithRisk = aiClients.map(c => ({ ...c, risk: calculateRiskScore(c) }));
    const sortedByRisk = clientsWithRisk.sort((a, b) => b.risk.score - a.risk.score);
    const renewalCandidates = aiClients.filter(c => checkRenewalCandidate(c, settings?.renewalFilterOption || 'half_duration'));

    const totalPortfolioValue = clients.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);

    const productPortfolioStats = uniqueProducts.map(prod => {
      const prodClients = clients.filter(c => c.productCode === prod);
      const prodTotalValue = prodClients.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
      const prodRiskValue = prodClients
        .filter(c => getClientDelay(c) > 30)
        .reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0);
      
      const regularClientsList = prodClients.filter(c => getClientStatus(c) === 'منتظم');
      
      const getSegmentStats = (min: number, max: number | null) => {
        const filtered = prodClients.filter(c => {
          const d = getClientDelay(c);
          return max !== null ? (d >= min && d <= max) : d > min;
        });
        return {
          count: filtered.length,
          value: filtered.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0)
        };
      };

      return {
        code: prod,
        totalValue: prodTotalValue,
        activeCount: prodClients.length,
        regularCount: regularClientsList.length,
        regularValue: regularClientsList.reduce((acc, curr) => acc + Number(curr.currentLoanBalance || curr.loanAmount || 0), 0),
        segments: {
          s1_2: getSegmentStats(1, 2),
          s3_30: getSegmentStats(3, 30),
          s31_60: getSegmentStats(31, 60),
          s61_90: getSegmentStats(61, 90),
          s91_plus: getSegmentStats(90, null)
        },
        riskPercentage: prodTotalValue > 0 ? (prodRiskValue / prodTotalValue) * 100 : 0,
        riskContributionToTotal: totalPortfolioValue > 0 ? (prodRiskValue / totalPortfolioValue) * 100 : 0
      };
    });

    return (
      <div className="flex flex-col gap-6">
        {/* Product Portfolio Breakdown */}
        <div className="product-analytics-card bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-hidden">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Activity size={18} className="text-blue-600" /> تحليل المحفظة حسب المنتج
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {productPortfolioStats.map(stat => (
              <div key={stat.code} className="bg-slate-50 border border-slate-100 rounded-xl p-4 shadow-sm hover:border-blue-200 transition-colors">
                <div className="flex justify-between items-center mb-4">
                  <span className="bg-blue-600 text-white px-2 py-1 rounded-md text-[11px] font-black font-mono shadow-sm">{stat.code}</span>
                  <span className="text-sm font-black text-slate-900 font-mono tracking-tight">{stat.totalValue.toLocaleString()} <span className="text-[10px] opacity-60">ج</span></span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold tracking-tight">نسبة المخاطرة للمنتج:</span>
                    <span className={`font-black text-sm font-mono ${stat.riskPercentage > 15 ? 'text-red-600 underline decoration-red-200 decoration-2' : 'text-blue-600'}`}>
                      {stat.riskPercentage.toFixed(1)}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center text-xs border-b border-slate-100 pb-2">
                    <span className="text-slate-500 font-medium tracking-tight">نسبة المخاطر بالنسبة لإجمالي المحفظة:</span>
                    <span className="font-black text-sm font-mono text-red-700">
                      {stat.riskContributionToTotal.toFixed(2)}%
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 p-3 bg-white/60 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">منتظم:</span>
                      <span className="font-black text-sm text-green-700 font-mono tracking-tight">
                        {stat.regularCount} <span className="text-[9px] font-bold text-green-600 opacity-80">({stat.regularValue.toLocaleString()} ج)</span>
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-1.5 mt-1">
                      <span className="text-slate-500">متأخر (1-2):</span>
                      <span className="font-extrabold text-blue-600 font-mono">{stat.segments.s1_2.count} <span className="text-[8px] font-bold text-blue-400">({stat.segments.s1_2.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-1.5">
                      <span className="text-slate-500">متأخر (3-30):</span>
                      <span className="font-extrabold text-blue-600 font-mono">{stat.segments.s3_30.count} <span className="text-[8px] font-bold text-blue-400">({stat.segments.s3_30.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-1.5">
                      <span className="text-slate-500">متأخر (31-60):</span>
                      <span className="font-extrabold text-orange-600 font-mono">{stat.segments.s31_60.count} <span className="text-[8px] font-bold text-orange-400">({stat.segments.s31_60.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] border-b border-slate-50 pb-1.5">
                      <span className="text-slate-500">متأخر (61-90):</span>
                      <span className="font-extrabold text-red-500 font-mono">{stat.segments.s61_90.count} <span className="text-[8px] font-bold text-red-400">({stat.segments.s61_90.value.toLocaleString()} ج)</span></span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500">متأخر (91+):</span>
                      <span className="font-extrabold text-red-800 font-mono">{stat.segments.s91_plus.count} <span className="text-[8px] font-bold text-red-600">({stat.segments.s91_plus.value.toLocaleString()} ج)</span></span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {productPortfolioStats.length === 0 && (
              <div className="col-span-full py-6 text-center text-slate-400 text-xs italic">
                لا توجد منتجات مسجلة لعرض بياناتها.
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
        <div className="flex flex-col gap-6 shrink-0">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col">
             <h3 className="font-bold text-slate-800 mb-4 text-sm">مرشحون للتجديد ({renewalCandidates.length})</h3>
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                {renewalCandidates.length === 0 ? <p className="text-sm text-slate-400">لا يوجد مرشحين للتجديد حالياً.</p> :
                  renewalCandidates.map(c => (
                    <div key={c.id} className="bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                      <div className="flex justify-between items-center mb-1">
                         <ClientName client={c} className="font-bold text-green-800 text-xs cursor-pointer hover:underline" onClick={(e) => { e.stopPropagation(); setViewingClientDetails(c); }} />
                         <span className="text-[10px] font-bold bg-green-200/50 text-green-700 px-1.5 py-0.5 rounded italic">مرشح</span>
                      </div>
                      <p className="text-[10px] text-green-600 font-medium">النشاط: {c.business}</p>
                    </div>
                  ))
                }
              </div>
          </div>
        </div>
      </div>
    </div>
    );
  };

  const PortfolioScreen = () => {
    const [editingClient, setEditingClient] = useState<any>(null);
    const [editFormData, setEditFormData] = useState<any>(null);
    const [isLocatingEdit, setIsLocatingEdit] = useState(false);

    useEffect(() => {
      if (globalEditClientId) {
        const client = clients.find(c => c.id === globalEditClientId);
        if (client) {
          openEditModal(client);
        }
        setGlobalEditClientId(null);
      }
    }, [globalEditClientId]);

    const openEditModal = (client: any) => {
      setEditingClient(client);
      setEditFormData({ ...client });
    };

    const handleSaveEdit = () => {
      setClients(clients.map(c => c.id === editFormData.id ? editFormData : c));
      setEditingClient(null);
      setEditFormData(null);
      alert('تم تعديل بيانات العميل بنجاح!');
    };

    const handleDeleteClient = () => {
      if (window.confirm("هل أنت متأكد من حذف هذا العميل من النظام؟ (لا يمكن التراجع عن هذا الإجراء)")) {
        setClients(clients.filter(c => c.id !== editFormData.id));
        setEditingClient(null);
        setEditFormData(null);
      }
    };

    const handleGetLocationEdit = () => {
      setIsLocatingEdit(true);
      if (!navigator.geolocation) {
        alert('ميزة تحديد الموقع غير مدعومة في متصفحك.');
        setIsLocatingEdit(false);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setEditFormData({
            ...editFormData,
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
          });
          setIsLocatingEdit(false);
          alert('تم تحديد الموقع بنجاح!');
        },
        (error) => {
          alert('حدث خطأ أثناء تحديد الموقع.');
          setIsLocatingEdit(false);
        }
      );
    };

    return (
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm shrink-0">
          <h2 className="font-bold text-slate-800 text-lg md:text-xl">إدارة المحفظة</h2>
          <div className="bg-blue-50 px-4 py-2 rounded-lg text-sm font-bold text-blue-700">
            إجمالي العملاء: {clients.length}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
          {clients.map(client => (
            <div key={client.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4 border-b border-slate-100 pb-3">
                  <ClientName client={client} className="font-bold text-slate-800 text-base flex-1" onClick={(e) => { e.stopPropagation(); setViewingClientDetails(client); }} />
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${getClientStatus(client) === 'منتظم' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {getClientStatus(client)}
                    </span>
                    {getClientDelay(client) > 0 && (
                      <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100 font-mono">
                        تأخير: {getClientDelay(client)} يوم
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-3 mb-5">
                  <div className="flex items-start gap-2 text-sm text-slate-600 flex">
                    <Briefcase size={16} className="text-slate-400 mt-0.5 shrink-0" />
                    <span>{client.business || 'غير محدد'}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-600 flex">
                    <MapPin size={16} className="text-slate-400 mt-0.5 shrink-0" />
                    <span>{client.address || 'غير محدد'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <PhoneCall size={16} className="text-slate-400 shrink-0" />
                    <span dir="ltr" className="font-mono">{client.phone || 'غير محدد'}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2 mt-auto pt-3 border-t border-slate-100">
                <div className="flex gap-2">
                  <a href={`tel:${client.phone}`} className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 py-2 rounded-xl flex items-center justify-center gap-2 font-bold text-[10px] transition">
                    <PhoneCall size={14} /> إتصال
                  </a>
                  <button onClick={() => openEditModal(client)} className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2 rounded-xl flex items-center justify-center gap-2 font-bold text-[10px] transition">
                    تعديل
                  </button>
                </div>
                {(client.location || client.address) && (
                  <a href={client.location ? `https://www.google.com/maps/search/?api=1&query=${client.location.lat},${client.location.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(client.address)}`} target="_blank" rel="noopener noreferrer" className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-xl flex items-center justify-center gap-2 font-bold text-[10px] transition">
                    <MapPin size={14} /> خريطة
                  </a>
                )}
              </div>
            </div>
          ))}
          {clients.length === 0 && (
            <div className="col-span-full border-2 border-dashed border-slate-200 p-12 text-center text-slate-400 rounded-2xl flex flex-col items-center justify-center gap-4">
               <Briefcase size={48} className="text-slate-300" />
               <p>لا يوجد عملاء في المحفظة حالياً</p>
            </div>
          )}
        </div>

        {/* Edit Modal */}
        {editingClient && editFormData && (
          <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-bold text-slate-800 mb-4 text-right">تعديل بيانات العميل</h3>
              
              <div className="space-y-4 text-right">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">اسم العميل</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-right" 
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 block mb-1">رقم الهاتف</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" 
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 block mb-1">رقم الحساب الجاري</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" 
                    value={editFormData.accountNumber || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, accountNumber: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 block mb-1">العنوان</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-right" 
                    value={editFormData.address}
                    onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 block mb-1">النشاط</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-right" 
                    value={editFormData.business || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, business: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 block mb-1">كود المنتج</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-right" 
                    value={editFormData.productCode || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, productCode: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-500 block mb-1">المبلغ المتأخر</label>
                  <input 
                    type="number"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-right font-mono" 
                    value={editFormData.arrearsAmount || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, arrearsAmount: Number(e.target.value) })}
                  />
                </div>

                <div>
                   <label className="text-xs text-slate-500 block mb-1">الموقع الجغرافي</label>
                   <button
                     onClick={handleGetLocationEdit}
                     disabled={isLocatingEdit}
                     className="flex items-center justify-center gap-2 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
                   >
                     <MapPin size={14} />
                     {isLocatingEdit ? 'جاري التحديد...' : (editFormData.location ? 'تحديث الموقع الحالي' : 'تحديد الموقع الحالي')}
                   </button>
                   {editFormData.location && (
                     <p className="text-[10px] text-green-600 mt-1 text-center font-mono">تم تحديد: {editFormData.location.lat.toFixed(4)}, {editFormData.location.lng.toFixed(4)}</p>
                   )}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={handleDeleteClient} className="py-2.5 px-4 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl font-bold text-sm transition" title="حذف العميل">
                  <Trash2 size={18} />
                </button>
                <button onClick={() => {setEditingClient(null); setEditFormData(null);}} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition">
                  إلغاء
                </button>
                <button onClick={handleSaveEdit} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition">
                  حفظ التعديلات
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const CompletedTasksScreen = () => {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex-1 flex flex-col">
        <div className="p-4 border-b border-slate-100 shrink-0 flex justify-between items-center bg-green-50/50">
          <h2 className="font-bold text-green-800 text-sm md:text-base flex items-center gap-2">
            <CheckCircle size={20} className="text-green-600" /> المهام المنجزة
          </h2>
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-xs font-bold">
            {completedTasks.length} مهمة متبعة
          </span>
        </div>
        <div className="flex-1 p-4 md:p-6 space-y-4">
          {completedTasks.length === 0 ? (
            <div className="text-center text-slate-400 py-12 flex flex-col items-center">
              <CheckCircle size={48} className="text-slate-200 mb-3" />
              <p>لا يوجد مهام منجزة حتى الآن.</p>
            </div>
          ) : (
            completedTasks.map(task => (
              <div key={task.id} className="bg-white border text-right border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                  <CheckCircle size={24} className="text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 text-sm md:text-base mb-1">{task.clientName}</h3>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                    <span className="bg-slate-100 px-2 py-1 rounded-md">{new Date(task.date).toLocaleDateString('ar-EG')}</span>
                    <span className="bg-slate-100 px-2 py-1 rounded-md">القسط: {Number(task.installment).toFixed(2)} ج</span>
                    {task.category && (
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md font-bold">
                        {task.category}
                      </span>
                    )}
                    <span className={`px-2 py-1 rounded-md font-medium ${task.type === 'متأخر' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'}`}>
                      المجموعة: {task.type}
                    </span>
                  </div>
                </div>
                {task.notes && (
                  <div className="w-full md:w-auto md:max-w-[250px] bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-xs text-slate-700">
                     <span className="opacity-50 block mb-1">ملاحظات:</span>
                     {task.notes}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const SettingsScreen = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const leadFileInputRef = useRef<HTMLInputElement>(null);
    const [showClearClientsConfirm, setShowClearClientsConfirm] = useState(false);
    const [showClearLeadsConfirm, setShowClearLeadsConfirm] = useState(false);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (evt) => {
        try {
          const XLSX = await import('xlsx');
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          
          const importedClients = data.map((row: any, index: number) => {
             // Helper to clean number strings (handle commas, Arabic labels, etc.)
             const cleanNumber = (val: any) => {
                if (val === undefined || val === null || val === '') return 0;
                if (typeof val === 'number') return val;
                // Remove commas and any non-numeric characters except decimal point
                const cleaned = String(val).replace(/,/g, '').replace(/[^\d.-]/g, '');
                const num = parseFloat(cleaned);
                return isNaN(num) ? 0 : num;
             };

             // Robust header matching for Arabic keys with normalization
             const getVal = (possibleKeys: string[]) => {
                const rowKeys = Object.keys(row);
                for (const pKey of possibleKeys) {
                   const foundKey = rowKeys.find(rk => {
                     const normalizedRK = String(rk).trim().replace(/\s+/g, ' ');
                     return normalizedRK === pKey || normalizedRK.includes(pKey);
                   });
                   if (foundKey && row[foundKey] !== undefined) return row[foundKey];
                }
                return undefined;
             };

             const delayDays = cleanNumber(getVal(['أيام التأخير', 'ايام التاخير', 'التأخير', 'التاخير', 'أيام تاخير', 'ايام تاخير', 'ايام الايام', 'يوم تاخير']));
             const installment = cleanNumber(getVal(['قيمة القسط', 'قيمه القسط', 'القسط', 'قيمة قسط', 'قيمه قسط', 'مبلغ القسط', 'القسط الشهري', 'قسط شهري']));
             const loanAmount = cleanNumber(getVal(['قيمة التمويل الأصلي', 'قيمه التمويل الاصلي', 'قيمة التمويل', 'قيمه التمويل', 'التمويل', 'تمويل أصلي', 'تمويل اصلي', 'مبلغ التمويل']));
             const inputArrears = cleanNumber(getVal(['المبلغ المتأخر', 'المبلغ المتاخر', 'المتأخر', 'المتاخر', 'قيمة المتأخر', 'قيمه المتاخر', 'متاخرات', 'متأخرات', 'إجمالي المتأخر', 'اجمالي المتاخر']));
             const loanBalance = cleanNumber(getVal(['الرصيد الحالي', 'رصيد القرض', 'الرصيد', 'رصيد القرض الحالي', 'رصيد', 'إجمالي الرصيد', 'اجمالي الرصيد', 'صافي الرصيد', 'صافى الرصيد', 'اجمالي المستحق']));

             const name = getVal(['اسم العميل', 'الاسم', 'الاسم بالكامل', 'العميل', 'اسم المقترض', 'الاسم الرباعي']) || '';
             const phone = getVal(['رقم الهاتف', 'رقم التليفون', 'الهاتف', 'الموبايل', 'رقم الموبايل', 'تليفون', 'موبايل', 'رقم الجوال']) || '';
             const address = getVal(['العنوان', 'محل الاقامة', 'مكان السكن', 'السكن']) || '';
             const business = getVal(['النشاط', 'جهة العمل', 'الوظيفة', 'العمل', 'نوع النشاط']) || '';
             const accountNumber = getVal(['رقم الحساب الجاري', 'رقم الحساب', 'حساب جاري', 'رقم حساب', 'الحساب الجاري']) || '';
             const cif = getVal(['رقم الـ CIF', 'رقم CIF', 'CIF', 'cif']) || '';
             const rawCurrentAccBal = getVal(['رصيد الحساب الجاري', 'رصيد جاري', 'الرصيد الجاري']);
             const currentAccountBalance =
               rawCurrentAccBal !== undefined && rawCurrentAccBal !== ''
                 ? cleanNumber(rawCurrentAccBal)
                 : undefined;
             const productCode = getVal(['كود المنتج', 'المنتج', 'نوع التمويل', 'برنامج التمويل', 'حالة المنتج', 'المنتجات']) || '';
             const duration = getVal(['مدة التمويل', 'المدة', 'مده التمويل', 'مدة القرض', 'الاقساط المستحقة', 'الاقساط']) || '';
             const rawDisbursalDate = getVal(['تاريخ الصرف', 'تاريخ المنح', 'تاريخ بدايه التمويل', 'تاريخ التمويل', 'ميعاد الصرف']) || '';
             let disbursalDate = rawDisbursalDate;
             if (typeof rawDisbursalDate === 'number' && rawDisbursalDate > 20000) {
               const parsedDisbursal = XLSX.SSF.parse_date_code(rawDisbursalDate);
               if (parsedDisbursal) {
                 disbursalDate = `${parsedDisbursal.y}-${String(parsedDisbursal.m).padStart(2, '0')}-${String(parsedDisbursal.d).padStart(2, '0')}`;
               }
             }
             const rawEndDate = getVal(['تاريخ نهاية الاستحقاق', 'نهاية الاستحقاق', 'تاريخ الاستحقاق', 'تاريخ النهايه', 'تاريخ انتهاء القرض', 'تاريخ اخر قسط', 'نهاية التمويل']) || '';
             let endDate = rawEndDate;
             if (typeof rawEndDate === 'number' && rawEndDate > 20000) {
               const parsedDate = XLSX.SSF.parse_date_code(rawEndDate);
               if (parsedDate) {
                 endDate = `${parsedDate.y}-${String(parsedDate.m).padStart(2, '0')}-${String(parsedDate.d).padStart(2, '0')}`;
               }
             }

             return {
               ...row,
               id: `imported-${Date.now()}-${index}`,
               name: name,
               phone: phone,
               address: address,
               business: business,
               accountNumber: accountNumber,
               cif: cif ? String(cif).trim() : '',
               currentAccountBalance: currentAccountBalance,
               productCode: productCode,
               loanAmount: loanAmount,
               installment: installment,
               duration: duration,
               delayDays: delayDays,
               arrearsAmount: inputArrears,
               legacyDelayDays: delayDays,
               legacyArrearsAmount: inputArrears,
               disbursalDate: disbursalDate,
               endDate: endDate,
               clientType: 'مستورد',
               legacyEntryDate: new Date().toISOString(),
               collectedArrears: 0,
               currentLoanBalance: loanBalance
             };
          });

          if (importedClients.length > 0) {
            setClients([...clients, ...importedClients]);
            alert(`تم استيراد ${importedClients.length} عميل بنجاح!`);
          } else {
            alert('الملف فارغ أو لا يحتوي على بيانات صحيحة.');
          }
        } catch (error) {
          console.error(error);
          alert('حدث خطأ أثناء قراءة الملف. تأكد من أنه بصيغة Excel صحيحة.');
        }
      };
      reader.readAsBinaryString(file);
    };

    const handleLeadFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (evt) => {
        try {
          const XLSX = await import('xlsx');
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          
          const importedLeads = data.map((row: any, index: number) => {
             const getVal = (possibleKeys: string[]) => {
                const rowKeys = Object.keys(row);
                for (const pKey of possibleKeys) {
                   const foundKey = rowKeys.find(rk => {
                     const normalizedRK = String(rk).trim().replace(/\s+/g, ' ');
                     return normalizedRK === pKey || normalizedRK.includes(pKey);
                   });
                   if (foundKey && row[foundKey] !== undefined) return row[foundKey];
                }
                return undefined;
             };

             const name = getVal(['اسم العميل', 'الاسم', 'الاسم بالكامل', 'العميل', 'اسم المقترض', 'الاسم الرباعي']) || '';
             const phone = getVal(['رقم الهاتف', 'رقم التليفون', 'الهاتف', 'الموبايل', 'رقم الموبايل', 'تليفون', 'موبايل', 'رقم الجوال']) || '';
             const address = getVal(['العنوان', 'محل الاقامة', 'مكان السكن', 'السكن']) || '';
             const business = getVal(['النشاط', 'جهة العمل', 'الوظيفة', 'العمل', 'نوع النشاط']) || '';

             return {
               ...row,
               id: `lead-${Date.now()}-${index}`,
               name: name,
               phone: phone,
               address: address,
               business: business,
               notes: '',
               importedAt: new Date().toISOString()
             };
          });

          if (importedLeads.length > 0) {
            setPotentialClients([...potentialClients, ...importedLeads]);
            alert(`تم استيراد ${importedLeads.length} عميل محتمل بنجاح!`);
          } else {
            alert('الملف فارغ أو لا يحتوي على أعمدة متوافقة (الاسم، رقم الهاتف، العنوان، جهة العمل).');
          }
        } catch (error) {
          alert('حدث خطأ أثناء قراءة الملف.');
        }
      };
      reader.readAsBinaryString(file);
    };

    const [officerName, setOfficerName] = useState(settings?.fundingOfficerName || '');
    const [renewalOption, setRenewalOption] = useState(settings?.renewalFilterOption || 'half_duration');
    
    const handleSaveSettings = () => {
      setSettings(prev => ({ ...prev, fundingOfficerName: officerName, renewalFilterOption: renewalOption }));
      alert('تم حفظ الإعدادات بنجاح');
    };

    const handleExportLeads = async () => {
      if (potentialClients.length === 0) {
        alert('لا توجد بيانات عملاء محتملين للتصدير.');
        return;
      }
      const XLSX = await import('xlsx');
      const rows = potentialClients.map(lead => ({
        ...Object.fromEntries(Object.entries(lead).filter(([key, value]) => key !== 'id' && key !== 'completedFeedback' && (typeof value !== 'object' || value === null))),
        'مهام الفيدباك المنجزة': (Array.isArray(lead.completedFeedback) ? lead.completedFeedback : [])
          .map((task: any) => `${task.completedAt ? new Date(task.completedAt).toLocaleString('ar-EG') + ' - ' : ''}${task.notes || ''}`)
          .join(' | ')
      }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Leads');
      XLSX.writeFile(wb, `Leads_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const handleExportCompletedTasks = async () => {
      if (completedTasks.length === 0) {
        alert("لا توجد مهام منجزة لتصديرها.");
        return;
      }
      const XLSX = await import('xlsx');

      const wb = XLSX.utils.book_new();

      const categories = [
        { key: 'منتظمين', label: 'منتظمين' },
        { key: 'متأخر (1-2 يوم)', label: 'تأخير 1-2 يوم' },
        { key: 'متأخر (3-30 يوم)', label: 'تأخير 3-30 يوم' },
        { key: 'متأخر (31-60 يوم)', label: 'تأخير 31-60 يوم' },
        { key: 'متأخر (61-90 يوم)', label: 'تأخير 61-90 يوم' },
        { key: 'متأخر (+90 يوم)', label: 'تأخير فوق 90 يوم' }
      ];

      let exportedSheetsCount = 0;

      categories.forEach(cat => {
        const tasksForCat = completedTasks.filter(t => t.category === cat.key);
        if (tasksForCat.length > 0) {
          const dataToExport = tasksForCat.map(t => {
            const client = clients.find(c => c.id === t.clientId);
            return {
              'اسم العميل': t.clientName || 'غير متوفر',
              'الهاتف': client?.phone || 'غير متوفر',
              'العنوان': client?.address || 'غير متوفر',
              'النشاط': client?.business || 'غير متوفر',
              'المنتج': client?.productCode || 'غير متوفر',
              'المبلغ المدفوع / المستحق': t.installment || 0,
              'تاريخ الإنجاز': new Date(t.date).toLocaleDateString('ar-EG'),
              'الملاحظات': t.notes || ''
            };
          });

          const ws = XLSX.utils.json_to_sheet(dataToExport);
          const colWidths = [
            { wch: 25 }, { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 40 }
          ];
          ws['!cols'] = colWidths;
          XLSX.utils.book_append_sheet(wb, ws, cat.label);
          exportedSheetsCount++;
        }
      });

      // تصدير المهام التي ليس لها تصنيف (البيانات القديمة)
      const uncategorizedTasks = completedTasks.filter(t => !t.category);
      if (uncategorizedTasks.length > 0) {
        const dataToExport = uncategorizedTasks.map(t => {
          const client = clients.find(c => c.id === t.clientId);
          return {
            'اسم العميل': t.clientName || 'غير متوفر',
            'الهاتف': client?.phone || 'غير متوفر',
            'العنوان': client?.address || 'غير متوفر',
            'النشاط': client?.business || 'غير متوفر',
            'المنتج': client?.productCode || 'غير متوفر',
            'المبلغ المدفوع / المستحق': t.installment || 0,
            'تاريخ الإنجاز': new Date(t.date).toLocaleDateString('ar-EG'),
            'الملاحظات': t.notes || ''
          };
        });

        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const colWidths = [
          { wch: 25 }, { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 40 }
        ];
        ws['!cols'] = colWidths;
        XLSX.utils.book_append_sheet(wb, ws, "غير مصنف");
        exportedSheetsCount++;
      }

      if (exportedSheetsCount > 0) {
        XLSX.writeFile(wb, `المهام_المنجزة_${new Date().toISOString().split('T')[0]}.xlsx`);
      } else {
        alert("لا توجد بيانات متاحة للتصدير بالتصنيفات الجديدة.");
      }
    };

    return (
      <div className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm max-w-2xl mx-auto mt-4 w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-slate-100 pb-4">
          <h2 className="text-base md:text-lg font-bold text-slate-800">إدارة الملفات</h2>
          <div className="flex flex-wrap gap-2">
            <input type="file" accept=".xlsx, .xls" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
            <button 
              onClick={() => fileInputRef.current?.click()} 
              className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold py-2 px-4 rounded-lg text-sm transition"
            >
              <Upload size={16} /> 
              استيراد المحفظة الحالية
            </button>

            <input type="file" accept=".xlsx, .xls" className="hidden" ref={leadFileInputRef} onChange={handleLeadFileUpload} />
            <button 
              onClick={() => leadFileInputRef.current?.click()} 
              className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 font-bold py-2 px-4 rounded-lg text-sm transition"
            >
              <Users size={16} /> 
              استيراد ملف عملاء محتملون
            </button>
          </div>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3">مسئول التمويل</h3>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="اسم مسئول التمويل" 
                className="flex-1 bg-slate-50 border-none rounded-lg py-2.5 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                value={officerName} 
                onChange={e => setOfficerName(e.target.value)} 
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3">شروط العملاء المرشحين للتجديد</h3>
            <div className="flex gap-2">
              <select 
                className="flex-1 bg-slate-50 border-none rounded-lg py-2.5 px-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={renewalOption}
                onChange={e => setRenewalOption(e.target.value)}
              >
                <option value="half_duration">تجاوز نصف مدة التمويل</option>
                <option value="6_months">تجاوز ٦ أشهر</option>
                <option value="9_months">تجاوز ٩ أشهر</option>
              </select>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-sm font-bold text-emerald-700 mb-4 flex items-center gap-2">
              <Download size={16} /> تصدير البيانات (Excel)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={handleExportLeads}
                className="flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold py-3 px-4 rounded-xl text-xs transition border border-blue-100"
              >
                <FileSpreadsheet size={16} /> تصدير شيت Leads
              </button>
              <button
                onClick={handleExportCompletedTasks}
                className="flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold py-3 px-4 rounded-xl text-xs transition border border-emerald-100"
              >
                <FileSpreadsheet size={16} /> تصدير المهام المنجزة
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-sm font-bold text-red-600 mb-4 flex items-center gap-2">
              <Trash2 size={16} /> منطقة الخطر (مسح البيانات)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={() => setShowClearClientsConfirm(true)}
                className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold py-3 px-4 rounded-xl text-xs transition border border-red-100"
              >
                <Trash2 size={16} /> مسح بيانات المحفظة
              </button>
              <button
                onClick={() => setShowClearLeadsConfirm(true)}
                className="flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold py-3 px-4 rounded-xl text-xs transition border border-red-100"
              >
                <Users size={16} /> مسح العملاء المحتملين
              </button>
            </div>
          </div>
          
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button onClick={handleSaveSettings} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold transition">
              حفظ الإعدادات
            </button>
          </div>

        </div>
        
        {/* Modals for Settings Screen */}
        {showClearClientsConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl border border-slate-100 relative">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle size={28} />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">تأكيد مسح البيانات</h3>
                <p className="text-slate-600 text-sm mb-8 leading-relaxed font-medium">هل أنت متأكد من مسح جميع بيانات المحفظة الحالية؟ <span className="font-bold text-red-600 inline-block mt-1">لا يمكن التراجع عن هذه الخطوة.</span></p>
                <div className="flex flex-col gap-3 w-full">
                  <button
                    onClick={() => {
                      setClients([]);
                      setShowClearClientsConfirm(false);
                      // Custom local notification
                      alert('تم مسح بيانات المحفظة بنجاح');
                    }}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl text-sm transition shadow-sm border border-red-700"
                  >
                    نعم، قم بمسح البيانات
                  </button>
                  <button
                    onClick={() => setShowClearClientsConfirm(false)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl text-sm transition"
                  >
                    تراجع وإلغاء
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showClearLeadsConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl border border-slate-100 relative">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                  <AlertTriangle size={28} />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">تأكيد مسح العملاء</h3>
                <p className="text-slate-600 text-sm mb-8 leading-relaxed font-medium">هل أنت متأكد من مسح جميع بيانات العملاء المحتملين؟ <span className="font-bold text-red-600 inline-block mt-1">لا يمكن التراجع عن هذه الخطوة.</span></p>
                <div className="flex flex-col gap-3 w-full">
                  <button
                    onClick={() => {
                      setPotentialClients([]);
                      setShowClearLeadsConfirm(false);
                      alert('تم مسح بيانات العملاء المحتملين بنجاح');
                    }}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl text-sm transition shadow-sm border border-red-700"
                  >
                    نعم، قم بالمسح
                  </button>
                  <button
                    onClick={() => setShowClearLeadsConfirm(false)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl text-sm transition"
                  >
                    تراجع وإلغاء
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  };

  // --- Layout & Navigation ---
  const navItems =[
    { id: 'dashboard', icon: <Home size={24} />, label: 'الرئيسية' },
    { id: 'portfolio', icon: <Briefcase size={24} />, label: 'عملاء المحفظة' },
    { id: 'advanced_analytics', icon: <TrendingUp size={24} />, label: 'تحليلات المحفظة' },
    { id: 'potential', icon: <PlusCircle size={24} />, label: 'المحتملون' },
    { id: 'clients', icon: <Users size={24} />, label: 'العملاء' },
    { id: 'add', icon: <PlusCircle size={28} className="text-blue-600" />, label: 'إضافة' },
    { id: 'tasks', icon: <CalendarCheck size={24} />, label: 'متابعة المتأخرات' },
    { id: 'installment_calendar', icon: <CalendarRange size={24} />, label: 'التقويم' },
    { id: 'followup_calendar', icon: <CalendarDays size={24} />, label: 'المتابعات' },
    { id: 'completed_tasks', icon: <CheckCircle size={24} />, label: 'المنجزة' },
    { id: 'ai', icon: <Activity size={24} />, label: 'تحليل المنتجات' },
    { id: 'segmentation', icon: <PieChart size={24} />, label: 'التقسيم' },
    { id: 'settings', icon: <Settings size={24} />, label: 'الإعدادات' }
  ];

  return (
    <div dir="rtl" className="flex flex-col md:flex-row h-screen w-full bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col h-full shadow-xl shrink-0">
        <div className="p-6 border-b border-slate-800 text-right">
          <div className="flex flex-row-reverse items-center justify-end gap-3">
            <h1 className="text-xl font-bold tracking-tight">إدارة المحفظة</h1>
            <div className="w-8 h-8 shrink-0 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-sm">M</div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'dashboard' ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <Home size={20} /> الرئيسية
          </button>
          <button onClick={() => setActiveTab('portfolio')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'portfolio' ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <Briefcase size={20} /> عملاء المحفظة
          </button>
          <button onClick={() => setActiveTab('advanced_analytics')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'advanced_analytics' ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <TrendingUp size={20} /> تحليلات المحفظة
          </button>
          <button onClick={() => setActiveTab('potential')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'potential' ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <PlusCircle size={20} /> العملاء المحتملون
          </button>
          <button onClick={() => setActiveTab('clients')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'clients' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}>
            <Users size={20} /> إدارة العملاء
          </button>
          <button onClick={() => setActiveTab('tasks')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'tasks' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}>
            <CalendarCheck size={20} /> متابعة المتأخرات
          </button>
          <button onClick={() => setActiveTab('installment_calendar')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'installment_calendar' ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <CalendarRange size={20} /> تقويم الاستحقاقات
          </button>
          <button onClick={() => setActiveTab('followup_calendar')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'followup_calendar' ? 'bg-blue-600/10 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
            <CalendarDays size={20} /> التقويم والمتابعات
          </button>
          <button onClick={() => setActiveTab('completed_tasks')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'completed_tasks' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}>
            <CheckCircle size={20} /> المهام المنجزة
          </button>
          <button onClick={() => setActiveTab('ai')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'ai' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}>
            <Activity size={20} /> تحليل المنتجات
          </button>
          <button onClick={() => setActiveTab('segmentation')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'segmentation' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}>
            <PieChart size={20} /> تقسيم المحفظة
          </button>
          <button onClick={() => setActiveTab('settings')} className={`w-full text-right p-3 rounded-xl flex items-center flex-row-reverse justify-end gap-3 font-medium transition-all ${activeTab === 'settings' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800'}`}>
            <Settings size={20} /> الإعدادات
          </button>
        </nav>
        <div className="p-4 border-t border-slate-800 text-right">
          <div className="bg-slate-800 p-3 rounded-xl">
            <p className="text-xs text-slate-500 mb-1">مسؤول المنطقة</p>
            <p className="text-sm font-bold">مصطفى ايمن غانم</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-slate-50">
        {/* Top Header */}
        <header className="h-14 md:h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 flex-row-reverse z-10">
          <div className="flex items-center flex-row-reverse gap-3 md:gap-6">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-xs text-slate-500">تاريخ اليوم</span>
              <span className="text-sm font-semibold">{new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
            <button onClick={() => setActiveTab('add')} className="bg-blue-600 text-white w-10 h-10 md:w-auto md:px-4 md:py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition shrink-0">
              <span className="hidden md:inline">إضافة تمويل</span> <PlusCircle size={20} className="md:w-4 md:h-4" />
            </button>
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="theme-toggle h-10 w-10 rounded-lg flex items-center justify-center transition-colors"
              aria-label={theme === 'light' ? 'تفعيل المظهر الليلي' : 'تفعيل المظهر النهاري'}
              title={theme === 'light' ? 'المظهر الليلي' : 'المظهر النهاري'}
            >
              {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
            </button>
          </div>
          <div className="flex items-center gap-2 w-full max-w-[200px] md:max-w-xs md:w-1/3 mr-auto md:mr-0 relative z-50">
            <div className="relative w-full">
              <span className="absolute inset-y-0 right-3 flex items-center text-slate-400 pointer-events-none">
                 <Search size={16} />
              </span>
              <input 
                 type="text" 
                 placeholder="بحث ذكي بالاسم، رقم الهاتف، النشاط، كود المنتج..." 
                 className="w-full bg-slate-100 border border-transparent rounded-lg py-2 pl-2 pr-10 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-right transition-colors" 
                 value={globalSearchQuery} 
                 onChange={(e) => {
                   setGlobalSearchQuery(e.target.value);
                   setShowGlobalSearchResults(true);
                 }} 
                 onFocus={() => setShowGlobalSearchResults(true)}
              />
              {showGlobalSearchResults && globalSearchQuery && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowGlobalSearchResults(false)}></div>
                  <div className="absolute top-full right-0 mt-2 w-[calc(100vw-32px)] md:w-[400px] bg-white border border-slate-200 shadow-xl rounded-xl z-50 max-h-[70vh] overflow-y-auto">
                    <div className="p-2 border-b border-slate-100 sticky top-0 bg-white">
                      <span className="text-xs font-bold text-slate-500">نتائج البحث</span>
                    </div>
                    {(() => {
                      const lowerQuery = globalSearchQuery.toLowerCase();
                      const results = clients.filter(c => 
                        c.name.toLowerCase().includes(lowerQuery) || 
                        c.business.toLowerCase().includes(lowerQuery) || 
                        (c.phone && c.phone.includes(lowerQuery)) ||
                        (c.productCode && c.productCode.toLowerCase().includes(lowerQuery))
                      );
                      
                      if (results.length === 0) {
                        return <div className="p-4 text-center text-sm text-slate-500">لا توجد نتائج مطابقة</div>;
                      }

                      return results.map(client => (
                        <div 
                          key={client.id} 
                          className="flex items-center justify-between p-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors text-right"
                          onClick={() => {
                            setViewingClientDetails(client);
                            setShowGlobalSearchResults(false);
                            setGlobalSearchQuery('');
                          }}
                        >
                          <div>
                            <div className="font-bold text-sm text-slate-800"><ClientName client={client} /></div>
                            <div className="text-xs text-slate-500 mt-1 flex gap-2">
                               <span>{client.business}</span>
                               {client.productCode && <span className="bg-slate-200 px-1 rounded">{client.productCode}</span>}
                            </div>
                          </div>
                          <div className="text-left">
                            <div className={`text-xs font-bold px-2 py-1 rounded ${getClientStatus(client) === 'منتظم' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {getClientStatus(client)}
                            </div>
                            {client.phone && <div className="text-xs text-slate-400 mt-1 font-mono">{client.phone}</div>}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </>
              )}
            </div>
           </div>
        </header>

        {/* Dynamic Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 w-full block">
          {activeTab === 'dashboard' && <DashboardScreen />}
          {activeTab === 'portfolio' && <PortfolioScreen />}
          {activeTab === 'advanced_analytics' && (
            <Suspense fallback={<div className="p-8 text-center text-slate-500">جار تحميل التحليلات...</div>}>
              <AdvancedAnalyticsScreen
                clients={clients}
                onViewClientDetails={setViewingClientDetails}
                settings={settings}
              />
            </Suspense>
          )}
          {activeTab === 'potential' && <PotentialClientsScreen />}
          {activeTab === 'clients' && <ClientsScreen />}
          {activeTab === 'add' && <AddClientScreen />}
          {activeTab === 'tasks' && (
            <TasksScreen
              clients={clients}
              completedTasks={completedTasks}
              setCompletedTasks={setCompletedTasks}
              setViewingClientDetails={setViewingClientDetails}
              onScheduleFollowUp={handleScheduleFollowUpForClient}
            />
          )}
          {activeTab === 'installment_calendar' && (
            <Suspense fallback={<div className="p-8 text-center text-slate-500">جار تحميل تقويم الاستحقاقات...</div>}>
              <InstallmentCalendarScreen
                clients={clients}
                onViewClientDetails={setViewingClientDetails}
                onScheduleFollowUp={handleScheduleFollowUpForClient}
              />
            </Suspense>
          )}
          {activeTab === 'followup_calendar' && (
            <Suspense fallback={<div className="p-8 text-center text-slate-500">جار تحميل التقويم والمتابعات...</div>}>
              <FollowUpCalendarScreen
                clients={[...clients, ...potentialClients.map(lead => ({ ...lead, clientType: 'عميل محتمل' }))]}
                onViewClientDetails={setViewingClientDetails}
                onNavigateToSettings={() => setActiveTab('settings')}
                pendingAddForClient={followUpRequest}
                onConsumePendingAdd={() => setFollowUpRequest(null)}
              />
            </Suspense>
          )}
          {activeTab === 'completed_tasks' && <CompletedTasksScreen />}
          {activeTab === 'ai' && <AIScreen />}
          {activeTab === 'segmentation' && <SegmentationScreen />}
          {activeTab === 'settings' && <SettingsScreen />}
        </main>

        {/* Bottom Navigation - Mobile Only */}
        <nav className="flex-none md:hidden w-full bg-white border-t border-slate-200 px-2 py-2 pb-safe shrink-0 z-30">
          <div className="flex overflow-x-auto hide-scrollbar gap-2 px-2 justify-between">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center px-1 py-1 min-w-[64px] flex-1 transition-colors shrink-0 ${
                activeTab === item.id ? 'text-blue-600' : 'text-slate-400'
              }`}
            >
              {React.cloneElement(item.icon as React.ReactElement, { size: activeTab === item.id ? 24 : 20 })}
              <span className={`text-[9px] mt-1 whitespace-nowrap ${activeTab === item.id ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
      </div>

      {/* Global Client Details Modal */}
      {viewingClientDetails && (
        <ClientDetailsModal 
          client={viewingClientDetails} 
          onClose={() => setViewingClientDetails(null)} 
        />
      )}

      {/* CSS For hiding scrollbar globally */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
