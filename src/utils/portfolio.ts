// Portfolio Calculation Helpers and Sample Data

export interface Client {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  business: string;
  accountNumber?: string;
  productCode?: string;
  loanAmount: number;
  installment: number;
  duration?: number | string;
  delayDays?: number;
  arrearsAmount?: number;
  legacyDelayDays?: number;
  legacyArrearsAmount?: number;
  disbursalDate?: string;
  endDate?: string;
  clientType?: string;
  legacyEntryDate?: string;
  collectedArrears?: number;
  currentLoanBalance?: number;
  notes?: string;
  location?: { lat: number; lng: number };
  [key: string]: any;
}

export const getClientDelay = (client: any): number => {
  return Number(client.delayDays ?? client.legacyDelayDays ?? 0);
};

export const getClientStatus = (client: any): 'منتظم' | 'متأخر' => {
  return getClientDelay(client) > 0 ? 'متأخر' : 'منتظم';
};

export const getArrearsAmount = (client: any): number => {
  const baseArrears = Number(client.arrearsAmount || client.legacyArrearsAmount || 0);
  const collected = Number(client.collectedArrears || 0);

  if (client.clientType === 'مستورد') {
    return Number(Math.max(0, baseArrears - collected).toFixed(2));
  }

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

export const calculateRiskScore = (client: any) => {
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

export const extractClientRegion = (client: any): string => {
  if (client.region && typeof client.region === 'string' && client.region.trim()) {
    return client.region.trim();
  }
  if (client.city && typeof client.city === 'string' && client.city.trim()) {
    return client.city.trim();
  }
  if (client.area && typeof client.area === 'string' && client.area.trim()) {
    return client.area.trim();
  }
  if (client.governorate && typeof client.governorate === 'string' && client.governorate.trim()) {
    return client.governorate.trim();
  }

  const raw = (client.address || '').trim();
  if (!raw) return 'منطقة غير محددة';

  // Check if there is a separator like " - "
  if (raw.includes(' - ')) {
    const parts = raw.split(' - ').map((p: string) => p.trim()).filter(Boolean);
    if (parts.length > 1) {
      return parts[parts.length - 1];
    }
  }

  if (raw.includes('،')) {
    const parts = raw.split('،').map((p: string) => p.trim()).filter(Boolean);
    if (parts.length > 1) {
      return parts[parts.length - 1];
    }
  }

  if (raw.includes(',')) {
    const parts = raw.split(',').map((p: string) => p.trim()).filter(Boolean);
    if (parts.length > 1) {
      return parts[parts.length - 1];
    }
  }

  // Known Egyptian cities & districts matching
  const knownPlaces = [
    'المنصورة', 'طنطا', 'المحلة الكبرى', 'المحلة', 'الزقازيق', 'بنها', 'كفر الشيخ', 
    'دمياط', 'بورسعيد', 'المنيا', 'أسيوط', 'الإسماعيلية', 'السويس', 'دمنهور', 'ميت غمر',
    'الفيوم', 'بني سويف', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'شبين الكوم', 'دكرنس', 
    'السنبلاوين', 'بلقاس', 'طلخا', 'شربين', 'نبروه', 'منية النصر', 'الجمالية', 'المطرية',
    'زفتى', 'كفر الزيات', 'سمنود', 'بسيون', 'قطور', 'فاقوس', 'بلبيس', 'منيا القمح', 
    'أبو حماد', 'أبو كبير', 'ههيا', 'كفر صقر', 'أولاد صقر', 'الحسينية', 'ديرب نجم', 
    'العاشر من رمضان', 'القاهرة', 'الجيزة', 'الإسكندرية', 'حلوان', 'المعادي', 'مدينة نصر', 
    'مصر الجديدة', 'عين شمس', 'شبرا', 'شبرا الخيمة', 'الخانكة', 'قليوب', 'قها', 'طوخ',
    'كفر شكر', 'أشمون', 'الباجور', 'منوف', 'قويسنا', 'بركة السبع', 'تلا', 'الشهداء',
    'السادات', 'إيتاي البارود', 'كفر الدوار', 'أبو حمص', 'حوش عيسى', 'الدلنجات', 'كوم حمادة',
    'رشيد', 'إدكو', 'أبو المطامير', 'المحمودية', 'فارسكور', 'الزرقا', 'كفر سعد', 'رأس البر',
    'العريش', 'الطور', 'شرم الشيخ', 'الغردقة', 'مطروح'
  ];

  for (const place of knownPlaces) {
    if (raw.includes(place)) {
      return place;
    }
  }

  return raw;
};

export const SAMPLE_CLIENTS: Client[] = [
  {
    id: "sample-1",
    name: "محمود إبراهيم الدسوقي",
    phone: "01012345678",
    address: "ش الجيش - المنصورة",
    business: "سوبر ماركت وبقالة",
    accountNumber: "ACC-1001",
    productCode: "960",
    loanAmount: 45000,
    currentLoanBalance: 32000,
    installment: 2500,
    duration: 24,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-01-15",
    endDate: "2026-01-15",
    clientType: "مجدد"
  },
  {
    id: "sample-2",
    name: "أحمد سيد عبد العال",
    phone: "01123456789",
    address: "منطقة الصنايعية - طنطا",
    business: "ورشة نجارة وأثاث",
    accountNumber: "ACC-1002",
    productCode: "956",
    loanAmount: 60000,
    currentLoanBalance: 48000,
    installment: 3600,
    duration: 24,
    delayDays: 45,
    arrearsAmount: 7200,
    disbursalDate: "2023-11-10",
    endDate: "2025-11-10",
    clientType: "جديد"
  },
  {
    id: "sample-3",
    name: "فاطمة حسن رضوان",
    phone: "01234567890",
    address: "سوق الخواجات - المحلة الكبرى",
    business: "تجارة ملابس وأقمشة",
    accountNumber: "ACC-1003",
    productCode: "985",
    loanAmount: 35000,
    currentLoanBalance: 21000,
    installment: 2100,
    duration: 18,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-03-01",
    endDate: "2025-09-01",
    clientType: "مجدد"
  },
  {
    id: "sample-4",
    name: "كريم ممدوح الشافعي",
    phone: "01098765432",
    address: "موقف السيارات - الزقازيق",
    business: "نقل بضائع وتوزيع",
    accountNumber: "ACC-1004",
    productCode: "705",
    loanAmount: 80000,
    currentLoanBalance: 65000,
    installment: 4800,
    duration: 24,
    delayDays: 75,
    arrearsAmount: 14400,
    disbursalDate: "2023-08-20",
    endDate: "2025-08-20",
    clientType: "جديد"
  },
  {
    id: "sample-5",
    name: "منى عبد الرحمن خليل",
    phone: "01187654321",
    address: "ش البحر - بنها",
    business: "سوبر ماركت وبقالة",
    accountNumber: "ACC-1005",
    productCode: "960",
    loanAmount: 50000,
    currentLoanBalance: 37500,
    installment: 2800,
    duration: 24,
    delayDays: 12,
    arrearsAmount: 2800,
    disbursalDate: "2024-02-10",
    endDate: "2026-02-10",
    clientType: "جديد"
  },
  {
    id: "sample-6",
    name: "ياسر كمال المنشاوي",
    phone: "01276543210",
    address: "المنطقة الحرفية - كفر الشيخ",
    business: "ورشة ألوميتال وحدادة",
    accountNumber: "ACC-1006",
    productCode: "956",
    loanAmount: 55000,
    currentLoanBalance: 42000,
    installment: 3200,
    duration: 24,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-04-05",
    endDate: "2026-04-05",
    clientType: "مجدد"
  },
  {
    id: "sample-7",
    name: "عماد فتحي السعيد",
    phone: "01034567891",
    address: "طريق السندوب - المنصورة",
    business: "تجارة أعلاف ومستلزمات دواجن",
    accountNumber: "ACC-1007",
    productCode: "985",
    loanAmount: 70000,
    currentLoanBalance: 59000,
    installment: 4200,
    duration: 24,
    delayDays: 95,
    arrearsAmount: 16800,
    disbursalDate: "2023-06-15",
    endDate: "2025-06-15",
    clientType: "جديد"
  },
  {
    id: "sample-8",
    name: "ريهام جمال الشناوي",
    phone: "01145678912",
    address: "ش النحاس - طنطا",
    business: "كوافير ومستحضرات تجميل",
    accountNumber: "ACC-1008",
    productCode: "900",
    loanAmount: 30000,
    currentLoanBalance: 18000,
    installment: 1800,
    duration: 18,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-01-20",
    endDate: "2025-07-20",
    clientType: "مجدد"
  },
  {
    id: "sample-9",
    name: "طارق زياد المهدي",
    phone: "01256789123",
    address: "حي الجامعة - المنصورة",
    business: "مطعم ومأكولات سريعة",
    accountNumber: "ACC-1009",
    productCode: "960",
    loanAmount: 65000,
    currentLoanBalance: 52000,
    installment: 3900,
    duration: 24,
    delayDays: 35,
    arrearsAmount: 7800,
    disbursalDate: "2023-12-01",
    endDate: "2025-12-01",
    clientType: "جديد"
  },
  {
    id: "sample-10",
    name: "أشرف متولي قطب",
    phone: "01067891234",
    address: "ش بورسعيد - ميت غمر",
    business: "أدوات كهربائية وصيانة",
    accountNumber: "ACC-1010",
    productCode: "956",
    loanAmount: 40000,
    currentLoanBalance: 26000,
    installment: 2400,
    duration: 20,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-02-15",
    endDate: "2025-10-15",
    clientType: "مجدد"
  },
  {
    id: "sample-11",
    name: "سارة نبيل عبد المجيد",
    phone: "01178912345",
    address: "ش الجمهورية - أسيوط",
    business: "تجارة ملابس وأقمشة",
    accountNumber: "ACC-1011",
    productCode: "985",
    loanAmount: 42000,
    currentLoanBalance: 31000,
    installment: 2600,
    duration: 20,
    delayDays: 2,
    arrearsAmount: 2600,
    disbursalDate: "2024-03-10",
    endDate: "2025-11-10",
    clientType: "جديد"
  },
  {
    id: "sample-12",
    name: "هشام عادل الشربيني",
    phone: "01289123456",
    address: "شارع الجلاء - دمياط",
    business: "ورشة نجارة وأثاث",
    accountNumber: "ACC-1012",
    productCode: "956",
    loanAmount: 75000,
    currentLoanBalance: 61000,
    installment: 4600,
    duration: 24,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-01-05",
    endDate: "2026-01-05",
    clientType: "مجدد"
  },
  {
    id: "sample-13",
    name: "علاء حسني الباز",
    phone: "01089123457",
    address: "ميدان المحطة - دمنهور",
    business: "نقل بضائع وتوزيع",
    accountNumber: "ACC-1013",
    productCode: "705",
    loanAmount: 85000,
    currentLoanBalance: 72000,
    installment: 5100,
    duration: 24,
    delayDays: 18,
    arrearsAmount: 5100,
    disbursalDate: "2024-02-28",
    endDate: "2026-02-28",
    clientType: "جديد"
  },
  {
    id: "sample-14",
    name: "عفاف صلاح المغازي",
    phone: "01190123458",
    address: "سوق السمك - بورسعيد",
    business: "سوبر ماركت وبقالة",
    accountNumber: "ACC-1014",
    productCode: "960",
    loanAmount: 38000,
    currentLoanBalance: 24000,
    installment: 2200,
    duration: 20,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-04-12",
    endDate: "2025-12-12",
    clientType: "مجدد"
  },
  {
    id: "sample-15",
    name: "وليد شكري القاضي",
    phone: "01201234569",
    address: "شارع المحطة - المنيا",
    business: "مطعم ومأكولات سريعة",
    accountNumber: "ACC-1015",
    productCode: "960",
    loanAmount: 52000,
    currentLoanBalance: 43000,
    installment: 3300,
    duration: 24,
    delayDays: 0,
    arrearsAmount: 0,
    disbursalDate: "2024-03-18",
    endDate: "2026-03-18",
    clientType: "مجدد"
  },
  {
    id: "sample-16",
    name: "حسن توفيق العطار",
    phone: "01011223344",
    address: "سوق الجمعة - الإسماعيلية",
    business: "حدايد وبويات ومواد بناء",
    accountNumber: "ACC-1016",
    productCode: "978",
    loanAmount: 68000,
    currentLoanBalance: 56000,
    installment: 4100,
    duration: 24,
    delayDays: 52,
    arrearsAmount: 8200,
    disbursalDate: "2023-10-15",
    endDate: "2025-10-15",
    clientType: "جديد"
  }
];
