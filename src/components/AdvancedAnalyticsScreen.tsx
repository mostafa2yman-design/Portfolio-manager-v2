import React, { useState, useMemo } from 'react';
import { 
  PieChart, TrendingUp, AlertTriangle, CheckCircle, ShieldAlert, 
  Users, Briefcase, ArrowUpDown, Search, Download, FileSpreadsheet, 
  ChevronDown, ChevronUp, PhoneCall, MapPin, Eye, Info,
  Layers, BarChart3, AlertCircle, Percent, DollarSign, Activity
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { getClientDelay, getClientStatus, getArrearsAmount, calculateRiskScore, extractClientRegion } from '../utils/portfolio';

interface AdvancedAnalyticsScreenProps {
  clients: any[];
  onViewClientDetails: (client: any) => void;
  onAddSampleClients?: (samples: any[]) => void;
  settings?: any;
}

export interface AgingTierData {
  count: number;
  balance: number;
  arrears?: number;
}

export interface StandardAgingBuckets {
  s0: AgingTierData;
  s1_2: AgingTierData;
  s3_30: AgingTierData;
  s31_60: AgingTierData;
  s61_90: AgingTierData;
  s90_plus: AgingTierData;
}

export const calculateStandardAgingBuckets = (clientList: any[]): StandardAgingBuckets => {
  const regular = clientList.filter(c => getClientStatus(c) === 'منتظم');
  const getSeg = (min: number, max: number | null) => {
    const list = clientList.filter(c => {
      const d = getClientDelay(c);
      return max !== null ? (d >= min && d <= max) : d > min;
    });
    return {
      count: list.length,
      balance: list.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0),
      arrears: list.reduce((acc, c) => acc + getArrearsAmount(c), 0)
    };
  };

  return {
    s0: {
      count: regular.length,
      balance: regular.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0),
      arrears: 0
    },
    s1_2: getSeg(1, 2),
    s3_30: getSeg(3, 30),
    s31_60: getSeg(31, 60),
    s61_90: getSeg(61, 90),
    s90_plus: getSeg(90, null)
  };
};

export const StandardAgingBreakdown: React.FC<{
  agingBuckets: StandardAgingBuckets;
  title?: string;
  totalBalance?: number;
  totalCount?: number;
  subtitle?: string;
  compact?: boolean;
  selectedTierKey?: string | null;
  onSelectTier?: (tierKey: string) => void;
}> = ({ 
  agingBuckets, 
  title = "تقسيم العملاء الموحد (عدد وقيمة):", 
  totalBalance, 
  totalCount, 
  subtitle, 
  compact = false,
  selectedTierKey,
  onSelectTier
}) => {
  const tiers = [
    {
      key: 's0',
      label: 'عملاء منتظمون',
      count: agingBuckets.s0.count,
      balance: agingBuckets.s0.balance,
      arrears: agingBuckets.s0.arrears,
      bg: 'bg-emerald-50/90 border-emerald-200 text-emerald-950',
      activeRing: 'ring-2 ring-emerald-500 shadow-sm',
      dot: 'bg-emerald-500',
      textAccent: 'text-emerald-700'
    },
    {
      key: 's1_2',
      label: 'متأخرون 1-2 يوم',
      count: agingBuckets.s1_2.count,
      balance: agingBuckets.s1_2.balance,
      arrears: agingBuckets.s1_2.arrears,
      bg: 'bg-blue-50/90 border-blue-200 text-blue-950',
      activeRing: 'ring-2 ring-blue-500 shadow-sm',
      dot: 'bg-blue-500',
      textAccent: 'text-blue-700'
    },
    {
      key: 's3_30',
      label: 'متأخرون 3 : 30 يوم',
      count: agingBuckets.s3_30.count,
      balance: agingBuckets.s3_30.balance,
      arrears: agingBuckets.s3_30.arrears,
      bg: 'bg-amber-50/90 border-amber-200 text-amber-950',
      activeRing: 'ring-2 ring-amber-500 shadow-sm',
      dot: 'bg-amber-500',
      textAccent: 'text-amber-700'
    },
    {
      key: 's31_60',
      label: 'متأخرون 31 : 60 يوم',
      count: agingBuckets.s31_60.count,
      balance: agingBuckets.s31_60.balance,
      arrears: agingBuckets.s31_60.arrears,
      bg: 'bg-orange-50/90 border-orange-200 text-orange-950',
      activeRing: 'ring-2 ring-orange-500 shadow-sm',
      dot: 'bg-orange-500',
      textAccent: 'text-orange-700'
    },
    {
      key: 's61_90',
      label: 'متأخرون 61 : 90 يوم',
      count: agingBuckets.s61_90.count,
      balance: agingBuckets.s61_90.balance,
      arrears: agingBuckets.s61_90.arrears,
      bg: 'bg-rose-50/90 border-rose-200 text-rose-950',
      activeRing: 'ring-2 ring-rose-500 shadow-sm',
      dot: 'bg-rose-500',
      textAccent: 'text-rose-700'
    },
    {
      key: 's90_plus',
      label: 'متأخرون أكثر من 90 يوم',
      count: agingBuckets.s90_plus.count,
      balance: agingBuckets.s90_plus.balance,
      arrears: agingBuckets.s90_plus.arrears,
      bg: 'bg-red-50/95 border-red-200 text-red-950',
      activeRing: 'ring-2 ring-red-700 shadow-sm',
      dot: 'bg-red-700',
      textAccent: 'text-red-700'
    }
  ];

  return (
    <div className={`bg-slate-50/80 rounded-xl p-3 border border-slate-200/90 my-2.5 ${compact ? 'text-xs' : ''}`}>
      {title && (
        <div className="flex flex-wrap justify-between items-center mb-2 pb-1.5 border-b border-slate-200/80 text-xs gap-2">
          <span className="font-black text-slate-800 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
            {title}
          </span>
          <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono">
            {totalCount !== undefined && <span>إجمالي: <strong className="text-slate-800">{totalCount}</strong> عميل</span>}
            {totalBalance !== undefined && <span>رصيد: <strong className="text-slate-800">{totalBalance.toLocaleString()}</strong> ج</span>}
          </div>
        </div>
      )}

      {subtitle && <p className="text-[10px] text-slate-500 mb-2 leading-tight font-medium">{subtitle}</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {tiers.map((t) => {
          const isSelected = selectedTierKey === t.key;
          return (
            <div
              key={t.key}
              onClick={() => onSelectTier && onSelectTier(t.key)}
              className={`p-2.5 rounded-lg border flex flex-col justify-between transition-all ${t.bg} ${
                onSelectTier ? 'cursor-pointer hover:shadow-xs' : ''
              } ${isSelected ? t.activeRing : ''}`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10.5px] font-black truncate flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${t.dot} shrink-0 inline-block`}></span>
                  {t.label}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-baseline text-[10px]">
                  <span className="text-slate-500 font-bold">العدد:</span>
                  <span className="font-mono font-black text-xs text-slate-900">
                    {t.count} <span className="text-[9px] font-normal text-slate-500">عميل</span>
                  </span>
                </div>

                <div className="flex justify-between items-baseline text-[10px] pt-0.5 border-t border-slate-200/60">
                  <span className="text-slate-500 font-bold">القيمة:</span>
                  <span className={`font-mono font-black text-xs ${t.textAccent}`}>
                    {t.balance.toLocaleString()} <span className="text-[8px] font-normal opacity-70">ج</span>
                  </span>
                </div>

                {t.arrears !== undefined && t.arrears > 0 && (
                  <div className="flex justify-between items-baseline text-[9px] pt-0.5 text-slate-500">
                    <span className="font-medium">متأخرات:</span>
                    <span className="font-mono font-bold text-rose-700">
                      {t.arrears.toLocaleString()} ج
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdvancedAnalyticsScreen: React.FC<AdvancedAnalyticsScreenProps> = ({
  clients,
  onViewClientDetails,
  onAddSampleClients,
  settings
}) => {
  // Segmentation Sub-tabs
  const [selectedSegmentationType, setSelectedSegmentationType] = useState<'activity' | 'region' | 'aging' | 'brackets' | 'client_type'>('activity');
  
  // Search & Filter controls for Activity Breakdown
  const [searchActivityQuery, setSearchActivityQuery] = useState('');
  const [activityStatusFilter, setActivityStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'balance' | 'risk_pct' | 'arrears' | 'clients_count' | 'name'>('balance');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');
  
  // Expanded activities for drilling down into clients
  const [expandedActivities, setExpandedActivities] = useState<Record<string, boolean>>({});

  const toggleActivityExpand = (activityName: string) => {
    setExpandedActivities(prev => ({
      ...prev,
      [activityName]: !prev[activityName]
    }));
  };

  // Search & Filter controls for Region Breakdown
  const [searchRegionQuery, setSearchRegionQuery] = useState('');
  const [regionStatusFilter, setRegionStatusFilter] = useState<string>('all');
  const [regionSortBy, setRegionSortBy] = useState<'balance' | 'risk_pct' | 'arrears' | 'clients_count' | 'name'>('balance');
  const [regionSortDirection, setRegionSortDirection] = useState<'desc' | 'asc'>('desc');
  const [expandedRegions, setExpandedRegions] = useState<Record<string, boolean>>({});

  const toggleRegionExpand = (regionName: string) => {
    setExpandedRegions(prev => ({
      ...prev,
      [regionName]: !prev[regionName]
    }));
  };

  // State for interactive Aging Tier Drill-Down
  const [selectedAgingTier, setSelectedAgingTier] = useState<string | null>(null);

  // Expanded states for Loan Brackets & Client Types
  const [expandedBrackets, setExpandedBrackets] = useState<Record<string, boolean>>({});
  const [expandedClientTypes, setExpandedClientTypes] = useState<Record<string, boolean>>({});

  const toggleBracketExpand = (bracketLabel: string) => {
    setExpandedBrackets(prev => ({ ...prev, [bracketLabel]: !prev[bracketLabel] }));
  };

  const toggleClientTypeExpand = (typeKey: string) => {
    setExpandedClientTypes(prev => ({ ...prev, [typeKey]: !prev[typeKey] }));
  };

  // 1. Overall Portfolio Aggregate Stats
  const totalPortfolioBalance = useMemo(() => {
    return clients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
  }, [clients]);

  // Overall Portfolio Standard 6-Tier Aging Buckets (المعيار الموحد الثابت)
  const totalPortfolioAgingBuckets = useMemo(() => {
    return calculateStandardAgingBuckets(clients);
  }, [clients]);

  const totalPortfolioArrears = useMemo(() => {
    return clients.reduce((acc, c) => acc + getArrearsAmount(c), 0);
  }, [clients]);

  const totalPortfolioPAR30 = useMemo(() => {
    return clients
      .filter(c => getClientDelay(c) > 30)
      .reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
  }, [clients]);

  const totalPortfolioPAR30Count = useMemo(() => {
    return clients.filter(c => getClientDelay(c) > 30).length;
  }, [clients]);

  const totalLateClientsCount = useMemo(() => {
    return clients.filter(c => getClientStatus(c) === 'متأخر').length;
  }, [clients]);

  const overallPortfolioRiskPct = useMemo(() => {
    return totalPortfolioBalance > 0 ? (totalPortfolioPAR30 / totalPortfolioBalance) * 100 : 0;
  }, [totalPortfolioBalance, totalPortfolioPAR30]);

  // 2. Activity Breakdown Calculation
  const activitiesStats = useMemo(() => {
    const activityMap: Record<string, any[]> = {};

    clients.forEach(c => {
      const rawBusiness = (c.business || '').trim();
      const activityName = rawBusiness !== '' ? rawBusiness : 'نشاط غير محدد';
      if (!activityMap[activityName]) {
        activityMap[activityName] = [];
      }
      activityMap[activityName].push(c);
    });

    const list = Object.entries(activityMap).map(([name, actClients]) => {
      const count = actClients.length;
      const totalBalance = actClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      const regularClients = actClients.filter(c => getClientStatus(c) === 'منتظم');
      const lateClients = actClients.filter(c => getClientStatus(c) === 'متأخر');
      
      const regularCount = regularClients.length;
      const regularBalance = regularClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      const lateCount = lateClients.length;
      const lateBalance = lateClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      const arrearsAmount = actClients.reduce((acc, c) => acc + getArrearsAmount(c), 0);
      
      // PAR > 30 days (standard microfinance risk definition)
      const par30Clients = actClients.filter(c => getClientDelay(c) > 30);
      const par30Count = par30Clients.length;
      const par30Balance = par30Clients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      // PAR 90+ days (high risk / default)
      const par90Clients = actClients.filter(c => getClientDelay(c) > 90);
      const par90Count = par90Clients.length;
      const par90Balance = par90Clients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);

      const riskPercentage = totalBalance > 0 ? (par30Balance / totalBalance) * 100 : 0;
      const concentrationPercentage = totalPortfolioBalance > 0 ? (totalBalance / totalPortfolioBalance) * 100 : 0;
      const riskContributionToTotal = totalPortfolioPAR30 > 0 ? (par30Balance / totalPortfolioPAR30) * 100 : 0;

      // Standard fixed aging segments (عملاء منتظمون، متأخرون 1-2 يوم، 3-30، 31-60، 61-90، +90 يوم)
      const agingBuckets = calculateStandardAgingBuckets(actClients);

      // Risk classification & recommendations
      let riskLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical' = 'safe';
      let riskLabel = 'آمن وممتاز';
      let riskBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      let grantStatus = 'مسموح بالتوسع';
      let grantStatusClass = 'text-emerald-700 bg-emerald-50';
      let recommendation = 'أداء سداد متميز ونسبة التزام عالية. يُوصى بتجديد التمويل وزيادة المبالغ.';

      if (riskPercentage >= 30 || (lateCount > 0 && lateCount / count > 0.5)) {
        riskLevel = 'critical';
        riskLabel = 'خطر حرج';
        riskBadgeClass = 'bg-red-50 text-red-700 border-red-200';
        grantStatus = 'موقوف المنح';
        grantStatusClass = 'text-red-700 bg-red-50';
        recommendation = 'نسبة تعثر مرتفعة جداً وتراكم متأخرات. إيقاف المنح الجديد والتركيز على خطط تحصيل صارمة.';
      } else if (riskPercentage >= 15 || par30Count >= 2) {
        riskLevel = 'high';
        riskLabel = 'خطر مرتفع';
        riskBadgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
        grantStatus = 'تشديد وضمانات';
        grantStatusClass = 'text-rose-700 bg-rose-50';
        recommendation = 'ديون معرضة للخطر تتجاوز المعدل المقبول. يلزم اشتراط ضامن إضافي وزيارات ميدانية أسبوعية.';
      } else if (riskPercentage >= 5 || lateCount > 0) {
        riskLevel = 'medium';
        riskLabel = 'خطر متوسط';
        riskBadgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
        grantStatus = 'متابعة دورية';
        grantStatusClass = 'text-amber-700 bg-amber-50';
        recommendation = 'يوجد تأخيرات محدودة دون 30 يوماً. تكثيف الاتصال والتذكير بمواعيد الاستحقاق.';
      } else if (lateCount === 0 && count > 0) {
        riskLevel = 'safe';
        riskLabel = 'منتظم بالكامل';
        riskBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        grantStatus = 'أولوية منح';
        grantStatusClass = 'text-emerald-700 bg-emerald-50';
        recommendation = 'لا توجد أي تأخيرات في هذا النشاط. قطاع مستقر ومثالي للنمو.';
      }

      return {
        name,
        clients: actClients,
        count,
        totalBalance,
        regularCount,
        regularBalance,
        lateCount,
        lateBalance,
        arrearsAmount,
        par30Count,
        par30Balance,
        par90Count,
        par90Balance,
        riskPercentage,
        concentrationPercentage,
        riskContributionToTotal,
        agingBuckets,
        riskLevel,
        riskLabel,
        riskBadgeClass,
        grantStatus,
        grantStatusClass,
        recommendation
      };
    });

    return list;
  }, [clients, totalPortfolioBalance, totalPortfolioPAR30]);

  // Filtered and Sorted Activities
  const filteredAndSortedActivities = useMemo(() => {
    let result = [...activitiesStats];

    if (searchActivityQuery.trim()) {
      const q = searchActivityQuery.toLowerCase().trim();
      result = result.filter(act => act.name.toLowerCase().includes(q));
    }

    if (activityStatusFilter === 'regular') {
      result = result.filter(act => act.lateCount === 0);
    } else if (activityStatusFilter === 'late') {
      result = result.filter(act => act.lateCount > 0);
    } else if (activityStatusFilter === 'par30') {
      result = result.filter(act => act.par30Count > 0);
    }

    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'balance') comparison = a.totalBalance - b.totalBalance;
      else if (sortBy === 'risk_pct') comparison = a.riskPercentage - b.riskPercentage;
      else if (sortBy === 'arrears') comparison = a.arrearsAmount - b.arrearsAmount;
      else if (sortBy === 'clients_count') comparison = a.count - b.count;
      else if (sortBy === 'name') comparison = a.name.localeCompare(b.name, 'ar');

      return sortDirection === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [activitiesStats, searchActivityQuery, activityStatusFilter, sortBy, sortDirection]);

  // Extreme activities metrics for top cards
  const topActivityByBalance = useMemo(() => {
    if (activitiesStats.length === 0) return null;
    return [...activitiesStats].sort((a, b) => b.totalBalance - a.totalBalance)[0];
  }, [activitiesStats]);

  const topActivityByRisk = useMemo(() => {
    if (activitiesStats.length === 0) return null;
    const withRisk = activitiesStats.filter(a => a.riskPercentage > 0);
    if (withRisk.length === 0) return null;
    return [...withRisk].sort((a, b) => b.riskPercentage - a.riskPercentage)[0];
  }, [activitiesStats]);

  // Export to Excel handler
  const handleExportActivitiesReport = () => {
    if (activitiesStats.length === 0) {
      alert('لا توجد بيانات أنشطة لتصديرها.');
      return;
    }

    const reportData = activitiesStats.map((act, idx) => ({
      'م': idx + 1,
      'النشاط / جهة العمل': act.name,
      'إجمالي عدد العملاء': act.count,
      'إجمالي رصيد التمويل (ج.م)': act.totalBalance,
      'نسبة التركيز من المحفظة (%)': `${act.concentrationPercentage.toFixed(2)}%`,
      'عملاء منتظمون (عدد)': act.agingBuckets.s0.count,
      'عملاء منتظمون (قيمة رصيد)': act.agingBuckets.s0.balance,
      'متأخرون 1-2 يوم (عدد)': act.agingBuckets.s1_2.count,
      'متأخرون 1-2 يوم (قيمة رصيد)': act.agingBuckets.s1_2.balance,
      'متأخرون 3-30 يوم (عدد)': act.agingBuckets.s3_30.count,
      'متأخرون 3-30 يوم (قيمة رصيد)': act.agingBuckets.s3_30.balance,
      'متأخرون 31-60 يوم (عدد)': act.agingBuckets.s31_60.count,
      'متأخرون 31-60 يوم (قيمة رصيد)': act.agingBuckets.s31_60.balance,
      'متأخرون 61-90 يوم (عدد)': act.agingBuckets.s61_90.count,
      'متأخرون 61-90 يوم (قيمة رصيد)': act.agingBuckets.s61_90.balance,
      'متأخرون أكثر من 90 يوم (عدد)': act.agingBuckets.s90_plus.count,
      'متأخرون أكثر من 90 يوم (قيمة رصيد)': act.agingBuckets.s90_plus.balance,
      'عدد العملاء المتأخرين': act.lateCount,
      'قيمة المتأخرات الإجمالية (ج.م)': act.arrearsAmount,
      'عدد ديون الخطر (PAR > 30)': act.par30Count,
      'قيمة ديون الخطر (PAR > 30) (ج.م)': act.par30Balance,
      'نسبة المخاطرة للنشاط (%)': `${act.riskPercentage.toFixed(2)}%`,
      'المساهمة في مخاطر المحفظة (%)': `${act.riskContributionToTotal.toFixed(2)}%`
    }));

    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'تقسيم المحفظة حسب النشاط');

    // Auto column widths
    const colWidths = [
      { wch: 5 }, { wch: 25 }, { wch: 16 }, { wch: 22 }, { wch: 24 },
      { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 18 },
      { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 22 },
      { wch: 22 }, { wch: 24 }, { wch: 18 }, { wch: 24 }, { wch: 22 },
      { wch: 26 }, { wch: 22 }, { wch: 26 }
    ];
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, `تقسيم_المحفظة_حسب_النشاط_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // 3. Region Breakdown Calculation (تحليل متطور حسب المنطقة)
  const regionsStats = useMemo(() => {
    const regionMap: Record<string, any[]> = {};

    clients.forEach(c => {
      const reg = extractClientRegion(c);
      const regionName = reg.trim() !== '' ? reg.trim() : 'منطقة غير محددة';
      if (!regionMap[regionName]) {
        regionMap[regionName] = [];
      }
      regionMap[regionName].push(c);
    });

    const list = Object.entries(regionMap).map(([name, regClients]) => {
      const count = regClients.length;
      const totalBalance = regClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      const regularClients = regClients.filter(c => getClientStatus(c) === 'منتظم');
      const lateClients = regClients.filter(c => getClientStatus(c) === 'متأخر');
      
      const regularCount = regularClients.length;
      const regularBalance = regularClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      const lateCount = lateClients.length;
      const lateBalance = lateClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      const arrearsAmount = regClients.reduce((acc, c) => acc + getArrearsAmount(c), 0);
      
      // PAR > 30 days (ديون في خطر)
      const par30Clients = regClients.filter(c => getClientDelay(c) > 30);
      const par30Count = par30Clients.length;
      const par30Balance = par30Clients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
      
      // PAR 90+ days
      const par90Clients = regClients.filter(c => getClientDelay(c) > 90);
      const par90Count = par90Clients.length;
      const par90Balance = par90Clients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);

      const riskPercentage = totalBalance > 0 ? (par30Balance / totalBalance) * 100 : 0;
      const concentrationPercentage = totalPortfolioBalance > 0 ? (totalBalance / totalPortfolioBalance) * 100 : 0;
      const riskContributionToTotal = totalPortfolioPAR30 > 0 ? (par30Balance / totalPortfolioPAR30) * 100 : 0;

      // Standard fixed aging segments (عملاء منتظمون، متأخرون 1-2 يوم، 3-30، 31-60، 61-90، +90 يوم)
      const agingBuckets = calculateStandardAgingBuckets(regClients);

      // Regional Risk classification & recommendations
      let riskLevel: 'safe' | 'low' | 'medium' | 'high' | 'critical' = 'safe';
      let riskLabel = 'آمن وممتاز';
      let riskBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      let grantStatus = 'مسموح بالتوسع الجغرافي';
      let grantStatusClass = 'text-emerald-700 bg-emerald-50';
      let recommendation = 'المنطقة تتميز بانضباط ائتماني عالي وتدفقات مستقرة. يُوصى بالتوسع التمويلي وزيادة الحصة السوقية.';

      if (riskPercentage >= 30 || (lateCount > 0 && lateCount / count > 0.5)) {
        riskLevel = 'critical';
        riskLabel = 'خطر حرج';
        riskBadgeClass = 'bg-red-50 text-red-700 border-red-200';
        grantStatus = 'موقوف المنح مؤقتاً';
        grantStatusClass = 'text-red-700 bg-red-50';
        recommendation = 'نسبة تعثر قطاعية عالية وتأخيرات حرجة. وقف منح قروض جديدة وتكثيف التحصيل الميداني.';
      } else if (riskPercentage >= 15 || par30Count >= 2) {
        riskLevel = 'high';
        riskLabel = 'خطر مرتفع';
        riskBadgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
        grantStatus = 'تشديد وضمانات';
        grantStatusClass = 'text-rose-700 bg-rose-50';
        recommendation = 'ديون معرضة للخطر تتجاوز المعدل. اشتراط ضامن قوي وزيارات أسبوعية لمسؤول المنطقة.';
      } else if (riskPercentage >= 5 || lateCount > 0) {
        riskLevel = 'medium';
        riskLabel = 'خطر متوسط';
        riskBadgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
        grantStatus = 'متابعة ميدانية دورية';
        grantStatusClass = 'text-amber-700 bg-amber-50';
        recommendation = 'يوجد تأخيرات طفيفة دون 30 يوماً. تكثيف التواصل والتأكد من استقرار الأعمال بالمنطقة.';
      } else if (lateCount === 0 && count > 0) {
        riskLevel = 'safe';
        riskLabel = 'منتظم بالكامل';
        riskBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        grantStatus = 'أولوية توسع';
        grantStatusClass = 'text-emerald-700 bg-emerald-50';
        recommendation = 'خالية تماماً من المتأخرات مع التزام كامل. منطقة نموذجية للنمو التمويلي.';
      }

      return {
        name,
        clients: regClients,
        count,
        totalBalance,
        regularCount,
        regularBalance,
        lateCount,
        lateBalance,
        arrearsAmount,
        par30Count,
        par30Balance,
        par90Count,
        par90Balance,
        riskPercentage,
        concentrationPercentage,
        riskContributionToTotal,
        agingBuckets,
        riskLevel,
        riskLabel,
        riskBadgeClass,
        grantStatus,
        grantStatusClass,
        recommendation
      };
    });

    return list;
  }, [clients, totalPortfolioBalance, totalPortfolioPAR30]);

  // Filtered and Sorted Regions
  const filteredAndSortedRegions = useMemo(() => {
    let result = [...regionsStats];

    if (searchRegionQuery.trim()) {
      const q = searchRegionQuery.toLowerCase().trim();
      result = result.filter(reg => reg.name.toLowerCase().includes(q));
    }

    if (regionStatusFilter === 'regular') {
      result = result.filter(reg => reg.lateCount === 0);
    } else if (regionStatusFilter === 'late') {
      result = result.filter(reg => reg.lateCount > 0);
    } else if (regionStatusFilter === 'par30') {
      result = result.filter(reg => reg.par30Count > 0);
    }

    result.sort((a, b) => {
      let comparison = 0;
      if (regionSortBy === 'balance') comparison = a.totalBalance - b.totalBalance;
      else if (regionSortBy === 'risk_pct') comparison = a.riskPercentage - b.riskPercentage;
      else if (regionSortBy === 'arrears') comparison = a.arrearsAmount - b.arrearsAmount;
      else if (regionSortBy === 'clients_count') comparison = a.count - b.count;
      else if (regionSortBy === 'name') comparison = a.name.localeCompare(b.name, 'ar');

      return regionSortDirection === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [regionsStats, searchRegionQuery, regionStatusFilter, regionSortBy, regionSortDirection]);

  // Extreme region metrics for top cards
  const topRegionByBalance = useMemo(() => {
    if (regionsStats.length === 0) return null;
    return [...regionsStats].sort((a, b) => b.totalBalance - a.totalBalance)[0];
  }, [regionsStats]);

  const topRegionByRisk = useMemo(() => {
    if (regionsStats.length === 0) return null;
    const withRisk = regionsStats.filter(r => r.riskPercentage > 0);
    if (withRisk.length === 0) return null;
    return [...withRisk].sort((a, b) => b.riskPercentage - a.riskPercentage)[0];
  }, [regionsStats]);

  // Export Regional Report to Excel
  const handleExportRegionsReport = () => {
    if (regionsStats.length === 0) {
      alert('لا توجد بيانات مناطق لتصديرها.');
      return;
    }

    const reportData = regionsStats.map((reg, idx) => ({
      'م': idx + 1,
      'المنطقة / المركز / المدينة': reg.name,
      'إجمالي عدد العملاء': reg.count,
      'إجمالي رصيد التمويل (ج.م)': reg.totalBalance,
      'نسبة التركيز من المحفظة (%)': `${reg.concentrationPercentage.toFixed(2)}%`,
      'عملاء منتظمون (عدد)': reg.agingBuckets.s0.count,
      'عملاء منتظمون (قيمة رصيد)': reg.agingBuckets.s0.balance,
      'متأخرون 1-2 يوم (عدد)': reg.agingBuckets.s1_2.count,
      'متأخرون 1-2 يوم (قيمة رصيد)': reg.agingBuckets.s1_2.balance,
      'متأخرون 3-30 يوم (عدد)': reg.agingBuckets.s3_30.count,
      'متأخرون 3-30 يوم (قيمة رصيد)': reg.agingBuckets.s3_30.balance,
      'متأخرون 31-60 يوم (عدد)': reg.agingBuckets.s31_60.count,
      'متأخرون 31-60 يوم (قيمة رصيد)': reg.agingBuckets.s31_60.balance,
      'متأخرون 61-90 يوم (عدد)': reg.agingBuckets.s61_90.count,
      'متأخرون 61-90 يوم (قيمة رصيد)': reg.agingBuckets.s61_90.balance,
      'متأخرون أكثر من 90 يوم (عدد)': reg.agingBuckets.s90_plus.count,
      'متأخرون أكثر من 90 يوم (قيمة رصيد)': reg.agingBuckets.s90_plus.balance,
      'عدد العملاء المتأخرين': reg.lateCount,
      'قيمة المتأخرات الإجمالية (ج.م)': reg.arrearsAmount,
      'عدد ديون الخطر (PAR > 30)': reg.par30Count,
      'قيمة ديون الخطر (PAR > 30) (ج.م)': reg.par30Balance,
      'نسبة المخاطرة للمنطقة (%)': `${reg.riskPercentage.toFixed(2)}%`,
      'المساهمة في مخاطر المحفظة (%)': `${reg.riskContributionToTotal.toFixed(2)}%`
    }));

    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'تقسيم المحفظة حسب المنطقة');

    const colWidths = [
      { wch: 5 }, { wch: 25 }, { wch: 16 }, { wch: 22 }, { wch: 24 },
      { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 18 },
      { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 22 },
      { wch: 22 }, { wch: 24 }, { wch: 18 }, { wch: 24 }, { wch: 22 },
      { wch: 26 }, { wch: 22 }, { wch: 26 }
    ];
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, `تقسيم_المحفظة_حسب_المنطقة_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="flex flex-col gap-6 text-right" dir="rtl">
      
      {/* Top Header & Page Identity */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <TrendingUp size={22} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">تحليلات متطورة للمحفظة</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                دراسة تفصيلية لهيكل المحفظة، تقسيمات الأنشطة، ورصد المخاطر النوعية والقطاعية
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedSegmentationType === 'region' ? (
            <button
              onClick={handleExportRegionsReport}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold py-2.5 px-4 rounded-xl transition flex items-center gap-2"
            >
              <FileSpreadsheet size={16} /> تصدير تقرير المناطق (Excel)
            </button>
          ) : (
            <button
              onClick={handleExportActivitiesReport}
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold py-2.5 px-4 rounded-xl transition flex items-center gap-2"
            >
              <FileSpreadsheet size={16} /> تصدير تقرير الأنشطة (Excel)
            </button>
          )}
        </div>
      </div>

      {/* Segmentation Types Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3 px-2">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-blue-600" />
            <span className="text-xs font-black text-slate-800">أنواع تقسيمات المحفظة المتاحة:</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            اختر نوع التقسيم لتحليل المحفظة وتحديد بؤر المخاطر
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
          <button
            onClick={() => setSelectedSegmentationType('activity')}
            className={`p-3 rounded-xl text-right transition-all flex flex-col gap-1 border ${
              selectedSegmentationType === 'activity'
                ? 'bg-blue-50/60 border-blue-500 text-blue-900 ring-2 ring-blue-100 shadow-sm'
                : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black flex items-center gap-1.5">
                <Briefcase size={15} className="text-blue-600" /> تقسيم حسب النشاط
              </span>
              <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded">
                النوع الأول
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              توزيع العملاء والأرصدة والمخاطر عدداً وقيمة لكل نشاط
            </p>
          </button>

          <button
            onClick={() => setSelectedSegmentationType('region')}
            className={`p-3 rounded-xl text-right transition-all flex flex-col gap-1 border ${
              selectedSegmentationType === 'region'
                ? 'bg-blue-50/60 border-blue-500 text-blue-900 ring-2 ring-blue-100 shadow-sm'
                : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black flex items-center gap-1.5">
                <MapPin size={15} className="text-indigo-600" /> تقسيم حسب المنطقة
              </span>
              <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded">
                تحليل جغرافي
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              توزيع العملاء والأرصدة ومخاطر التعثر لكل مدينة ومنطقة
            </p>
          </button>

          <button
            onClick={() => setSelectedSegmentationType('aging')}
            className={`p-3 rounded-xl text-right transition-all flex flex-col gap-1 border ${
              selectedSegmentationType === 'aging'
                ? 'bg-blue-50/60 border-blue-500 text-blue-900 ring-2 ring-blue-100 shadow-sm'
                : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black flex items-center gap-1.5">
                <AlertTriangle size={15} className="text-amber-600" /> فئات التأخير (PAR)
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              أعمار الديون والانتظام (1-2، 3-30، 31-60، 61-90، +90)
            </p>
          </button>

          <button
            onClick={() => setSelectedSegmentationType('brackets')}
            className={`p-3 rounded-xl text-right transition-all flex flex-col gap-1 border ${
              selectedSegmentationType === 'brackets'
                ? 'bg-blue-50/60 border-blue-500 text-blue-900 ring-2 ring-blue-100 shadow-sm'
                : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black flex items-center gap-1.5">
                <DollarSign size={15} className="text-emerald-600" /> شرائح مبالغ التمويل
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              تدرج مبالغ القروض من متناهي الصغر إلى الشرائح الأعلى
            </p>
          </button>

          <button
            onClick={() => setSelectedSegmentationType('client_type')}
            className={`p-3 rounded-xl text-right transition-all flex flex-col gap-1 border ${
              selectedSegmentationType === 'client_type'
                ? 'bg-blue-50/60 border-blue-500 text-blue-900 ring-2 ring-blue-100 shadow-sm'
                : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black flex items-center gap-1.5">
                <Users size={15} className="text-purple-600" /> نوع العميل (جديد / مجدد)
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              مقارنة الجودة الائتمانية بين العملاء الجدد والمجددين
            </p>
          </button>
        </div>
      </div>

      {/* Overview Stat Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] text-slate-400 font-bold">إجمالي الأنشطة المسجلة</span>
              <Briefcase size={16} className="text-blue-400" />
            </div>
            <div className="text-2xl font-black font-mono tracking-tight mt-1">
              {activitiesStats.length} <span className="text-xs font-normal text-slate-400">نشاط</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>إجمالي العملاء:</span>
            <span className="font-bold text-white font-mono">{clients.length} عميل</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] text-slate-500 font-bold">إجمالي رصيد الأنشطة</span>
              <DollarSign size={16} className="text-emerald-600" />
            </div>
            <div className="text-xl md:text-2xl font-black text-slate-900 font-mono tracking-tight mt-1">
              {totalPortfolioBalance.toLocaleString()} <span className="text-xs font-normal text-slate-400">ج.م</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
            <span>متوسط رصيد النشاط:</span>
            <span className="font-bold text-slate-800 font-mono">
              {activitiesStats.length > 0 ? Math.round(totalPortfolioBalance / activitiesStats.length).toLocaleString() : 0} ج
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] text-slate-500 font-bold">المتأخرات وديون الخطر (PAR30)</span>
              <AlertTriangle size={16} className="text-rose-600" />
            </div>
            <div className="text-xl md:text-2xl font-black text-rose-700 font-mono tracking-tight mt-1">
              {totalPortfolioPAR30.toLocaleString()} <span className="text-xs font-normal text-slate-400">ج.م</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] flex justify-between">
            <span className="text-slate-500">معدل مخاطر المحفظة:</span>
            <span className={`font-black font-mono ${overallPortfolioRiskPct > 15 ? 'text-rose-600' : 'text-slate-700'}`}>
              {overallPortfolioRiskPct.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] text-slate-500 font-bold">إجمالي الأقساط المتأخرة</span>
              <ShieldAlert size={16} className="text-amber-600" />
            </div>
            <div className="text-xl md:text-2xl font-black text-amber-700 font-mono tracking-tight mt-1">
              {totalPortfolioArrears.toLocaleString()} <span className="text-xs font-normal text-slate-400">ج.م</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] flex justify-between">
            <span className="text-slate-500">عملاء في تأخير:</span>
            <span className="font-bold text-amber-800 font-mono">{totalLateClientsCount} عميل</span>
          </div>
        </div>
      </div>

      {/* Unified Client Breakdown (Fixed Across All Portfolio Segmentations) */}
      {clients.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-sm">
          <StandardAgingBreakdown
            agingBuckets={totalPortfolioAgingBuckets}
            title="تقسيم العملاء الثابت لإجمالي المحفظة (المعيار الموحد لكافة التقسيمات):"
            totalCount={clients.length}
            totalBalance={totalPortfolioBalance}
            subtitle="التقسيم الإلزامي الموحد: عملاء منتظمون، متأخرون 1-2 يوم، متأخرون 3 : 30 يوم، متأخرون 31 : 60 يوم، متأخرون 61 : 90 يوم، ومتأخرون أكثر من 90 يوم (عدداً وقيمة)"
          />
        </div>
      )}

      {/* Empty State warning */}
      {clients.length === 0 && (
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Briefcase size={28} />
          </div>
          <h3 className="text-base font-bold text-slate-800">لا توجد بيانات عملاء مسجلة بالمحفظة حالياً</h3>
          <p className="text-xs text-slate-500 max-w-md">
            يمكنك استيراد ملف إكسل من شاشة الإعدادات أو إضافة عملاء جدد للبدء في استعراض التحليلات المتطورة للمحفظة.
          </p>
        </div>
      )}

      {/* Main View: Activity Breakdown & Risks */}
      {selectedSegmentationType === 'activity' && clients.length > 0 && (
        <>
          {/* Section 1: Portfolio Breakdown by Activity Controls & Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm flex flex-col gap-5">
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base md:text-lg font-black text-slate-900 flex items-center gap-2">
                  <Briefcase size={20} className="text-blue-600" />
                  تقسيم المحفظة حسب النشاط (الأرصدة والمخاطر عدداً وقيمة)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  عرض كل نشاط مع عدد عملائه، إجمالي أرصدته القائمة، ومخاطره عدداً وقيمة وتصنيفه الائتماني
                </p>
              </div>

              {/* Filters & Sorting */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Search Activity */}
                <div className="relative min-w-[200px]">
                  <Search size={14} className="absolute right-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="ابحث عن نشاط..."
                    value={searchActivityQuery}
                    onChange={(e) => setSearchActivityQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs focus:bg-white focus:border-blue-500 outline-none text-right font-medium"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={activityStatusFilter}
                  onChange={(e) => setActivityStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-xs font-bold outline-none"
                >
                  <option value="all">جميع الأنشطة</option>
                  <option value="regular">منتظمة بالكامل (0 تأخير)</option>
                  <option value="late">بها عملاء متأخرون</option>
                  <option value="par30">بها ديون في خطر (PAR &gt; 30)</option>
                </select>

                {/* Sort By */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-xs font-bold outline-none"
                >
                  <option value="balance">ترتيب: أعلى رصيد</option>
                  <option value="risk_pct">ترتيب: أعلى نسبة مخاطر %</option>
                  <option value="arrears">ترتيب: أعلى متأخرات (ج)</option>
                  <option value="clients_count">ترتيب: أكثر عملاء</option>
                  <option value="name">ترتيب: أبجدياً</option>
                </select>

                {/* Sort Direction Toggle */}
                <button
                  onClick={() => setSortDirection(prev => prev === 'desc' ? 'asc' : 'desc')}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2 rounded-xl text-slate-600 transition"
                  title={sortDirection === 'desc' ? 'تنازلي' : 'تصاعدي'}
                >
                  <ArrowUpDown size={14} />
                </button>
              </div>
            </div>

            {/* Quick Activity Highlighting Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 font-bold text-xs">
                  1
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 font-bold block">النشاط الأكبر رصيداً بالمحفظة</span>
                  <span className="text-xs font-black text-slate-800 truncate block">
                    {topActivityByBalance ? topActivityByBalance.name : 'لا يوجد'} 
                    {topActivityByBalance && ` (${topActivityByBalance.totalBalance.toLocaleString()} ج)`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 font-bold text-xs">
                  !
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 font-bold block">النشاط الأكثر عرضة للمخاطر (PAR30)</span>
                  <span className="text-xs font-black text-rose-700 truncate block">
                    {topActivityByRisk ? `${topActivityByRisk.name} (${topActivityByRisk.riskPercentage.toFixed(1)}%)` : 'لا توجد مخاطر مسجلة'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold text-xs">
                  ✓
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 font-bold block">الأنشطة المنتظمة الخالية من التعثر</span>
                  <span className="text-xs font-black text-emerald-700 truncate block">
                    {activitiesStats.filter(a => a.lateCount === 0).length} أنشطة بنسبة انتظام 100%
                  </span>
                </div>
              </div>
            </div>

            {/* Activities Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
              {filteredAndSortedActivities.map((act) => {
                const isExpanded = !!expandedActivities[act.name];

                return (
                  <div
                    key={act.name}
                    className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Activity Card Header */}
                      <div className="flex justify-between items-start gap-2 mb-4 border-b border-slate-100 pb-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-slate-900 truncate">
                              {act.name}
                            </h3>
                            <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-md font-mono">
                              {act.count} {act.count === 1 ? 'عميل' : 'عملاء'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            حصة النشاط: <strong className="text-slate-600 font-mono">{act.concentrationPercentage.toFixed(1)}%</strong> من المحفظة
                          </p>
                        </div>
                      </div>

                      {/* Balances & Risks Numerical Grid */}
                      <div className="grid grid-cols-2 gap-2.5 mb-4">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">إجمالي رصيد النشاط</span>
                          <span className="text-sm font-black text-slate-900 font-mono block">
                            {act.totalBalance.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">ج.م</span>
                          </span>
                          <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
                            منتظم: {act.regularBalance.toLocaleString()} ج ({act.regularCount} ع)
                          </span>
                        </div>

                        <div className={`p-3 rounded-xl border ${act.arrearsAmount > 0 ? 'bg-rose-50/50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">إجمالي المتأخرات</span>
                          <span className={`text-sm font-black font-mono block ${act.arrearsAmount > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
                            {act.arrearsAmount.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">ج.م</span>
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            متأخر: <strong className="font-mono">{act.lateCount}</strong> عميل
                          </span>
                        </div>

                        <div className={`p-3 rounded-xl border ${act.par30Balance > 0 ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">ديون في خطر (PAR &gt; 30)</span>
                          <span className={`text-sm font-black font-mono block ${act.par30Balance > 0 ? 'text-amber-800' : 'text-slate-800'}`}>
                            {act.par30Balance.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">ج.م</span>
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            عدد: <strong className="font-mono">{act.par30Count}</strong> عميل
                          </span>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">نسبة مخاطرة النشاط</span>
                          <div className="flex items-baseline gap-1">
                            <span className={`text-base font-black font-mono ${act.riskPercentage > 15 ? 'text-rose-600' : 'text-blue-600'}`}>
                              {act.riskPercentage.toFixed(1)}%
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            مساهمته بالمحفظة: <strong className="font-mono">{act.riskContributionToTotal.toFixed(1)}%</strong>
                          </span>
                        </div>
                      </div>

                      {/* Standard Fixed Aging Breakdown: عملاء منتظمون، متأخرون 1-2، 3-30، 31-60، 61-90، +90 يوم (عدد وقيمة) */}
                      <StandardAgingBreakdown
                        agingBuckets={act.agingBuckets}
                        title="تقسيم عملاء هذا النشاط الثابت (عدد وقيمة):"
                        totalCount={act.count}
                        totalBalance={act.totalBalance}
                        compact={true}
                      />
                    </div>

                    {/* Drill-down Toggle Button */}
                    <div className="pt-3 border-t border-slate-100">
                      <button
                        onClick={() => toggleActivityExpand(act.name)}
                        className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2">
                          <Users size={14} className="text-blue-600" />
                          <span>عرض عملاء هذا النشاط ومخاطرهم ({act.count})</span>
                        </span>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>

                      {/* Expanded Clients List */}
                      {isExpanded && (
                        <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
                          {act.clients.map((c: any) => {
                            const delay = getClientDelay(c);
                            const arrears = getArrearsAmount(c);
                            const status = getClientStatus(c);
                            const balance = Number(c.currentLoanBalance || c.loanAmount || 0);

                            return (
                              <div
                                key={c.id}
                                className="bg-white border border-slate-100 rounded-xl p-2.5 hover:bg-slate-50 transition flex items-center justify-between text-xs"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span 
                                      className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer truncate"
                                      onClick={() => onViewClientDetails(c)}
                                    >
                                      {c.name}
                                    </span>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                      status === 'منتظم' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                    }`}>
                                      {status}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-1 flex flex-wrap gap-2 font-mono">
                                    <span>رصيد: {balance.toLocaleString()} ج</span>
                                    {delay > 0 && <span className="text-rose-600 font-bold">تأخير: {delay} يوم</span>}
                                    {arrears > 0 && <span className="text-rose-700 font-bold">متأخرات: {arrears.toLocaleString()} ج</span>}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0 mr-2">
                                  {c.phone && (
                                    <a
                                      href={`tel:${c.phone}`}
                                      className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                                      title="اتصال"
                                    >
                                      <PhoneCall size={12} />
                                    </a>
                                  )}
                                  <button
                                    onClick={() => onViewClientDetails(c)}
                                    className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition"
                                    title="عرض التفاصيل"
                                  >
                                    <Eye size={12} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredAndSortedActivities.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-xs">
                لا توجد أنشطة مطابقة للبحث أو الفلتر المختار.
              </div>
            )}
          </div>

          {/* Section 2: Deep-Dive Portfolio Sector Risks Analysis (مخاطر كل نشاط بالمحفظة) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm flex flex-col gap-5">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <ShieldAlert size={20} className="text-rose-600" />
                  مخاطر كل نشاط بالمحفظة (تحليل التركز والتعثر القطاعي)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  رصد ومقارنة مساهمة كل نشاط في إجمالي ديون الخطر PAR30 ومستوى تركز المحفظة
                </p>
              </div>
              <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg">
                إجمالي ديون الخطر: {totalPortfolioPAR30.toLocaleString()} ج
              </span>
            </div>

            {/* Risk Exposure Table / Comparison Matrix */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                    <th className="p-3">النشاط</th>
                    <th className="p-3">عدد العملاء</th>
                    <th className="p-3">رصيد النشاط</th>
                    <th className="p-3">حصة النشاط بالمحفظة</th>
                    <th className="p-3">ديون الخطر (PAR30)</th>
                    <th className="p-3">نسبة مخاطر النشاط</th>
                    <th className="p-3">مساهمته في مخاطر المحفظة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activitiesStats.map((act) => (
                    <tr key={act.name} className="hover:bg-slate-50/60 transition">
                      <td className="p-3 font-black text-slate-900">{act.name}</td>
                      <td className="p-3 font-mono font-bold text-slate-700">{act.count} عميل</td>
                      <td className="p-3 font-mono font-black text-slate-900">{act.totalBalance.toLocaleString()} ج</td>
                      <td className="p-3 font-mono text-slate-600">{act.concentrationPercentage.toFixed(1)}%</td>
                      <td className="p-3 font-mono font-bold text-rose-700">
                        {act.par30Balance.toLocaleString()} ج
                        {act.par30Count > 0 && <span className="text-[10px] text-slate-400 block font-normal">({act.par30Count} عميل)</span>}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden shrink-0">
                            <div 
                              style={{ width: `${Math.min(100, act.riskPercentage)}%` }} 
                              className={`h-full ${act.riskPercentage > 20 ? 'bg-red-600' : (act.riskPercentage > 10 ? 'bg-amber-500' : 'bg-emerald-500')}`}
                            />
                          </div>
                          <span className={`font-mono font-bold ${act.riskPercentage > 15 ? 'text-red-600' : 'text-slate-700'}`}>
                            {act.riskPercentage.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="p-3 font-mono font-bold text-rose-600">
                        {totalPortfolioPAR30 > 0 ? `${act.riskContributionToTotal.toFixed(1)}%` : '0%'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Strategic Summary Note for Portfolio Management */}
            <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mt-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                  <Activity size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">توجيهات إدارة المخاطر القطاعية للمحفظة</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    الحد الأقصى الموصى به لتركز أي نشاط فردي هو 25% من إجمالي الرصيد، مع الحفاظ على نسبة PAR30 أدنى من 5%.
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-400 block">إجمالي عملاء المحفظة الخطرين</span>
                <span className="text-lg font-black text-rose-400 font-mono">
                  {totalPortfolioPAR30Count} من إجمالي {clients.length} عميل
                </span>
              </div>
            </div>

          </div>
        </>
      )}

      {/* Regional Segmentation View (تحليل متطور حسب المنطقة) */}
      {selectedSegmentationType === 'region' && clients.length > 0 && (
        <>
          {/* Section 1: Portfolio Breakdown by Region Controls & Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm flex flex-col gap-5">
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base md:text-lg font-black text-slate-900 flex items-center gap-2">
                  <MapPin size={20} className="text-indigo-600" />
                  تقسيم المحفظة حسب المنطقة (الأرصدة والمخاطر عدداً وقيمة)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  عرض كل منطقة ومدينة مع عدد عملائها، إجمالي أرصدتها القائمة، ومخاطرها عدداً وقيمة وتصنيفها الجغرافي
                </p>
              </div>

              {/* Filters & Sorting */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Search Region */}
                <div className="relative min-w-[200px]">
                  <Search size={14} className="absolute right-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="ابحث عن منطقة أو مدينة..."
                    value={searchRegionQuery}
                    onChange={(e) => setSearchRegionQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs focus:bg-white focus:border-indigo-500 outline-none text-right font-medium"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={regionStatusFilter}
                  onChange={(e) => setRegionStatusFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-xs font-bold outline-none"
                >
                  <option value="all">جميع المناطق</option>
                  <option value="regular">منتظمة بالكامل (0 تأخير)</option>
                  <option value="late">بها عملاء متأخرون</option>
                  <option value="par30">بها ديون في خطر (PAR &gt; 30)</option>
                </select>

                {/* Sort By */}
                <select
                  value={regionSortBy}
                  onChange={(e) => setRegionSortBy(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-2 text-xs font-bold outline-none"
                >
                  <option value="balance">ترتيب: أعلى رصيد</option>
                  <option value="risk_pct">ترتيب: أعلى نسبة مخاطر %</option>
                  <option value="arrears">ترتيب: أعلى متأخرات (ج)</option>
                  <option value="clients_count">ترتيب: أكثر عملاء</option>
                  <option value="name">ترتيب: أبجدياً</option>
                </select>

                {/* Sort Direction Toggle */}
                <button
                  onClick={() => setRegionSortDirection(prev => prev === 'desc' ? 'asc' : 'desc')}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2 rounded-xl text-slate-600 transition"
                  title={regionSortDirection === 'desc' ? 'تنازلي' : 'تصاعدي'}
                >
                  <ArrowUpDown size={14} />
                </button>
              </div>
            </div>

            {/* Quick Regional Highlighting Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 font-bold text-xs">
                  1
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 font-bold block">المنطقة الأكبر رصيداً بالمحفظة</span>
                  <span className="text-xs font-black text-slate-800 truncate block">
                    {topRegionByBalance ? topRegionByBalance.name : 'لا يوجد'} 
                    {topRegionByBalance && ` (${topRegionByBalance.totalBalance.toLocaleString()} ج)`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 font-bold text-xs">
                  !
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 font-bold block">المنطقة الأكثر عرضة للمخاطر (PAR30)</span>
                  <span className="text-xs font-black text-rose-700 truncate block">
                    {topRegionByRisk ? `${topRegionByRisk.name} (${topRegionByRisk.riskPercentage.toFixed(1)}%)` : 'لا توجد مخاطر مسجلة'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold text-xs">
                  ✓
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-500 font-bold block">المناطق المنتظمة الخالية من التعثر</span>
                  <span className="text-xs font-black text-emerald-700 truncate block">
                    {regionsStats.filter(r => r.lateCount === 0).length} مناطق بنسبة انتظام 100%
                  </span>
                </div>
              </div>
            </div>

            {/* Regions Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
              {filteredAndSortedRegions.map((reg) => {
                const isExpanded = !!expandedRegions[reg.name];

                return (
                  <div
                    key={reg.name}
                    className="bg-white border border-slate-200 hover:border-indigo-200 rounded-2xl p-5 shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Region Card Header */}
                      <div className="flex justify-between items-start gap-2 mb-4 border-b border-slate-100 pb-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-slate-900 truncate flex items-center gap-1.5">
                              <MapPin size={16} className="text-indigo-600 shrink-0" />
                              <span>{reg.name}</span>
                            </h3>
                            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-md font-mono">
                              {reg.count} {reg.count === 1 ? 'عميل' : 'عملاء'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            حصة المنطقة: <strong className="text-slate-600 font-mono">{reg.concentrationPercentage.toFixed(1)}%</strong> من إجمالي المحفظة
                          </p>
                        </div>
                      </div>

                      {/* Balances & Risks Numerical Grid */}
                      <div className="grid grid-cols-2 gap-2.5 mb-4">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">إجمالي رصيد المنطقة</span>
                          <span className="text-sm font-black text-slate-900 font-mono block">
                            {reg.totalBalance.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">ج.م</span>
                          </span>
                          <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
                            منتظم: {reg.regularBalance.toLocaleString()} ج ({reg.regularCount} ع)
                          </span>
                        </div>

                        <div className={`p-3 rounded-xl border ${reg.arrearsAmount > 0 ? 'bg-rose-50/50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">إجمالي المتأخرات</span>
                          <span className={`text-sm font-black font-mono block ${reg.arrearsAmount > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
                            {reg.arrearsAmount.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">ج.م</span>
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            متأخر: <strong className="font-mono">{reg.lateCount}</strong> عميل
                          </span>
                        </div>

                        <div className={`p-3 rounded-xl border ${reg.par30Balance > 0 ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">ديون في خطر (PAR &gt; 30)</span>
                          <span className={`text-sm font-black font-mono block ${reg.par30Balance > 0 ? 'text-amber-800' : 'text-slate-800'}`}>
                            {reg.par30Balance.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">ج.م</span>
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            عدد: <strong className="font-mono">{reg.par30Count}</strong> عميل
                          </span>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold block mb-1">نسبة مخاطرة المنطقة</span>
                          <div className="flex items-baseline gap-1">
                            <span className={`text-base font-black font-mono ${reg.riskPercentage > 15 ? 'text-rose-600' : 'text-indigo-600'}`}>
                              {reg.riskPercentage.toFixed(1)}%
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            مساهمتها بالمحفظة: <strong className="font-mono">{reg.riskContributionToTotal.toFixed(1)}%</strong>
                          </span>
                        </div>
                      </div>

                      {/* Standard Fixed Aging Breakdown: عملاء منتظمون، متأخرون 1-2، 3-30، 31-60، 61-90، +90 يوم (عدد وقيمة) */}
                      <StandardAgingBreakdown
                        agingBuckets={reg.agingBuckets}
                        title="تقسيم عملاء هذه المنطقة الثابت (عدد وقيمة):"
                        totalCount={reg.count}
                        totalBalance={reg.totalBalance}
                        compact={true}
                      />
                    </div>

                    {/* Drill-down Toggle Button */}
                    <div className="pt-3 border-t border-slate-100">
                      <button
                        onClick={() => toggleRegionExpand(reg.name)}
                        className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2">
                          <Users size={14} className="text-indigo-600" />
                          <span>عرض عملاء هذه المنطقة ومخاطرهم ({reg.count})</span>
                        </span>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>

                      {/* Expanded Clients List */}
                      {isExpanded && (
                        <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
                          {reg.clients.map((c: any) => {
                            const delay = getClientDelay(c);
                            const arrears = getArrearsAmount(c);
                            const status = getClientStatus(c);
                            const balance = Number(c.currentLoanBalance || c.loanAmount || 0);

                            return (
                              <div
                                key={c.id}
                                className="bg-white border border-slate-100 rounded-xl p-2.5 hover:bg-slate-50 transition flex items-center justify-between text-xs"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span 
                                      className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer truncate"
                                      onClick={() => onViewClientDetails(c)}
                                    >
                                      {c.name}
                                    </span>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                      status === 'منتظم' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                    }`}>
                                      {status}
                                    </span>
                                    {c.business && (
                                      <span className="text-[9px] bg-slate-100 text-slate-600 px-1 rounded truncate max-w-[100px]">
                                        {c.business}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-1 flex flex-wrap gap-2 font-mono">
                                    <span>رصيد: {balance.toLocaleString()} ج</span>
                                    {delay > 0 && <span className="text-rose-600 font-bold">تأخير: {delay} يوم</span>}
                                    {arrears > 0 && <span className="text-rose-700 font-bold">متأخرات: {arrears.toLocaleString()} ج</span>}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0 mr-2">
                                  {c.phone && (
                                    <a
                                      href={`tel:${c.phone}`}
                                      className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                                      title="اتصال"
                                    >
                                      <PhoneCall size={12} />
                                    </a>
                                  )}
                                  <a
                                    href={c.location ? `https://www.google.com/maps/search/?api=1&query=${c.location.lat},${c.location.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address || reg.name)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg transition"
                                    title="الموقع على الخريطة"
                                  >
                                    <MapPin size={12} />
                                  </a>
                                  <button
                                    onClick={() => onViewClientDetails(c)}
                                    className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition"
                                    title="عرض التفاصيل"
                                  >
                                    <Eye size={12} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredAndSortedRegions.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-xs">
                لا توجد مناطق مطابقة للبحث أو الفلتر المختار.
              </div>
            )}
          </div>

          {/* Section 2: Deep-Dive Portfolio Regional Risks Analysis (مخاطر كل منطقة بالمحفظة) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm flex flex-col gap-5">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <ShieldAlert size={20} className="text-rose-600" />
                  مخاطر كل منطقة بالمحفظة (تحليل التركز والتعثر الجغرافي)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  رصد ومقارنة مساهمة كل منطقة ومركز في إجمالي ديون الخطر PAR30 ومستوى تركز المحفظة الجغرافي
                </p>
              </div>
              <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-lg">
                إجمالي ديون الخطر: {totalPortfolioPAR30.toLocaleString()} ج
              </span>
            </div>

            {/* Risk Exposure Table / Comparison Matrix for Regions */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                    <th className="p-3">المنطقة / المركز</th>
                    <th className="p-3">عدد العملاء</th>
                    <th className="p-3">رصيد المنطقة</th>
                    <th className="p-3">حصة المنطقة بالمحفظة</th>
                    <th className="p-3">ديون الخطر (PAR30)</th>
                    <th className="p-3">نسبة مخاطر المنطقة</th>
                    <th className="p-3">مساهمتها في مخاطر المحفظة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {regionsStats.map((reg) => (
                    <tr key={reg.name} className="hover:bg-slate-50/60 transition">
                      <td className="p-3 font-black text-slate-900 flex items-center gap-1.5">
                        <MapPin size={13} className="text-indigo-600 shrink-0" />
                        <span>{reg.name}</span>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-700">{reg.count} عميل</td>
                      <td className="p-3 font-mono font-black text-slate-900">{reg.totalBalance.toLocaleString()} ج</td>
                      <td className="p-3 font-mono text-slate-600">{reg.concentrationPercentage.toFixed(1)}%</td>
                      <td className="p-3 font-mono font-bold text-rose-700">
                        {reg.par30Balance.toLocaleString()} ج
                        {reg.par30Count > 0 && <span className="text-[10px] text-slate-400 block font-normal">({reg.par30Count} عميل)</span>}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden shrink-0">
                            <div 
                              style={{ width: `${Math.min(100, reg.riskPercentage)}%` }} 
                              className={`h-full ${reg.riskPercentage > 20 ? 'bg-red-600' : (reg.riskPercentage > 10 ? 'bg-amber-500' : 'bg-emerald-500')}`}
                            />
                          </div>
                          <span className={`font-mono font-bold ${reg.riskPercentage > 15 ? 'text-red-600' : 'text-slate-700'}`}>
                            {reg.riskPercentage.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="p-3 font-mono font-bold text-rose-600">
                        {totalPortfolioPAR30 > 0 ? `${reg.riskContributionToTotal.toFixed(1)}%` : '0%'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Strategic Summary Note for Regional Portfolio Management */}
            <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mt-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                  <Activity size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">توجيهات إدارة المخاطر الجغرافية وتوزيع المحفظة</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    الحد الأقصى الموصى به لتركز أي منطقة أو فرع جغرافي فردي هو 30% من إجمالي المحفظة لضمان توزيع المخاطر وحماية استقرار المحفظة.
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-400 block">إجمالي عملاء الخطر بالمناطق</span>
                <span className="text-lg font-black text-rose-400 font-mono">
                  {totalPortfolioPAR30Count} من إجمالي {clients.length} عميل
                </span>
              </div>
            </div>

          </div>
        </>
      )}

      {/* Alternative Segmentation Views (Aging, Brackets, Client Types) */}
      {selectedSegmentationType === 'aging' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <AlertTriangle size={20} className="text-amber-600" />
                تقسيم المحفظة حسب فئات التأخير وأعمار الديون (PAR Aging)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                التقسيم الموحد الإلزامي لجودة المحفظة: عملاء منتظمون، متأخرون 1-2 يوم، 3 : 30 يوم، 31 : 60 يوم، 61 : 90 يوم، متأخرون أكثر من 90 يوم
              </p>
            </div>
            <span className="text-xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-lg">
              إجمالي العملاء: {clients.length} | الرصيد: {totalPortfolioBalance.toLocaleString()} ج
            </span>
          </div>

          {/* Master 6-Tier Aging Overview Banner */}
          <StandardAgingBreakdown
            agingBuckets={totalPortfolioAgingBuckets}
            title="تقسيم العملاء الموحد لجميع الفئات (عدد وقيمة):"
            totalCount={clients.length}
            totalBalance={totalPortfolioBalance}
            selectedTierKey={selectedAgingTier}
            onSelectTier={(key) => setSelectedAgingTier(prev => prev === key ? null : key)}
            subtitle="اضغط على أي فئة لاستعراض تفاصيل العملاء المسجلين بها"
          />

          {/* Detailed 6 Interactive Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(() => {
              const tiersMeta = [
                {
                  key: 's0',
                  label: 'عملاء منتظمون (0 تأخير)',
                  filter: (c: any) => getClientStatus(c) === 'منتظم',
                  data: totalPortfolioAgingBuckets.s0,
                  colorClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
                  badgeClass: 'bg-emerald-100 text-emerald-800',
                  statusDesc: 'أداء منتظم، لا توجد أي متأخرات مستحقة.'
                },
                {
                  key: 's1_2',
                  label: 'متأخرون 1-2 يوم',
                  filter: (c: any) => { const d = getClientDelay(c); return d >= 1 && d <= 2; },
                  data: totalPortfolioAgingBuckets.s1_2,
                  colorClass: 'border-blue-200 bg-blue-50/70 text-blue-950',
                  badgeClass: 'bg-blue-100 text-blue-800',
                  statusDesc: 'تأخير أولي بسيط، يحتاج تذكير ودي واستلام فوري.'
                },
                {
                  key: 's3_30',
                  label: 'متأخرون 3 : 30 يوم',
                  filter: (c: any) => { const d = getClientDelay(c); return d >= 3 && d <= 30; },
                  data: totalPortfolioAgingBuckets.s3_30,
                  colorClass: 'border-amber-200 bg-amber-50/70 text-amber-950',
                  badgeClass: 'bg-amber-100 text-amber-800',
                  statusDesc: 'تأخير مبكر، يستوجب اتصال هاتفي ومتابعة أسبوعية.'
                },
                {
                  key: 's31_60',
                  label: 'متأخرون 31 : 60 يوم',
                  filter: (c: any) => { const d = getClientDelay(c); return d >= 31 && d <= 60; },
                  data: totalPortfolioAgingBuckets.s31_60,
                  colorClass: 'border-orange-200 bg-orange-50/70 text-orange-950',
                  badgeClass: 'bg-orange-100 text-orange-800',
                  statusDesc: 'ديون دخلت مرحلة الخطر (PAR30). زيارة ميدانية إلزامية.'
                },
                {
                  key: 's61_90',
                  label: 'متأخرون 61 : 90 يوم',
                  filter: (c: any) => { const d = getClientDelay(c); return d >= 61 && d <= 90; },
                  data: totalPortfolioAgingBuckets.s61_90,
                  colorClass: 'border-rose-200 bg-rose-50/70 text-rose-950',
                  badgeClass: 'bg-rose-100 text-rose-800',
                  statusDesc: 'خطر تعثر حرج (قسطين-3 أقساط). إنذار وتحصيل مع الضامن.'
                },
                {
                  key: 's90_plus',
                  label: 'متأخرون أكثر من 90 يوم',
                  filter: (c: any) => getClientDelay(c) > 90,
                  data: totalPortfolioAgingBuckets.s90_plus,
                  colorClass: 'border-red-300 bg-red-50/80 text-red-950',
                  badgeClass: 'bg-red-100 text-red-800',
                  statusDesc: 'ديون معدومة أو وشيكة الإعدام (+90 يوم). إجراءات قانونية.'
                }
              ];

              return tiersMeta.map(tm => {
                const pctBalance = totalPortfolioBalance > 0 ? (tm.data.balance / totalPortfolioBalance) * 100 : 0;
                const pctCount = clients.length > 0 ? (tm.data.count / clients.length) * 100 : 0;
                const isSelected = selectedAgingTier === tm.key;

                return (
                  <div
                    key={tm.key}
                    className={`rounded-2xl border p-4.5 transition-all flex flex-col justify-between ${tm.colorClass} ${
                      isSelected ? 'ring-2 ring-blue-600 shadow-md' : 'hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-black text-sm">{tm.label}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${tm.badgeClass}`}>
                          {pctCount.toFixed(1)}% من العملاء
                        </span>
                      </div>

                      <div className="space-y-2 font-mono text-xs my-3 bg-white/70 p-3 rounded-xl border border-current/10">
                        <div className="flex justify-between items-center">
                          <span className="font-sans font-bold text-slate-500">العدد:</span>
                          <strong className="text-sm font-black text-slate-900">{tm.data.count} عميل</strong>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                          <span className="font-sans font-bold text-slate-500">القيمة (رصيد التمويل):</span>
                          <strong className="text-sm font-black text-slate-900">{tm.data.balance.toLocaleString()} ج</strong>
                        </div>
                        {tm.data.arrears !== undefined && tm.data.arrears > 0 && (
                          <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                            <span className="font-sans font-bold text-slate-500">قيمة المتأخرات:</span>
                            <strong className="text-xs font-black text-rose-700">{tm.data.arrears.toLocaleString()} ج</strong>
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-1 border-t border-slate-100 text-[11px]">
                          <span className="font-sans text-slate-500">الحصة من رصيد المحفظة:</span>
                          <strong className="text-slate-800">{pctBalance.toFixed(1)}%</strong>
                        </div>
                      </div>

                      <p className="text-[11px] opacity-80 mb-3 leading-relaxed font-sans">
                        {tm.statusDesc}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedAgingTier(prev => prev === tm.key ? null : tm.key)}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        isSelected 
                          ? 'bg-slate-900 text-white' 
                          : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs'
                      }`}
                    >
                      <Users size={14} />
                      <span>{isSelected ? 'إغلاق قائمة العملاء' : `استعراض عملاء الفئة (${tm.data.count})`}</span>
                    </button>
                  </div>
                );
              });
            })()}
          </div>

          {/* Drill-down of selected Aging Tier Clients */}
          {selectedAgingTier && (() => {
            const tiersFilterMap: Record<string, (c: any) => boolean> = {
              s0: (c) => getClientStatus(c) === 'منتظم',
              s1_2: (c) => { const d = getClientDelay(c); return d >= 1 && d <= 2; },
              s3_30: (c) => { const d = getClientDelay(c); return d >= 3 && d <= 30; },
              s31_60: (c) => { const d = getClientDelay(c); return d >= 31 && d <= 60; },
              s61_90: (c) => { const d = getClientDelay(c); return d >= 61 && d <= 90; },
              s90_plus: (c) => getClientDelay(c) > 90
            };
            const tierLabelsMap: Record<string, string> = {
              s0: 'عملاء منتظمون',
              s1_2: 'متأخرون 1-2 يوم',
              s3_30: 'متأخرون 3 : 30 يوم',
              s31_60: 'متأخرون 31 : 60 يوم',
              s61_90: 'متأخرون 61 : 90 يوم',
              s90_plus: 'متأخرون أكثر من 90 يوم'
            };

            const tierClients = clients.filter(tiersFilterMap[selectedAgingTier]);

            return (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 mt-4 space-y-3">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                    <h3 className="font-black text-sm text-slate-900">
                      قائمة عملاء فئة: {tierLabelsMap[selectedAgingTier]} ({tierClients.length} عميل)
                    </h3>
                  </div>
                  <button 
                    onClick={() => setSelectedAgingTier(null)}
                    className="text-xs text-slate-500 hover:text-slate-800 font-bold px-2 py-1 rounded-lg bg-white border border-slate-200"
                  >
                    إغلاق
                  </button>
                </div>

                {tierClients.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs">
                    لا يوجد عملاء مسجلون في هذه الفئة حالياً.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {tierClients.map((client) => {
                      const arrears = getArrearsAmount(client);
                      const delay = getClientDelay(client);
                      const balance = Number(client.currentLoanBalance || client.loanAmount || 0);

                      return (
                        <div key={client.id} className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-1.5">
                              <span 
                                onClick={() => onViewClientDetails(client)}
                                className="font-black text-xs text-slate-900 hover:text-blue-600 cursor-pointer transition truncate block"
                              >
                                {client.name}
                              </span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono ${delay > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {delay > 0 ? `تأخير ${delay} يوم` : 'منتظم'}
                              </span>
                            </div>

                            <div className="space-y-1 text-[11px] text-slate-500 mb-2">
                              <div className="flex items-center gap-1 truncate">
                                <Briefcase size={12} className="text-slate-400 shrink-0" />
                                <span>{client.business || 'نشاط غير محدد'}</span>
                              </div>
                              <div className="flex items-center gap-1 truncate">
                                <MapPin size={12} className="text-slate-400 shrink-0" />
                                <span>{extractClientRegion(client)}</span>
                              </div>
                            </div>

                            <div className="bg-slate-50 p-2 rounded-lg font-mono text-[10px] space-y-0.5 mb-2">
                              <div className="flex justify-between">
                                <span className="text-slate-400">الرصيد:</span>
                                <strong className="text-slate-800">{balance.toLocaleString()} ج</strong>
                              </div>
                              {arrears > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-slate-400">المتأخرات:</span>
                                  <strong className="text-rose-700">{arrears.toLocaleString()} ج</strong>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-1.5 pt-2 border-t border-slate-100">
                            {client.phone && (
                              <a 
                                href={`tel:${client.phone}`}
                                className="flex-1 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition"
                              >
                                <PhoneCall size={11} />
                                <span>اتصال</span>
                              </a>
                            )}
                            <button
                              onClick={() => onViewClientDetails(client)}
                              className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition"
                            >
                              <Eye size={11} />
                              <span>التفاصيل</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {selectedSegmentationType === 'brackets' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <DollarSign size={20} className="text-emerald-600" />
              تقسيم المحفظة حسب شرائح مبالغ التمويل (Loan Size Brackets)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              عرض كل شريحة تمويلية مع تطبيق التقسيم الثابت للعملاء (عملاء منتظمون، متأخرون 1-2 يوم، 3-30، 31-60، 61-90، +90 يوم) عدداً وقيمة
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {(() => {
              const brackets = [
                { label: 'تمويل صغير (حتى 25,000 ج)', min: 0, max: 25000, key: 'b1' },
                { label: 'تمويل متوسط (25,001 - 50,000 ج)', min: 25001, max: 50000, key: 'b2' },
                { label: 'تمويل متقدم (50,001 - 80,000 ج)', min: 50001, max: 80000, key: 'b3' },
                { label: 'تمويل كبير (+80,000 ج)', min: 80001, max: Infinity, key: 'b4' }
              ];

              return brackets.map(brk => {
                const brkClients = clients.filter(c => {
                  const amt = Number(c.loanAmount || c.currentLoanBalance || 0);
                  return amt >= brk.min && amt <= brk.max;
                });
                const brkBalance = brkClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
                const brkArrears = brkClients.reduce((acc, c) => acc + getArrearsAmount(c), 0);
                const brkLate = brkClients.filter(c => getClientStatus(c) === 'متأخر').length;
                const brkPar30 = brkClients.filter(c => getClientDelay(c) > 30).reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
                const riskPct = brkBalance > 0 ? (brkPar30 / brkBalance) * 100 : 0;
                const brkAgingBuckets = calculateStandardAgingBuckets(brkClients);
                const isExpanded = !!expandedBrackets[brk.key];

                return (
                  <div key={brk.key} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-2">
                        <div>
                          <h3 className="text-sm font-black text-slate-900">{brk.label}</h3>
                          <span className="text-[11px] text-slate-400 font-mono mt-0.5 block">
                            حصة الشريحة: {totalPortfolioBalance > 0 ? ((brkBalance / totalPortfolioBalance) * 100).toFixed(1) : 0}% من رصيد المحفظة
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-1 rounded-md">
                          {brkClients.length} عميل
                        </span>
                      </div>

                      {/* Summary Metrics */}
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold block mb-0.5">رصيد الشريحة</span>
                          <span className="text-xs font-mono font-black text-slate-900 block">{brkBalance.toLocaleString()} ج</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold block mb-0.5">المتأخرات</span>
                          <span className="text-xs font-mono font-bold text-rose-700 block">{brkArrears.toLocaleString()} ج</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold block mb-0.5">معدل الخطر (PAR30)</span>
                          <span className={`text-xs font-mono font-bold block ${riskPct > 15 ? 'text-rose-600' : 'text-slate-800'}`}>
                            {riskPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Standard Fixed Aging Breakdown for this Bracket */}
                      <StandardAgingBreakdown
                        agingBuckets={brkAgingBuckets}
                        title={`تقسيم عملاء ${brk.label} الثابت (عدد وقيمة):`}
                        totalCount={brkClients.length}
                        totalBalance={brkBalance}
                        compact={true}
                      />
                    </div>

                    <div className="pt-3 border-t border-slate-100 mt-2">
                      <button
                        onClick={() => toggleBracketExpand(brk.key)}
                        className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-between"
                      >
                        <span>عرض عملاء هذه الشريحة ({brkClients.length})</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {isExpanded && (
                        <div className="mt-3 space-y-2 max-h-60 overflow-y-auto pr-1">
                          {brkClients.map(c => (
                            <div key={c.id} className="p-2 bg-slate-50 rounded-lg text-xs flex justify-between items-center border border-slate-100">
                              <span 
                                onClick={() => onViewClientDetails(c)}
                                className="font-bold text-slate-800 hover:text-blue-600 cursor-pointer truncate max-w-[140px]"
                              >
                                {c.name}
                              </span>
                              <div className="flex items-center gap-2 font-mono text-[11px]">
                                <span>{Number(c.currentLoanBalance || c.loanAmount || 0).toLocaleString()} ج</span>
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-sans ${getClientStatus(c) === 'منتظم' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                  {getClientStatus(c)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {selectedSegmentationType === 'client_type' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Users size={20} className="text-purple-600" />
              تقسيم المحفظة حسب نوع العميل (جديد / مجدد / مستورد)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              مقارنة الجودة الائتمانية مع تطبيق التقسيم الثابت للعملاء (عملاء منتظمون، متأخرون 1-2 يوم، 3-30، 31-60، 61-90، +90 يوم) عدداً وقيمة لكل فئة
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {(() => {
              const types = [
                { label: 'عملاء مجددون (دورات سابقة)', typeKey: 'مجدد', key: 'renewed' },
                { label: 'عملاء جدد (دورة أولى)', typeKey: 'جديد', key: 'new' },
                { label: 'عملاء مستوردون من الملفات', typeKey: 'مستورد', key: 'imported' }
              ];

              return types.map(t => {
                const tClients = clients.filter(c => (c.clientType || 'جديد') === t.typeKey);
                const tBalance = tClients.reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
                const tArrears = tClients.reduce((acc, c) => acc + getArrearsAmount(c), 0);
                const tLate = tClients.filter(c => getClientStatus(c) === 'متأخر').length;
                const tPar30 = tClients.filter(c => getClientDelay(c) > 30).reduce((acc, c) => acc + Number(c.currentLoanBalance || c.loanAmount || 0), 0);
                const riskPct = tBalance > 0 ? (tPar30 / tBalance) * 100 : 0;
                const tAgingBuckets = calculateStandardAgingBuckets(tClients);
                const isExpanded = !!expandedClientTypes[t.key];

                return (
                  <div key={t.key} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-2">
                        <div>
                          <h3 className="text-sm font-black text-slate-900">{t.label}</h3>
                          <span className="text-[11px] text-slate-400 font-mono mt-0.5 block">
                            حصة الفئة: {totalPortfolioBalance > 0 ? ((tBalance / totalPortfolioBalance) * 100).toFixed(1) : 0}% من رصيد المحفظة
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2 py-1 rounded-md">
                          {tClients.length} عميل
                        </span>
                      </div>

                      {/* Summary Metrics */}
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                          <span className="text-[9px] text-slate-400 font-bold block mb-0.5">الرصيد</span>
                          <span className="text-xs font-mono font-black text-slate-900 block">{tBalance.toLocaleString()} ج</span>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                          <span className="text-[9px] text-slate-400 font-bold block mb-0.5">المتأخرات</span>
                          <span className="text-xs font-mono font-bold text-rose-700 block">{tArrears.toLocaleString()} ج</span>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                          <span className="text-[9px] text-slate-400 font-bold block mb-0.5">معدل الخطر</span>
                          <span className={`text-xs font-mono font-bold block ${riskPct > 15 ? 'text-rose-600' : 'text-slate-800'}`}>
                            {riskPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Standard Fixed Aging Breakdown for this Client Type */}
                      <StandardAgingBreakdown
                        agingBuckets={tAgingBuckets}
                        title={`تقسيم عملاء ${t.label} (عدد وقيمة):`}
                        totalCount={tClients.length}
                        totalBalance={tBalance}
                        compact={true}
                      />
                    </div>

                    <div className="pt-3 border-t border-slate-100 mt-2">
                      <button
                        onClick={() => toggleClientTypeExpand(t.key)}
                        className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-between"
                      >
                        <span>عرض عملاء هذه الفئة ({tClients.length})</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {isExpanded && (
                        <div className="mt-3 space-y-2 max-h-60 overflow-y-auto pr-1">
                          {tClients.map(c => (
                            <div key={c.id} className="p-2 bg-slate-50 rounded-lg text-xs flex justify-between items-center border border-slate-100">
                              <span 
                                onClick={() => onViewClientDetails(c)}
                                className="font-bold text-slate-800 hover:text-blue-600 cursor-pointer truncate max-w-[140px]"
                              >
                                {c.name}
                              </span>
                              <div className="flex items-center gap-2 font-mono text-[11px]">
                                <span>{Number(c.currentLoanBalance || c.loanAmount || 0).toLocaleString()} ج</span>
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-sans ${getClientStatus(c) === 'منتظم' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                  {getClientStatus(c)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

    </div>
  );
};
