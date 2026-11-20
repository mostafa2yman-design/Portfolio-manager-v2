// Portfolio Calculation Helpers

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
