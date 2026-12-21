import { useStore } from '../store';

export function isVisakhapatnam(city?: string): boolean {
    if (!city) return false;
    const clean = city.trim().toLowerCase();
    return clean.includes('visakhapatnam') || clean.includes('vizag') || clean.includes('waltair');
}

export function getFreeDeliveryThreshold(city?: string): number {
    return isVisakhapatnam(city) ? 1000 : 1500;
}

export function useCartTotals(destinationCity?: string) {
    const cart = useStore((state) => state.cart);
    const appliedCoupon = useStore((state) => state.appliedCoupon);
    const appliedReferralCode = useStore((state) => state.appliedReferralCode);
    const user = useStore((state) => state.user);

    const subtotal = cart.reduce((sum, item) => sum + (item?.variant?.price ?? 0) * (item?.quantity ?? 1), 0);

    // 1. Regular coupon discount
    let couponDiscount = 0;
    if (appliedCoupon) {
        couponDiscount = appliedCoupon.type === 'percentage'
            ? (subtotal * appliedCoupon.discount) / 100
            : appliedCoupon.discount;
    }

    // 2. Referral partner discount
    const referralDiscount = 0;
    const isRefDiscountActive = false;

    const discount = couponDiscount + referralDiscount;

    // Delivery charges: Free in Visakhapatnam above ₹1000, Rest of India above ₹1500; otherwise ₹50
    const savedDefaultCity =
        user?.addresses?.find((a) => a.isDefault)?.city ||
        user?.addresses?.[0]?.city;
    const city = destinationCity || savedDefaultCity || user?.address?.city;
    const freeDeliveryThreshold = getFreeDeliveryThreshold(city);
    const isFreeDelivery = subtotal >= freeDeliveryThreshold;
    const shipping = isFreeDelivery ? 0 : 50;

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const totalRaw = discountedSubtotal + shipping;
    const total = Math.round(totalRaw * 100) / 100;

    return {
        subtotal,
        discount,
        couponDiscount,
        referralDiscount,
        isRefDiscountActive,
        appliedReferralCode,
        appliedCoupon,
        shipping,
        isFreeDelivery,
        freeDeliveryThreshold,
        isVizag: isVisakhapatnam(city),
        total,
        displayAmount: total.toFixed(2),
        displayAmountWhole: Math.round(total)
    };
}

