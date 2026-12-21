import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, ProductVariant, CartItem, User, Order, Coupon, ComboProduct, DisplayImage, StoreSettings, UserAddress, Address, Review, SiteFeedback, AbandonedCart, FeedbackMessage, canTransitionOrderStatus } from '../types';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import { getOptimizedImageUrl } from '../utils';

// Sample Products with variants and stock
const sampleProducts: Product[] = [];

const sampleCombos: ComboProduct[] = [];

const sampleDisplayImages: DisplayImage[] = [];

const defaultSettings: StoreSettings = {
  upiId: 'paytm.s4bc2pb@pty',
  businessAddress: {
    name: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
  },
  enableCOD: false,
  enableBankTransfer: false,
};

const sampleCoupons: Coupon[] = [];

interface StoreState {
  products: Product[];
  combos: ComboProduct[];
  displayImages: DisplayImage[];
  settings: StoreSettings;
  cart: CartItem[];
  user: User | null;
  wishlist: string[];
  orders: Order[];
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  appliedReferralCode: string | null;
  isAdmin: boolean;
  isLoading: boolean;
  reviews: Record<string, Review[]>; // Product ID to Reviews mapping
  siteFeedbacks: SiteFeedback[];

  // Cart actions
  addToCart: (product: Product, variant: ProductVariant, quantity?: number, noGarlic?: boolean) => void;
  removeFromCart: (productId: string, weight: string, noGarlic?: boolean) => void;
  updateQuantity: (productId: string, weight: string, quantity: number, noGarlic?: boolean) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // User actions
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  addUserAddress: (address: UserAddress) => void;
  updateUserAddress: (address: UserAddress) => void;
  deleteUserAddress: (addressId: string) => void;
  setDefaultAddress: (addressId: string) => void;

  // Order actions
  createOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  updateOrderTracking: (orderId: string, trackingId: string, carrier: string) => void;
  updateOrderShippingExpense: (orderId: string, expense: number) => void;
  updatePaymentStatus: (orderId: string, status: Order['paymentStatus']) => void;
  updateOrderAddress: (orderId: string, address: Address) => Promise<void>;

  // Coupon & Referral actions
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }> | { success: boolean; message: string };
  removeCoupon: () => void;
  applyReferralCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removeReferralCode: () => void;
  addCoupon: (coupon: Coupon) => void;
  toggleCoupon: (code: string) => void;
  deleteCoupon: (code: string) => void;

  // Product actions
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;

  // Combo actions
  addCombo: (combo: ComboProduct) => void;
  updateCombo: (combo: ComboProduct) => void;
  deleteCombo: (comboId: string) => void;

  // Display Image actions
  addDisplayImage: (image: DisplayImage) => void;
  updateDisplayImage: (image: DisplayImage) => void;
  deleteDisplayImage: (imageId: string) => void;

  // Settings actions
  updateSettings: (settings: StoreSettings) => void;

  // Review actions
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => Promise<{ success: boolean; message: string }>;
  fetchReviews: (productId: string) => Promise<void>;

  // Feedback actions
  submitFeedback: (feedback: Omit<SiteFeedback, 'id' | 'createdAt' | 'status' | 'conversation'>) => Promise<{ success: boolean; message: string }>;
  fetchFeedbacks: () => Promise<void>;
  updateFeedbackStatus: (feedbackId: string, status: SiteFeedback['status']) => Promise<void>;
  addFeedbackReply: (feedbackId: string, text: string, sender: 'customer' | 'admin') => Promise<void>;
  
  // Realtime Feedback
  typingStatus: Record<string, string>;
  setTypingStatus: (feedbackId: string, sender: string) => void;
  broadcastTyping: (feedbackId: string, sender: string) => void;
  subscribeToFeedbacks: () => () => void;

  // Admin actions
  setAdmin: (isAdmin: boolean) => void;

  // Sync actions
  fetchInitialData: (showLoading?: boolean) => Promise<void>;
  initializeRealtimeSettings: () => () => void;
  syncCartWithCloud: () => Promise<void>;
  syncProfileWithCloud: () => Promise<void>;
  initializeRealtimeUserSync: () => () => void;
  initializeRealtimeProfiles: () => () => void;
  initializeRealtimeProducts: () => () => void;
  initializeRealtimeCoupons: () => () => void;
  initializeRealtimeOrders: () => () => void;
  initializeRealtimeVisits: () => () => void;

  // Analytics actions
  dailyVisits: number;
  totalVisits: number;
  fetchDailyVisits: () => Promise<void>;
  incrementDailyVisit: () => Promise<void>;
  
  abandonedCarts: AbandonedCart[];
  fetchAbandonedCarts: () => Promise<void>;
  clearAbandonedCart: (profileId: string) => Promise<boolean>;
}

let activeInitialDataPromise: Promise<void> | null = null;

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: sampleProducts,
      combos: sampleCombos,
      displayImages: sampleDisplayImages,
      settings: defaultSettings,
      cart: [],
      wishlist: [],
      user: null,
      orders: [],
      coupons: sampleCoupons,
      appliedCoupon: null,
      appliedReferralCode: typeof window !== 'undefined' ? (localStorage.getItem('affiliate_ref') || null) : null,
      isAdmin: false,
      isLoading: false,
      reviews: {},
      siteFeedbacks: [],
      dailyVisits: 0,
      totalVisits: 0,
      abandonedCarts: [],

      addToCart: (product, variant, quantity = 1, noGarlic = false) => {
        const cart = get().cart;
        const existing = cart.find(
          (item) =>
            String(item.product.id) === String(product.id) &&
            item.variant.weight === variant.weight &&
            Boolean(item.noGarlic) === Boolean(noGarlic)
        );
        if (existing) {
          const newQuantity = existing.quantity + quantity;
          if (newQuantity <= 0) {
            set({
              cart: cart.filter(
                (item) =>
                  !(
                    String(item.product.id) === String(product.id) &&
                    item.variant.weight === variant.weight &&
                    Boolean(item.noGarlic) === Boolean(noGarlic)
                  )
              ),
            });
          } else {
            set({
              cart: cart.map((item) =>
                String(item.product.id) === String(product.id) &&
                item.variant.weight === variant.weight &&
                Boolean(item.noGarlic) === Boolean(noGarlic)
                  ? { ...item, quantity: newQuantity }
                  : item
              ),
            });
          }
        } else if (quantity > 0) {
          set({ cart: [...cart, { product, variant, quantity, noGarlic: Boolean(noGarlic) }] });
        }
        get().syncCartWithCloud();
      },

      removeFromCart: (productId, weight, noGarlic = false) => {
        set({
          cart: get().cart.filter(
            (item) =>
              !(
                String(item.product.id) === String(productId) &&
                item.variant.weight === weight &&
                Boolean(item.noGarlic) === Boolean(noGarlic)
              )
          ),
        });
        
        const newCartTotal = get().cart.reduce((sum, item) => sum + (item?.variant?.price ?? 0) * (item?.quantity ?? 1), 0);
        const appliedCoupon = get().appliedCoupon;
        if (appliedCoupon && newCartTotal < appliedCoupon.minOrder) {
          set({ appliedCoupon: null });
          toast(`Coupon ${appliedCoupon.code} removed: Cart subtotal below minimum ₹${appliedCoupon.minOrder}`, { icon: 'ℹ️' });
        }
        
        get().syncCartWithCloud();
      },

      updateQuantity: (productId, weight, quantity, noGarlic = false) => {
        if (quantity <= 0) {
          get().removeFromCart(productId, weight, noGarlic);
        } else {
          set({
            cart: get().cart.map((item) =>
              String(item.product.id) === String(productId) &&
              item.variant.weight === weight &&
              Boolean(item.noGarlic) === Boolean(noGarlic)
                ? { ...item, quantity }
                : item
            ),
          });
          
          const newCartTotal = get().cart.reduce((sum, item) => sum + (item?.variant?.price ?? 0) * (item?.quantity ?? 1), 0);
          const appliedCoupon = get().appliedCoupon;
          if (appliedCoupon && newCartTotal < appliedCoupon.minOrder) {
            set({ appliedCoupon: null });
            toast(`Coupon ${appliedCoupon.code} removed: Cart subtotal below minimum ₹${appliedCoupon.minOrder}`, { icon: 'ℹ️' });
          }
          
          get().syncCartWithCloud();
        }
      },

      clearCart: () => {
        set({ cart: [], appliedCoupon: null });
        get().syncCartWithCloud();
      },

      toggleWishlist: (productId) => {
        const wishlist = get().wishlist || [];
        if (wishlist.includes(productId)) {
          set({ wishlist: wishlist.filter(id => id !== productId) });
        } else {
          set({ wishlist: [...wishlist, productId] });
        }
      },

      login: (user) => {
        set({ user, isAdmin: user.role === 'admin' });
      },

      logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, isAdmin: false });
      },

      updateUser: (user) => {
        set({ user });
        get().syncProfileWithCloud();
      },

      addUserAddress: (address) => {
        const user = get().user;
        if (!user) return;
        const addresses = user.addresses || [];
        if (address.isDefault) {
          addresses.forEach(a => a.isDefault = false);
        }
        const updatedUser = { ...user, addresses: [...addresses, address] };
        set({ user: updatedUser });
        get().syncProfileWithCloud();
      },
      updateUserAddress: (address) => {
        const user = get().user;
        if (!user) return;
        let addresses = user.addresses || [];
        if (address.isDefault) {
          addresses = addresses.map(a => ({ ...a, isDefault: false }));
        }
        set({
          user: {
            ...user,
            addresses: addresses.map(a => a.id === address.id ? address : a)
          }
        });
        get().syncProfileWithCloud();
      },


      deleteUserAddress: (addressId) => {
        const user = get().user;
        if (!user) return;
        set({
          user: {
            ...user,
            addresses: (user.addresses || []).filter(a => a.id !== addressId)
          }
        });
        get().syncProfileWithCloud();
      },

      setDefaultAddress: (addressId) => {
        const user = get().user;
        if (!user) return;
        set({
          user: {
            ...user,
            addresses: (user.addresses || []).map(a => ({ ...a, isDefault: a.id === addressId }))
          }
        });
        get().syncProfileWithCloud();
      },

      createOrder: async (order) => {
        let txnId: string | null = order.transactionId?.trim() || null;
        if (order.paymentMethod === 'cod') {
          // COD orders must have a unique reference so they don't violate idx_orders_unique_transaction_id
          txnId = (!txnId || txnId === 'COD') ? `COD-${order.id}` : txnId;
        }

        const { error } = await supabase.from('orders').insert({
          id: order.id,
          user_id: order.userId,
          user_name: order.userName,
          user_email: order.userEmail,
          user_phone: order.userPhone,
          items: order.items,
          total: order.total,
          discount: order.discount,
          final_amount: order.finalAmount,
          coupon_code: order.couponCode,
          affiliate_code: order.affiliateCode,
          address: order.address,
          status: order.status,
          payment_status: order.paymentStatus,
          payment_method: order.paymentMethod,
          transaction_id: txnId,
          tracking_id: order.trackingId,
          carrier: order.carrier,
        });

        if (error) {
          console.error("Error creating order in Supabase:", error);
          throw error;
        }
        
        // Only set locally if insert succeeded
        set({ orders: [...get().orders, { ...order, transactionId: txnId || undefined }] });
      },

      updateOrderStatus: async (orderId, status) => {
        const currentOrder = get().orders.find((o) => o.id === orderId);
        if (currentOrder && !canTransitionOrderStatus(currentOrder.status, status)) {
          toast.error(`Invalid status change: ${currentOrder.status} → ${status}`);
          return;
        }

        const updatedAt = new Date().toISOString();
        set({
          orders: get().orders.map((order) =>
            order.id === orderId
              ? { ...order, status, updatedAt }
              : order
          ),
        });
        await supabase.from('orders').update({ status, updated_at: updatedAt }).eq('id', orderId);
      },

      updatePaymentStatus: async (orderId, paymentStatus) => {
        const updatedAt = new Date().toISOString();
        const currentOrder = get().orders.find(o => o.id === orderId);
        let status = currentOrder?.status;
        if (paymentStatus === 'approved') {
          status = 'payment_approved';
        } else if (paymentStatus === 'rejected') {
          status = 'cancelled';
        }

        set({
          orders: get().orders.map((order) =>
            order.id === orderId
              ? {
                ...order,
                paymentStatus,
                status: status as Order['status'],
                updatedAt,
              }
              : order
          ),
        });

        await supabase.from('orders').update({
          payment_status: paymentStatus,
          status,
          updated_at: updatedAt
        }).eq('id', orderId);
      },

      updateOrderTracking: async (orderId, trackingId, carrier) => {
        const updatedAt = new Date().toISOString();
        set({
          orders: get().orders.map((order) =>
            order.id === orderId
              ? {
                ...order,
                trackingId,
                carrier,
                status: 'shipped',
                updatedAt,
              }
              : order
          ),
        });

        await supabase.from('orders').update({
          tracking_id: trackingId,
          carrier,
          status: 'shipped',
          updated_at: updatedAt
        }).eq('id', orderId);
      },

      updateOrderShippingExpense: async (orderId, expense) => {
        const updatedAt = new Date().toISOString();
        set({
          orders: get().orders.map((order) =>
            order.id === orderId
              ? {
                ...order,
                shippingExpense: expense,
                updatedAt,
              }
              : order
          ),
        });

        await supabase.from('orders').update({
          shipping_expense: expense,
          updated_at: updatedAt,
        }).eq('id', orderId);
      },

      updateOrderAddress: async (orderId, address) => {
        const updatedAt = new Date().toISOString();
        set({
          orders: get().orders.map((order) =>
            order.id === orderId
              ? {
                ...order,
                address,
                updatedAt,
              }
              : order
          ),
        });

        await supabase.from('orders').update({
          address,
          updated_at: updatedAt,
        }).eq('id', orderId);
      },

      applyCoupon: async (code) => {
        const trimmedCode = code.trim().toUpperCase();
        if (!trimmedCode) return { success: false, message: 'Please enter a coupon code' };

        // 1. Check standard database coupons
        const coupon = get().coupons.find(
          (c) => c.code.trim().toUpperCase() === trimmedCode && c.active
        );
        if (coupon) {
          const cartTotal = get().cart.reduce(
            (sum, item) => sum + (item?.variant?.price ?? 0) * (item?.quantity ?? 1),
            0
          );
          if (cartTotal < coupon.minOrder) {
            return {
              success: false,
              message: `Minimum order amount is ₹${coupon.minOrder}`,
            };
          }
          set({ appliedCoupon: coupon });
          return { success: true, message: `Coupon ${coupon.code} applied successfully!` };
        }

        // 2. Check if this is an affiliate member referral code
        const storedRef = localStorage.getItem('affiliate_ref')?.trim().toUpperCase();
        let isAffiliate = Boolean(
          (storedRef && trimmedCode === storedRef) || 
          trimmedCode.startsWith('VP-')
        );

        if (!isAffiliate) {
          try {
            const { data } = await supabase
              .from('affiliates')
              .select('referral_code, status')
              .eq('referral_code', trimmedCode)
              .maybeSingle();
            if (data && data.status === 'active') {
              isAffiliate = true;
            }
          } catch {
            // fallback
          }
        }

        if (isAffiliate) {
          localStorage.setItem('affiliate_ref', trimmedCode);
          set({ appliedReferralCode: trimmedCode });

          return {
            success: true,
            message: `🤝 Partner Referral Code ${trimmedCode} linked. You can also apply a normal coupon!`,
          };
        }

        return { success: false, message: 'Invalid coupon or referral code' };
      },

      removeCoupon: () => {
        set({ appliedCoupon: null });
      },

      applyReferralCode: async (code: string) => {
        const trimmedCode = code.trim().toUpperCase();
        if (!trimmedCode) return { success: false, message: 'Please enter a referral code' };

        let isAffiliate = trimmedCode.startsWith('VP-');
        if (!isAffiliate) {
          try {
            const { data } = await supabase
              .from('affiliates')
              .select('referral_code, status')
              .eq('referral_code', trimmedCode)
              .maybeSingle();
            if (data && data.status === 'active') {
              isAffiliate = true;
            }
          } catch {
            // fallback
          }
        }

        if (isAffiliate) {
          localStorage.setItem('affiliate_ref', trimmedCode);
          set({ appliedReferralCode: trimmedCode });

          return {
            success: true,
            message: `🤝 Partner Referral Code ${trimmedCode} linked. You can also apply a normal coupon!`,
          };
        }

        return { success: false, message: 'Invalid partner referral code' };
      },

      removeReferralCode: () => {
        localStorage.removeItem('affiliate_ref');
        set({ appliedReferralCode: null });
      },

      addCoupon: async (coupon) => {
        console.log('Attempting to add coupon:', coupon);
        const trimmedCode = coupon.code.trim().toUpperCase();
        const newCoupon = { ...coupon, code: trimmedCode };

        set({ coupons: [...get().coupons, newCoupon] });
        const { data, error } = await supabase.from('coupons').insert({
          code: trimmedCode,
          discount: coupon.discount,
          type: coupon.type,
          min_order: coupon.minOrder,
          active: coupon.active,
        }).select();

        if (error) {
          console.error('Error adding coupon to Supabase:', error);
          toast.error('Error adding coupon: ' + error.message);
        } else {
          console.log('Coupon added successfully to Supabase:', data);
        }
      },

      toggleCoupon: async (code) => {
        console.log('Attempting to toggle coupon:', code);
        const coupons = get().coupons;
        const coupon = coupons.find(c => c.code === code);
        if (!coupon) return;

        const newActive = !coupon.active;
        set({
          coupons: coupons.map((c) =>
            c.code === code ? { ...c, active: newActive } : c
          ),
        });

        const { error } = await supabase.from('coupons').update({ active: newActive }).eq('code', code);
        if (error) {
          console.error('Error toggling coupon in Supabase:', error);
          toast.error('Error updating coupon: ' + error.message);
        } else {
          console.log('Coupon toggled successfully in Supabase');
        }
      },

      deleteCoupon: async (code) => {
        set({ coupons: get().coupons.filter((c) => c.code !== code) });
        const { error } = await supabase.from('coupons').delete().eq('code', code);
        if (error) {
          console.error('Error deleting coupon in Supabase:', error);
          toast.error('Error deleting coupon: ' + error.message);
        }
      },

      // Product actions
      addProduct: async (product) => {
        console.log('Attempting to add product:', product);
        set({ products: [...get().products, product] });
        const { data, error } = await supabase.from('products').insert({
          id: product.id,
          name: product.name,
          description: product.description,
          category: product.category,
          image: product.hasNoGarlicOption ? `${product.image.split('#nogarlic')[0]}#nogarlic` : product.image.split('#nogarlic')[0],
          variants: product.variants,
          in_stock: product.inStock,
          rating: product.rating,
          reviews: product.reviews,
          best_seller: product.bestSeller,
          is_combo: false,
        }).select();

        if (error) {
          console.error('Error adding product to Supabase:', error);
          toast.error('Error adding product: ' + error.message);
        } else {
          console.log('Product added successfully to Supabase:', data);
        }
      },

      updateProduct: async (product) => {
        console.log('Attempting to update product:', product);
        set({
          products: get().products.map((p) =>
            p.id === product.id ? product : p
          ),
        });
        const { data, error } = await supabase.from('products').update({
          name: product.name,
          description: product.description,
          category: product.category,
          image: product.hasNoGarlicOption ? `${product.image.split('#nogarlic')[0]}#nogarlic` : product.image.split('#nogarlic')[0],
          variants: product.variants,
          in_stock: product.inStock,
          rating: product.rating,
          reviews: product.reviews,
          best_seller: product.bestSeller,
          updated_at: new Date().toISOString(),
        }).eq('id', product.id).select();

        if (error) {
          console.error('Error updating product in Supabase:', error);
          toast.error('Error updating product: ' + error.message);
        } else {
          console.log('Product updated successfully in Supabase:', data);
        }
      },

      deleteProduct: async (productId) => {
        console.log('Attempting to delete product:', productId);
        set({
          products: get().products.filter((p) => p.id !== productId),
        });
        const { error } = await supabase.from('products').delete().eq('id', productId);
        if (error) {
          console.error('Error deleting product from Supabase:', error);
          toast.error('Error deleting product: ' + error.message);
        } else {
          console.log('Product deleted successfully from Supabase');
        }
      },

      // Combo actions
      addCombo: async (combo) => {
        console.log('Attempting to add combo:', combo);
        set({ combos: [...get().combos, combo] });
        const { data, error } = await supabase.from('products').insert({
          id: combo.id,
          name: combo.name,
          description: combo.description,
          image: combo.image,
          category: 'Combo',
          combo_products: combo.products,
          is_combo: true,
          in_stock: combo.active,
          variants: [{ weight: 'Pack', mrp: combo.originalPrice, price: combo.comboPrice, stock: combo.stock }],
        }).select();

        if (error) {
          console.error('Error adding combo to Supabase:', error);
          toast.error('Error adding combo: ' + error.message);
        } else {
          console.log('Combo added successfully to Supabase:', data);
        }
      },

      updateCombo: async (combo) => {
        console.log('Attempting to update combo:', combo);
        set({
          combos: get().combos.map((c) =>
            c.id === combo.id ? combo : c
          ),
        });
        const { data, error } = await supabase.from('products').update({
          name: combo.name,
          description: combo.description,
          image: combo.image,
          category: 'Combo',
          combo_products: combo.products,
          in_stock: combo.active,
          variants: [{ weight: 'Pack', mrp: combo.originalPrice, price: combo.comboPrice, stock: combo.stock }],
          updated_at: new Date().toISOString(),
        }).eq('id', combo.id).select();

        if (error) {
          console.error('Error updating combo in Supabase:', error);
          toast.error('Error updating combo: ' + error.message);
        } else {
          console.log('Combo updated successfully in Supabase:', data);
        }
      },

      deleteCombo: async (comboId) => {
        console.log('Attempting to delete combo:', comboId);
        set({
          combos: get().combos.filter((c) => c.id !== comboId),
        });
        const { error } = await supabase.from('products').delete().eq('id', comboId);
        if (error) {
          console.error('Error deleting combo from Supabase:', error);
          toast.error('Error deleting combo: ' + error.message);
        } else {
          console.log('Combo deleted successfully from Supabase');
        }
      },

      // Display Image actions
      addDisplayImage: (image) => {
        set({ displayImages: [...get().displayImages, image] });
      },

      updateDisplayImage: (image) => {
        set({
          displayImages: get().displayImages.map((i) =>
            i.id === image.id ? image : i
          ),
        });
      },

      deleteDisplayImage: (imageId) => {
        set({
          displayImages: get().displayImages.filter((i) => i.id !== imageId),
        });
      },

      // Settings actions
      updateSettings: async (settings) => {
        try {
          console.log('Updating settings:', settings);

          const { data, error } = await supabase.from('store_settings').update({
            business_address: settings.businessAddress,
            enable_cod: settings.enableCOD,
            enable_bank_transfer: settings.enableBankTransfer,
            upi_id: settings.upiId,
            updated_at: new Date().toISOString(),
          }).eq('id', 1).select();

          if (error) {
            console.error('Error updating settings:', error);
            throw error;
          }

          console.log('Settings updated successfully in database:', data);
          set({ settings });
        } catch (error) {
          console.error('Failed to update settings:', error);
          // Revert to previous settings on error
          const { data: settingsData } = await supabase.from('store_settings').select('*').eq('id', 1).single();
          if (settingsData) {
            set({
              settings: {
                upiId: settingsData.upi_id || defaultSettings.upiId,
                businessAddress: settingsData.business_address,
                enableCOD: settingsData.enable_cod ?? defaultSettings.enableCOD,
                enableBankTransfer: settingsData.enable_bank_transfer ?? defaultSettings.enableBankTransfer,
              }
            });
          }
        }
      },

      setAdmin: (isAdmin: boolean) => {
        set({ isAdmin });
      },

      addReview: async (reviewData) => {
        const { data, error } = await supabase.from('reviews').insert({
          product_id: reviewData.productId,
          user_id: reviewData.userId,
          user_name: reviewData.userName,
          rating: reviewData.rating,
          comment: reviewData.comment,
        }).select().single();

        if (error) {
          return { success: false, message: error.message };
        }

        const newReview: Review = {
          id: data.id,
          productId: data.product_id,
          userId: data.user_id,
          userName: data.user_name,
          rating: data.rating,
          comment: data.comment,
          createdAt: data.created_at,
        };

        const currentReviews = get().reviews[reviewData.productId] || [];
        set({
          reviews: {
            ...get().reviews,
            [reviewData.productId]: [newReview, ...currentReviews],
          },
        });

        // Fetch product again to update its rating/reviews count (updated by DB trigger)
        const { data: updatedProduct } = await supabase.from('products').select('*').eq('id', reviewData.productId).single();
        if (updatedProduct) {
          set({
            products: get().products.map(p => p.id === reviewData.productId ? {
              ...p,
              rating: Number(updatedProduct.rating),
              reviews: updatedProduct.reviews,
            } : p)
          });
        }

        return { success: true, message: 'Review submitted successfully!' };
      },

      fetchReviews: async (productId) => {
        const { data, error } = await supabase
          .from('reviews')
          .select('*')
          .eq('product_id', productId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          const formattedReviews: Review[] = data.map(r => ({
            id: r.id,
            productId: r.product_id,
            userId: r.user_id,
            userName: r.user_name,
            rating: r.rating,
            comment: r.comment,
            createdAt: r.created_at,
          }));

          set({
            reviews: {
              ...get().reviews,
              [productId]: formattedReviews,
            },
          });
        }
      },

      submitFeedback: async (feedback) => {
        const initialConversation = [{ sender: 'customer', text: feedback.message, timestamp: new Date().toISOString() }];
        const { data, error } = await supabase.from('site_feedback').insert({
          user_id: feedback.userId || null,
          name: feedback.name,
          email: feedback.email,
          message: JSON.stringify(initialConversation),
          status: 'new'
        }).select().single();

        if (error) {
          console.error("Error submitting feedback:", error);
          return { success: false, message: error.message };
        }

        // Add to local state
        const newFeedback: SiteFeedback = {
          id: data.id,
          userId: data.user_id,
          name: data.name,
          email: data.email,
          message: feedback.message,
          status: data.status,
          createdAt: data.created_at,
          conversation: initialConversation as FeedbackMessage[]
        };
        set({ siteFeedbacks: [newFeedback, ...get().siteFeedbacks] });

        return { success: true, message: 'Thank you for your feedback!' };
      },

      fetchFeedbacks: async () => {
        const { isAdmin, user } = get();
        if (!isAdmin && !user) return;
        
        let query = supabase.from('site_feedback').select('*').order('created_at', { ascending: false });
        if (!isAdmin && user) {
          query = query.eq('user_id', user.id);
        }

        const { data, error } = await query;

        if (!error && data) {
          const formatted: SiteFeedback[] = data.map(f => {
            let conversation: FeedbackMessage[] = [];
            try {
              if (f.message.startsWith('[')) {
                conversation = JSON.parse(f.message);
              } else {
                conversation = [{ sender: 'customer', text: f.message, timestamp: f.created_at }];
              }
            } catch (e) {
              conversation = [{ sender: 'customer', text: f.message, timestamp: f.created_at }];
            }
            // Use the first message text as the display message summary
            const displayMessage = conversation.length > 0 ? conversation[0].text : f.message;
            return {
              id: f.id,
              userId: f.user_id,
              name: f.name,
              email: f.email,
              message: displayMessage,
              status: f.status,
              createdAt: f.created_at,
              conversation: conversation.length > 0 ? conversation : [{ sender: 'customer', text: displayMessage, timestamp: f.created_at }]
            };
          });
          set({ siteFeedbacks: formatted });
        }
      },

      updateFeedbackStatus: async (feedbackId, status) => {
        set({
          siteFeedbacks: get().siteFeedbacks.map(f => 
            f.id === feedbackId ? { ...f, status } : f
          )
        });
        
        const { error, data } = await supabase.from('site_feedback').update({ status }).eq('id', feedbackId).select();
        if (error || !data || data.length === 0) {
          console.error("Error updating feedback status:", error || "No rows updated (RLS policy might be blocking updates)");
          toast.error("Failed to update status. Please check your Supabase RLS policies.");
        }
      },

      addFeedbackReply: async (feedbackId, text, sender) => {
        const currentFeedbacks = get().siteFeedbacks;
        const feedback = currentFeedbacks.find(f => f.id === feedbackId);
        if (!feedback || !feedback.conversation) return;

        const newReply: FeedbackMessage = { sender, text, timestamp: new Date().toISOString() };
        const updatedConversation = [...feedback.conversation, newReply];
        const status = sender === 'admin' ? 'read' : 'new';

        set({
          siteFeedbacks: currentFeedbacks.map(f =>
            f.id === feedbackId ? { ...f, conversation: updatedConversation, status } : f
          )
        });

        const { error, data } = await supabase.from('site_feedback').update({ 
          message: JSON.stringify(updatedConversation),
          status
        }).eq('id', feedbackId).select();
        
        if (error || !data || data.length === 0) {
          console.error("Error updating feedback reply:", error || "No rows updated (RLS policy might be blocking updates)");
          toast.error("Failed to send reply. Please check your Supabase RLS policies for the site_feedback table.");
        }
      },

      typingStatus: {},
      setTypingStatus: (feedbackId, sender) => {
        set((state) => ({
          typingStatus: { ...state.typingStatus, [feedbackId]: sender }
        }));
      },
      broadcastTyping: (feedbackId, sender) => {
        // Reuse a stable channel name so we don't create infinite channels on every keystroke
        const channel = supabase.channel('feedback_typing', { config: { broadcast: { self: false } } });
        channel.subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            channel.send({
              type: 'broadcast',
              event: 'typing',
              payload: { feedbackId, sender }
            });
            // Immediately cleanup after sending
            setTimeout(() => supabase.removeChannel(channel), 500);
          }
        });
      },
      subscribeToFeedbacks: () => {
        // Postgres subscription for real-time messages
        const channelId = `site_feedback_changes_${crypto.randomUUID()}`;
        const channel = supabase.channel(channelId)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'site_feedback' },
            (payload) => {
              if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
                const newData = payload.new as any;
                let conversation: any[] = [];
                try {
                  if (newData.message && newData.message.startsWith('[')) {
                    conversation = JSON.parse(newData.message);
                  } else {
                    conversation = [{ sender: 'customer', text: newData.message, timestamp: newData.created_at }];
                  }
                } catch (e) {
                  conversation = [{ sender: 'customer', text: newData.message, timestamp: newData.created_at }];
                }
                const displayMessage = conversation.length > 0 ? conversation[0].text : newData.message;
                
                const updatedFeedback: any = {
                  id: newData.id,
                  userId: newData.user_id,
                  name: newData.name,
                  email: newData.email,
                  message: displayMessage,
                  status: newData.status,
                  createdAt: newData.created_at,
                  conversation: conversation.length > 0 ? conversation : [{ sender: 'customer', text: displayMessage, timestamp: newData.created_at }]
                };

                set((state) => {
                  const existingIndex = state.siteFeedbacks.findIndex(f => f.id === newData.id);
                  if (existingIndex >= 0) {
                    const newFeedbacks = [...state.siteFeedbacks];
                    newFeedbacks[existingIndex] = updatedFeedback;
                    return { siteFeedbacks: newFeedbacks };
                  } else {
                    return { siteFeedbacks: [updatedFeedback, ...state.siteFeedbacks] };
                  }
                });
              }
            }
          )
          .subscribe();

        // Broadcast subscription for typing indicators (per-feedback timeout map)
        const typingTimeouts = new Map<string, NodeJS.Timeout>();
        const typingChannel = supabase.channel('feedback_typing');
        typingChannel.on(
          'broadcast',
          { event: 'typing' },
          (payload) => {
            const { feedbackId, sender } = payload.payload;
            if (!feedbackId) return;
            get().setTypingStatus(feedbackId, sender);
            
            const existingTimeout = typingTimeouts.get(feedbackId);
            if (existingTimeout) clearTimeout(existingTimeout);
            
            // Clear typing status after 3 seconds of inactivity
            const timeout = setTimeout(() => {
              get().setTypingStatus(feedbackId, '');
              typingTimeouts.delete(feedbackId);
            }, 3000);
            typingTimeouts.set(feedbackId, timeout);
          }
        ).subscribe();

        return () => {
          supabase.removeChannel(channel);
          supabase.removeChannel(typingChannel);
          typingTimeouts.forEach((t) => clearTimeout(t));
          typingTimeouts.clear();
        };
      },

      fetchDailyVisits: async () => {
        try {
          const today = new Date().toISOString().split('T')[0];
          const { data, error } = await supabase
            .from('daily_visits')
            .select('visit_count')
            .eq('date', today)
            .single();

          if (!error && data) {
            set({ dailyVisits: data.visit_count });
          }

          if (get().isAdmin) {
            // Also fetch total visits across all days
            const { data: allVisitsData } = await supabase
              .from('daily_visits')
              .select('visit_count');
            
            if (allVisitsData) {
              const total = allVisitsData.reduce((sum, row) => sum + row.visit_count, 0);
              set({ totalVisits: total });
            }
          }
        } catch (error) {
          console.error('Error fetching daily visits:', error);
        }
      },

      incrementDailyVisit: async () => {
        try {
          const today = new Date().toISOString().split('T')[0];
          const { error } = await supabase.rpc('increment_daily_visit', { visit_date: today });
          if (!error) {
            get().fetchDailyVisits();
          }
        } catch (error) {
          console.error('Error incrementing daily visits:', error);
        }
      },

      fetchAbandonedCarts: async () => {
        if (!get().isAdmin) return;
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('id, name, phone, role, addresses, cart, updated_at')
            .not('cart', 'is', null);

          if (!error && data) {
            const currentUserId = get().user?.id;
            // Filter out empty carts and exclude admin accounts / current admin's own cart
            const abandoned = data
              .filter(p => {
                if (p.role === 'admin' || p.id === currentUserId) return false;
                return Array.isArray(p.cart) && p.cart.length > 0;
              })
              .map(p => {
                const cleanCart = (Array.isArray(p.cart) ? p.cart : []).filter(
                  (item: any) => item && typeof item === 'object'
                );

                // Use address name/phone as fallback if top-level profile is empty
                const firstAddr = Array.isArray(p.addresses) && p.addresses.length > 0 ? p.addresses[0] : null;
                const rawName = p.name?.trim() || firstAddr?.name?.trim();
                const name = rawName || 'Demo / Guest User';
                const rawPhone = p.phone?.trim() || firstAddr?.phone?.trim();
                const phone = rawPhone || 'No phone';

                return {
                  id: p.id,
                  name,
                  phone,
                  cart: cleanCart,
                  updatedAt: p.updated_at || new Date().toISOString(),
                };
              })
              .filter(p => p.cart.length > 0)
              .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            set({ abandonedCarts: abandoned });
          }
        } catch (err) {
          console.error('Error fetching abandoned carts:', err);
        }
      },

      clearAbandonedCart: async (profileId: string) => {
        try {
          const { error } = await supabase
            .from('profiles')
            .update({ cart: [] })
            .eq('id', profileId);

          if (error) {
            console.error('Error clearing abandoned cart:', error);
            toast.error('Failed to clear abandoned cart');
            return false;
          }

          set({
            abandonedCarts: get().abandonedCarts.filter(c => c.id !== profileId)
          });
          toast.success('Abandoned cart removed');
          return true;
        } catch (err) {
          console.error('Error clearing abandoned cart:', err);
          toast.error('Failed to clear abandoned cart');
          return false;
        }
      },

      fetchInitialData: async (showLoading = true) => {
        if (activeInitialDataPromise) {
          return activeInitialDataPromise;
        }
        if (showLoading) set({ isLoading: true });

        activeInitialDataPromise = (async () => {
          try {
          // 1. Fetch user profile first to determine role
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', user.id)
              .single();

            if (profile) {
              const role = profile.role || (user.app_metadata?.role as any) || 'customer';
              // Preserve local cart across refreshes (prevent restoring deleted items from stale cloud cache)
              const localCart = get().cart;
              const hasLocalCart = Array.isArray(localCart);
              const resolvedCart = hasLocalCart ? localCart : (Array.isArray(profile.cart) ? profile.cart : []);

              set({
                user: {
                  id: user.id,
                  email: user.email!,
                  name: profile.name || '',
                  phone: profile.phone || '',
                  addresses: profile.addresses || [],
                  role,
                  address: profile.addresses?.find((a: any) => a.isDefault) || profile.addresses?.[0] || {
                    street: '',
                    city: '',
                    state: '',
                    pincode: '',
                    country: 'India'
                  }
                },
                cart: resolvedCart,
                isAdmin: role === 'admin',
              });

              // Keep cloud in sync with the user's authoritative local cart
              // Keep cloud in sync with the user's authoritative local cart
              if (hasLocalCart) {
                get().syncCartWithCloud();
              }

              // If admin, load additional admin data
              if (role === 'admin') {
                get().fetchAbandonedCarts();
              }
            }
          }

          // 2. Fetch Products & Combos with specific columns
          const { data: productsData } = await supabase
            .from('products')
            .select('id, name, description, category, image, variants, in_stock, rating, reviews, best_seller, is_combo, combo_products');
          if (productsData) {
            const products = productsData.filter(p => !p.is_combo).map(p => ({
              id: p.id,
              name: p.name,
              description: p.description,
              category: p.category,
              image: getOptimizedImageUrl((p.image || '').split('#nogarlic')[0]),
              hasNoGarlicOption: (p.image || '').includes('#nogarlic'),
              variants: p.variants,
              inStock: p.in_stock,
              rating: Number(p.rating),
              reviews: p.reviews,
              bestSeller: p.best_seller,
            }));
            const combos = productsData.filter(p => p.is_combo).map(p => ({
              id: p.id,
              name: p.name,
              description: p.description,
              image: getOptimizedImageUrl(p.image),
              products: p.combo_products,
              originalPrice: p.variants?.[0]?.mrp || 0,
              comboPrice: p.variants?.[0]?.price || 0,
              stock: p.variants?.[0]?.stock || 0,
              active: p.in_stock,
            }));
            // Always update state even if arrays items are empty, to reflect DB state
            set({ products, combos });
          }

          // 3. Fetch Coupons
          const { data: couponsData } = await supabase
            .from('coupons')
            .select('code, discount, type, min_order, active');
          if (couponsData) {
            set({
              coupons: couponsData.map(c => ({
                code: c.code.trim(),
                discount: Number(c.discount),
                type: c.type,
                minOrder: Number(c.min_order),
                active: c.active,
              }))
            });
          }

          // 4. Fetch Settings
          const { data: settingsData } = await supabase
            .from('store_settings')
            .select('upi_id, business_address, enable_cod, enable_bank_transfer')
            .eq('id', 1)
            .single();
          if (settingsData) {
            set({
              settings: {
                upiId: settingsData.upi_id || defaultSettings.upiId,
                businessAddress: settingsData.business_address,
                enableCOD: settingsData.enable_cod,
                enableBankTransfer: settingsData.enable_bank_transfer,
              }
            });
          }

          // 5. Fetch Orders
          if (get().isAdmin) {
            const { data: ordersData } = await supabase.from('orders').select('*');
            if (ordersData) {
              set({
                orders: ordersData.map(o => ({
                  id: o.id,
                  userId: o.user_id,
                  userName: o.user_name,
                  userEmail: o.user_email,
                  userPhone: o.user_phone,
                  items: o.items,
                  total: Number(o.total),
                  discount: Number(o.discount),
                  finalAmount: Number(o.final_amount),
                  couponCode: o.coupon_code,
                  affiliateCode: o.affiliate_code,
                  address: o.address,
                  status: o.status,
                  paymentStatus: o.payment_status,
                  paymentMethod: o.payment_method,
                  transactionId: o.transaction_id,
                  trackingId: o.tracking_id,
                  carrier: o.carrier,
                  shippingExpense: o.shipping_expense ? Number(o.shipping_expense) : undefined,
                  createdAt: o.created_at,
                  updatedAt: o.updated_at,
                }))
              });
            }
          } else if (get().user) {
            const { data: ordersData } = await supabase
              .from('orders')
              .select('id, user_id, user_name, user_email, user_phone, items, total, discount, final_amount, coupon_code, affiliate_code, address, status, payment_status, payment_method, transaction_id, tracking_id, carrier, shipping_expense, created_at, updated_at')
              .eq('user_id', get().user!.id)
              .order('created_at', { ascending: false })
              .limit(50);
            if (ordersData) {
              set({
                orders: ordersData.map(o => ({
                  id: o.id,
                  userId: o.user_id,
                  userName: o.user_name,
                  userEmail: o.user_email,
                  userPhone: o.user_phone,
                  items: o.items,
                  total: Number(o.total),
                  discount: Number(o.discount),
                  finalAmount: Number(o.final_amount),
                  couponCode: o.coupon_code,
                  affiliateCode: o.affiliate_code,
                  address: o.address,
                  status: o.status,
                  paymentStatus: o.payment_status,
                  paymentMethod: o.payment_method,
                  transactionId: o.transaction_id,
                  trackingId: o.tracking_id,
                  carrier: o.carrier,
                  shippingExpense: o.shipping_expense ? Number(o.shipping_expense) : undefined,
                  createdAt: o.created_at,
                  updatedAt: o.updated_at,
                }))
              });
            }
          }
        } catch (err) {
          console.error('Error fetching initial data:', err);
        } finally {
          activeInitialDataPromise = null;
          if (showLoading) set({ isLoading: false });
        }
      })();

      return activeInitialDataPromise;
    },

      syncCartWithCloud: async () => {
        const user = get().user;
        if (!user) return;

        try {
          const { error } = await supabase.from('profiles').update({
            cart: get().cart,
            updated_at: new Date().toISOString(),
          }).eq('id', user.id);
          if (error) {
            console.error('Error syncing cart with cloud:', error);
          }
        } catch (err) {
          console.error('Failed to sync cart with cloud:', err);
        }
      },

      syncProfileWithCloud: async () => {
        const user = get().user;
        if (!user) return;

        // Never send 'role' from client profile updates to prevent privilege escalation
        await supabase.from('profiles').update({
          name: user.name,
          phone: user.phone,
          addresses: user.addresses,
          updated_at: new Date().toISOString(),
        }).eq('id', user.id);
      },

      initializeRealtimeUserSync: () => {
        const user = get().user;
        if (!user) return () => { };

        const channelId = `user-sync-${user.id}-${crypto.randomUUID()}`;
        const channel = supabase
          .channel(channelId)
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'profiles',
              filter: `id=eq.${user.id}`,
            },
            (payload) => {
              const newProfile = payload.new;
              set((state) => ({
                user: state.user ? {
                  ...state.user,
                  name: newProfile.name,
                  phone: newProfile.phone,
                  role: newProfile.role || state.user.role,
                  addresses: newProfile.addresses,
                } : null,
                cart: state.cart,
                isAdmin: (newProfile.role || state.user?.role) === 'admin',
              }));
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },

      initializeRealtimeProfiles: () => {
        const state = get();
        if (!state.isAdmin) return () => {};

        const channelId = `admin-profiles-sync-${crypto.randomUUID()}`;
        const channel = supabase
          .channel(channelId)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'profiles',
            },
            () => {
              // Re-fetch abandoned carts when any profile updates
              // This is a simple approach; we could also update the local state directly
              get().fetchAbandonedCarts();
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },

      initializeRealtimeSettings: () => {
        const channelId = `settings-${crypto.randomUUID()}`;
        const channel = supabase
          .channel(channelId)
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'store_settings',
              filter: 'id=eq.1',
            },
            (payload) => {
              const newSettings = payload.new;
              set({
                settings: {
                  upiId: newSettings.upi_id || defaultSettings.upiId,
                  businessAddress: newSettings.business_address || defaultSettings.businessAddress,
                  enableCOD: newSettings.enable_cod ?? defaultSettings.enableCOD,
                  enableBankTransfer: newSettings.enable_bank_transfer ?? defaultSettings.enableBankTransfer,
                },
              });
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },

      initializeRealtimeProducts: () => {
        const channelId = `products-sync-${crypto.randomUUID()}`;
        const channel = supabase
          .channel(channelId)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'products' },
            (payload) => {
              const { eventType, new: newRecord, old: oldRecord } = payload;

              if (eventType === 'INSERT' || eventType === 'UPDATE') {
                if (newRecord.is_combo) {
                  const combo = {
                    id: newRecord.id,
                    name: newRecord.name,
                    description: newRecord.description,
                    image: getOptimizedImageUrl(newRecord.image),
                    products: newRecord.combo_products,
                    originalPrice: newRecord.variants?.[0]?.mrp || 0,
                    comboPrice: newRecord.variants?.[0]?.price || 0,
                    stock: newRecord.variants?.[0]?.stock || 0,
                    active: newRecord.in_stock,
                  };
                  set((state) => ({
                    combos: eventType === 'INSERT'
                      ? (state.combos.some(c => c.id === combo.id) ? state.combos : [...state.combos, combo])
                      : state.combos.map(c => c.id === combo.id ? combo : c)
                  }));
                } else {
                  const product = {
                    id: newRecord.id,
                    name: newRecord.name,
                    description: newRecord.description,
                    category: newRecord.category,
                    image: getOptimizedImageUrl(newRecord.image),
                    variants: newRecord.variants,
                    inStock: newRecord.in_stock,
                    rating: Number(newRecord.rating),
                    reviews: newRecord.reviews,
                    bestSeller: newRecord.best_seller,
                  };
                  set((state) => ({
                    products: eventType === 'INSERT'
                      ? (state.products.some(p => p.id === product.id) ? state.products : [...state.products, product])
                      : state.products.map(p => p.id === product.id ? product : p)
                  }));
                }
              } else if (eventType === 'DELETE') {
                set((state) => ({
                  products: state.products.filter(p => p.id !== oldRecord.id),
                  combos: state.combos.filter(c => c.id !== oldRecord.id)
                }));
              }
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },

      initializeRealtimeOrders: () => {
        const channelId = `orders-sync-${crypto.randomUUID()}`;
        const channel = supabase
          .channel(channelId)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'orders' },
            (payload) => {
              const { eventType, new: newRecord, old: oldRecord } = payload;
              const mapOrder = (o: any) => ({
                id: o.id,
                userId: o.user_id,
                userName: o.user_name,
                userEmail: o.user_email,
                userPhone: o.user_phone,
                items: o.items,
                total: Number(o.total),
                discount: Number(o.discount),
                finalAmount: Number(o.final_amount),
                couponCode: o.coupon_code,
                address: o.address,
                status: o.status,
                paymentStatus: o.payment_status,
                paymentMethod: o.payment_method,
                transactionId: o.transaction_id,
                trackingId: o.tracking_id,
                carrier: o.carrier,
                createdAt: o.created_at,
                updatedAt: o.updated_at,
              });

              if (eventType === 'INSERT') {
                // Admin: add to full list; Customer: add only their own orders
                const state = get();
                if (state.isAdmin) {
                  set((s) => ({
                    orders: s.orders.some((o) => o.id === newRecord.id)
                      ? s.orders
                      : [mapOrder(newRecord), ...s.orders],
                  }));
                } else if (state.user && newRecord.user_id === state.user.id) {
                  set((s) => ({
                    orders: s.orders.some((o) => o.id === newRecord.id)
                      ? s.orders
                      : [mapOrder(newRecord), ...s.orders],
                  }));
                }
              } else if (eventType === 'UPDATE') {
                set((s) => ({
                  orders: s.orders.map((o) =>
                    o.id === newRecord.id ? mapOrder(newRecord) : o
                  ),
                }));
              } else if (eventType === 'DELETE') {
                set((s) => ({
                  orders: s.orders.filter((o) => o.id !== oldRecord.id),
                }));
              }
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },

      initializeRealtimeVisits: () => {
        const channelId = `visits-sync-${crypto.randomUUID()}`;
        const channel = supabase
          .channel(channelId)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'daily_visits' },
            () => {
              get().fetchDailyVisits();
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },

      initializeRealtimeCoupons: () => {
        const channelId = `coupons-sync-${crypto.randomUUID()}`;
        const channel = supabase
          .channel(channelId)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'coupons' },
            (payload) => {
              const { eventType, new: newRecord, old: oldRecord } = payload;

              if (eventType === 'INSERT' || eventType === 'UPDATE') {
                const coupon = {
                  code: newRecord.code.trim(),
                  discount: Number(newRecord.discount),
                  type: newRecord.type,
                  minOrder: Number(newRecord.min_order),
                  active: newRecord.active,
                };
                set((state) => ({
                  coupons: eventType === 'INSERT'
                    ? (state.coupons.some(c => c.code === coupon.code) ? state.coupons : [...state.coupons, coupon])
                    : state.coupons.map(c => c.code === coupon.code ? coupon : c)
                }));
              } else if (eventType === 'DELETE') {
                set((state) => ({
                  coupons: state.coupons.filter(c => c.code !== oldRecord.code)
                }));
              }
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },
    }),
    {
      name: 'vaddadi-pickles-store',
      version: 8,
      partialize: (state) => Object.fromEntries(
        Object.entries(state).filter(([key]) => !['isAdmin'].includes(key))
      ),
      migrate: (persistedState: any, version) => {
        if (version === 0) {
          // Migration from version 0 to 2
          return {
            ...persistedState,
            settings: defaultSettings,
          };
        }
        if (version === 1) {
          // Migration from version 1 to 2
          return {
            ...persistedState,
            settings: {
              ...defaultSettings,
              ...(persistedState.settings || {}),
            },
          };
        }
        if (version === 2) {
          // Migration from version 2 to 3 - Reset combos to fix structure mismatch
          return {
            ...persistedState,
            combos: sampleCombos,
          };
        }
        if (version === 3) {
          // Migration from version 3 to 4 - Force update UPI ID
          return {
            ...persistedState,
            settings: {
              ...(persistedState.settings || defaultSettings),
              upiId: 'paytm.s4bc2pb@pty',
            },
          };
        }
        if (version === 4) {
          // Migration from version 4 to 5 - Force update Merchant Name
          return {
            ...persistedState,
            settings: {
              ...(persistedState.settings || defaultSettings),
              businessAddress: {
                ...(persistedState.settings?.businessAddress || defaultSettings.businessAddress),
                name: 'VADDADI PICKLES',
              },
            },
          };
        }
        if (version === 5) {
          // Migration from version 5 to 6 - Force update payment details
          return {
            ...persistedState,
            settings: {
              ...(persistedState.settings || defaultSettings),
              upiId: 'paytm.s4bc2pb@pty',
              businessAddress: {
                ...(persistedState.settings?.businessAddress || defaultSettings.businessAddress),
                name: 'VADDADI PICKLES',
              },
            },
          };
        }
        if (version === 6) {
          // Migration from version 6 to 7 - Add enableBankTransfer
          return {
            ...persistedState,
            settings: {
              ...(persistedState.settings || defaultSettings),
              enableBankTransfer: true,
            },
          };
        }
        if (version < 8) {
          // Migration to version 8 - Update UPI ID to paytm.s4bc2pb@pty
          return {
            ...persistedState,
            settings: {
              ...(persistedState.settings || defaultSettings),
              upiId: 'paytm.s4bc2pb@pty',
            },
          };
        }
        return persistedState;
      },
    }
  )
);
