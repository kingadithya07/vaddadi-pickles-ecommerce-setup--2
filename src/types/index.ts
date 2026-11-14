export interface ProductVariant {
  weight: string;
  price: number;
  mrp: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  variants: ProductVariant[];
  inStock: boolean;
  rating: number;
  reviews: number;
  bestSeller?: boolean;
  hasNoGarlicOption?: boolean;
}

export interface ComboProduct {
  id: string;
  name: string;
  description: string;
  image: string;
  products: { productId: string; variantWeight: string }[]; // Product IDs and variants included in combo
  originalPrice: number;
  comboPrice: number;
  stock: number;
  active: boolean;
}

export interface DisplayImage {
  id: string;
  title: string;
  imageUrl: string;
  type: 'banner' | 'promotional' | 'category' | 'product_highlight';
  linkUrl?: string;
  order: number;
  active: boolean;
}

export interface UserAddress {
  id: string;
  label: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  postOffice?: string;
  isDefault: boolean;
}

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  noGarlic?: boolean;
  isFreeGift?: boolean;
  freeGiftOffer?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: Address;
  addresses: UserAddress[];
  role: 'customer' | 'admin';
}

export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  postOffice?: string;
  isOffline?: boolean;
  adminAdditionalAmount?: number;
  adminAdditionalWeight?: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  items: CartItem[];
  total: number;
  discount: number;
  finalAmount: number;
  couponCode?: string;
  affiliateCode?: string;
  address: Address;
  adminAdditionalAmount?: number;
  adminAdditionalWeight?: number;
  status: 'pending' | 'payment_pending' | 'payment_approved' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'awaiting_approval' | 'approved' | 'rejected';
  paymentMethod: string;
  transactionId?: string;
  trackingId?: string;
  carrier?: string;
  shippingExpense?: number;
  createdAt: string;
  updatedAt: string;
  freeGifts?: CartItem[];
}

export const ALLOWED_ORDER_STATUS_TRANSITIONS: Record<Order['status'], Order['status'][]> = {
  pending: ['payment_pending', 'cancelled'],
  payment_pending: ['payment_approved', 'cancelled'],
  payment_approved: ['processing', 'payment_pending', 'cancelled'],
  processing: ['shipped', 'payment_approved', 'cancelled'],
  shipped: ['delivered', 'processing', 'cancelled'],
  delivered: ['shipped'],
  cancelled: [],
};

export function canTransitionOrderStatus(current: Order['status'], next: Order['status']): boolean {
  if (current === next) return true;
  return ALLOWED_ORDER_STATUS_TRANSITIONS[current]?.includes(next) ?? false;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  discount: number;
  type: 'percentage' | 'fixed';
  minOrder: number;
  active: boolean;
  isReferralPartner?: boolean;
  description?: string;
  expiresText?: string;
}

export interface Invoice {
  orderId: string;
  invoiceNumber: string;
  date: string;
  order: Order;
}

export interface StoreSettings {
  upiId: string;
  businessAddress: {
    name: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    phone: string;
  };
  enableCOD: boolean;
  enableBankTransfer: boolean;
  enableYoupi?: boolean;
  youpiApiUrl?: string;
  youpiMerchantKey?: string;
}

export interface FeedbackMessage {
  sender: 'customer' | 'admin';
  text: string;
  timestamp: string;
}

export interface SiteFeedback {
  id: string;
  userId?: string;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'read' | 'resolved';
  createdAt: string;
  conversation?: FeedbackMessage[];
}

export interface AbandonedCart {
  id: string;
  name: string;
  phone: string;
  cart: CartItem[];
  updatedAt: string;
}

export interface Affiliate {
  id: string;
  userId: string;
  referralCode: string;
  commissionRate: number; // e.g. 10 for 10%
  totalEarnings: number;
  paidEarnings: number;
  paymentUpi?: string;
  status: 'pending' | 'active' | 'suspended';
  createdAt: string;
}

export interface AffiliateSale {
  id: string;
  affiliateId: string;
  orderId: string;
  orderAmount: number;
  commissionEarned: number;
  status: 'pending' | 'approved' | 'paid' | 'cancelled';
  createdAt: string;
}

