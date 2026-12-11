import { logActivity } from './activityService';

export type PaymentMethodName =
  | 'Cash'
  | 'Cash on Delivery'
  | 'GCash'
  | 'Maya'
  | 'Card'
  | 'Bank Transfer';

export interface StoreProfile {
  businessName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  status: 'Active' | 'Inactive';
}

export interface CourierOption {
  id: string;
  name: string;
  shippingFee: number;
  estimatedDays: number;
}

export interface ReceiptSettings {
  lowStockThreshold: number;
  freeShippingMinimum: number;
  currency: string;
  receiptHeader: string;
  receiptFooter: string;
  dailySyncTime: string;
}

export interface StoreSettingsData {
  profile: StoreProfile;
  payments: Record<PaymentMethodName, boolean>;
  couriers: CourierOption[];
  receipt: ReceiptSettings;
}

const STORAGE_KEY = 'strand_store_settings';

export const ALL_PAYMENT_METHODS: PaymentMethodName[] = [
  'Cash',
  'Cash on Delivery',
  'GCash',
  'Maya',
  'Card',
  'Bank Transfer',
];

export const DEFAULT_STORE_SETTINGS: StoreSettingsData = {
  profile: {
    businessName: 'Strand & Co. by JACOH',
    tagline: 'Curated formulas with honest ingredients.',
    address: 'Bonifacio Global City, Taguig, Metro Manila',
    phone: '09171234567',
    email: 'hello@strandandco.ph',
    status: 'Active',
  },
  payments: {
    Cash: true,
    'Cash on Delivery': true,
    GCash: true,
    Maya: true,
    Card: false,
    'Bank Transfer': false,
  },
  couriers: [
    { id: 'c-1', name: 'J&T Express', shippingFee: 85, estimatedDays: 3 },
    { id: 'c-2', name: 'LBC', shippingFee: 110, estimatedDays: 3 },
    { id: 'c-3', name: 'Ninja Van', shippingFee: 80, estimatedDays: 4 },
    { id: 'c-4', name: 'Lalamove', shippingFee: 150, estimatedDays: 1 },
    { id: 'c-5', name: 'Own Delivery', shippingFee: 60, estimatedDays: 1 },
  ],
  receipt: {
    lowStockThreshold: 5,
    freeShippingMinimum: 1500,
    currency: 'PHP',
    receiptHeader: 'Strand & Co. by JACOH — Official Receipt',
    receiptFooter: 'Thank you for shopping with Strand & Co.!',
    dailySyncTime: '5:00 PM',
  },
};

export function getStoreSettings(): StoreSettingsData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StoreSettingsData>;
    return {
      profile: { ...DEFAULT_STORE_SETTINGS.profile, ...(parsed.profile || {}) },
      payments: { ...DEFAULT_STORE_SETTINGS.payments, ...(parsed.payments || {}) },
      couriers:
        Array.isArray(parsed.couriers) && parsed.couriers.length > 0
          ? parsed.couriers
          : DEFAULT_STORE_SETTINGS.couriers,
      receipt: { ...DEFAULT_STORE_SETTINGS.receipt, ...(parsed.receipt || {}) },
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export function saveStoreSettings(settings: StoreSettingsData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  logActivity({
    module: 'Store Settings',
    action: 'Updated store settings',
    result: 'Success',
  });
}

export function getEnabledPaymentMethods(): PaymentMethodName[] {
  const { payments } = getStoreSettings();
  return ALL_PAYMENT_METHODS.filter((method) => payments[method]);
}
