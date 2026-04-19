import { createContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Product } from '../lib/products';
import { Coupon, applyDiscount } from '../lib/coupons';
import { validateCouponForCart } from '@/services/coupons';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';
import { replaceRemoteCart } from '@/services/cart';
import { useCartServerSync } from '@/hooks/useCartServerSync';
import type { CartItem } from '@/types/cart';
import { VAT_RATE_SA } from '@/lib/vat';
import { DELIVERY_CITY_VALUE } from '@/lib/delivery-cities';
import { fetchActiveDeliveryOptions } from '@/services/delivery-options';
import { deliveryOptionKeys } from '@/hooks/use-delivery-options';
import type { DeliveryOption } from '@/types/delivery-option';

/** مرجع ثابت يمنع إعادة تشغيل useEffect كل رندر عندما data غير معرّفة */
const EMPTY_DELIVERY_OPTIONS: DeliveryOption[] = [];

const SHOP_ENTRY_KEY = 'zhi_shop_entry_done';
const DELIVERY_TYPE_KEY = 'zhi_delivery_type';

function readShopEntryDone(): boolean {
  try {
    return localStorage.getItem(SHOP_ENTRY_KEY) === '1';
  } catch {
    /* ignore */
  }
  return false;
}

export type { CartItem };

export type DeliveryType = 'pickup' | 'delivery';

function readStoredDeliveryType(): DeliveryType {
  try {
    const v = localStorage.getItem(DELIVERY_TYPE_KEY);
    if (v === 'pickup') {
      localStorage.setItem(DELIVERY_TYPE_KEY, 'delivery');
    }
    if (v === 'delivery' || v === 'pickup') return 'delivery';
  } catch {
    /* ignore */
  }
  return 'delivery';
}

export interface DeliveryAddress {
  city: string;
  district: string;
  street: string;
  building: string;
  notes: string;
  lat?: number;
  lng?: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  /** بعد خصم الكوبون، قبل الضريبة */
  netAfterCoupon: number;
  vatAmount: number;
  /** شامل الضريبة — المبلغ المستحق للدفع */
  finalPrice: number;
  /** رسوم التوصيل حسب الخيار المختار (قبل الضريبة) */
  deliveryFee: number;
  /** خيارات الشحن من النظام */
  deliveryOptions: DeliveryOption[];
  deliveryOptionsLoading: boolean;
  /** فشل جلب خيارات التوصيل (مثلاً جدول غير منشأ) — يُسمح بالدفع بدون رسوم توصيل */
  deliveryOptionsError: boolean;
  selectedDeliveryOptionId: string | null;
  setSelectedDeliveryOptionId: (id: string | null) => void;
  coupon: Coupon | null;
  couponError: string;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => void;
  deliveryType: DeliveryType;
  setDeliveryType: (t: DeliveryType) => void;
  deliveryAddress: DeliveryAddress;
  setDeliveryAddress: (a: DeliveryAddress) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  isCheckoutOpen: boolean;
  openCheckout: () => void;
  closeCheckout: () => void;
  /** Edit delivery address (e.g. from cart or checkout) */
  isDeliveryAddressModalOpen: boolean;
  openDeliveryAddressModal: () => void;
  closeDeliveryAddressModal: () => void;
  /** True after first-run order type (+ delivery address when applicable) */
  shoppingEntryDone: boolean;
  completeShoppingEntry: (type: DeliveryType) => void;
  productDetailId: number | null;
  openProductDetail: (id: number) => void;
  closeProductDetail: () => void;
}

/** يُصدَّر لـ `hooks/useCart` — يفصل الـ hook عن الـ Provider لـ Fast Refresh. */
export const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, authReady } = useAuth();
  const { lang } = useLanguage();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isDeliveryAddressModalOpen, setIsDeliveryAddressModalOpen] = useState(false);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [shoppingEntryDone, setShoppingEntryDone] = useState(() => readShopEntryDone());
  const [deliveryType, setDeliveryTypeState] = useState<DeliveryType>(() =>
    readShopEntryDone() ? readStoredDeliveryType() : 'delivery',
  );

  const setDeliveryType = useCallback((t: DeliveryType) => {
    setDeliveryTypeState(t);
    try {
      localStorage.setItem(DELIVERY_TYPE_KEY, t);
    } catch {
      /* ignore */
    }
  }, []);

  const completeShoppingEntry = useCallback(
    (type: DeliveryType) => {
      setDeliveryType(type);
      try {
        localStorage.setItem(SHOP_ENTRY_KEY, '1');
      } catch {
        /* ignore */
      }
      setShoppingEntryDone(true);
    },
    [setDeliveryType],
  );
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>({
    city: DELIVERY_CITY_VALUE,
    district: '',
    street: '',
    building: '',
    notes: '',
  });
  const [productDetailId, setProductDetailId] = useState<number | null>(null);
  const [selectedDeliveryOptionId, setSelectedDeliveryOptionId] = useState<string | null>(null);

  const {
    data: deliveryOptionsRaw,
    isLoading: deliveryOptionsLoading,
    isError: deliveryOptionsError,
  } = useQuery({
    queryKey: deliveryOptionKeys.public,
    queryFn: fetchActiveDeliveryOptions,
    staleTime: 60_000,
    retry: 1,
  });

  const deliveryOptions = useMemo(
    () => (deliveryOptionsRaw ?? EMPTY_DELIVERY_OPTIONS),
    [deliveryOptionsRaw],
  );

  useEffect(() => {
    if (deliveryOptionsError) return;
    if (deliveryOptions.length === 0) {
      setSelectedDeliveryOptionId(null);
      return;
    }
    setSelectedDeliveryOptionId((prev) => {
      if (prev && deliveryOptions.some((o) => o.id === prev)) return prev;
      return deliveryOptions[0].id;
    });
  }, [deliveryOptions, deliveryOptionsError]);

  const clearCouponState = useCallback(() => {
    setCoupon(null);
    setCouponError('');
  }, []);

  useCartServerSync({
    authReady,
    user,
    items,
    setItems,
    onLogoutClearExtras: clearCouponState,
  });

  const addToCart = useCallback((product: Product) => {
    setItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setItems(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(item => item.product.id !== productId));
    } else {
      setItems(prev => prev.map(item => item.product.id === productId ? { ...item, quantity } : item));
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
    setCouponError('');
    if (user?.id) {
      void replaceRemoteCart(user.id, []).catch((err) => console.error(err));
    }
  }, [user?.id]);

  const applyCoupon = useCallback(async (code: string) => {
    const result = await validateCouponForCart(code, {
      userId: user?.id ?? null,
      subtotal: items.reduce((sum, item) => {
        const effectivePrice = item.product.discount
          ? item.product.price * (1 - item.product.discount / 100)
          : item.product.price;
        return sum + effectivePrice * item.quantity;
      }, 0),
      lang,
    });
    if (!result.valid) {
      setCouponError(result.error);
      setCoupon(null);
    } else {
      setCoupon(result.coupon);
      setCouponError('');
    }
  }, [user?.id, items, lang]);

  const removeCoupon = useCallback(() => { setCoupon(null); setCouponError(''); }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => {
    const effectivePrice = item.product.discount
      ? item.product.price * (1 - item.product.discount / 100)
      : item.product.price;
    return sum + effectivePrice * item.quantity;
  }, 0);
  const netRaw = coupon ? applyDiscount(totalPrice, coupon) : totalPrice;
  const netAfterCoupon = Math.round(netRaw * 100) / 100;
  const deliveryFee = useMemo(() => {
    if (deliveryOptionsError) return 0;
    if (!selectedDeliveryOptionId) return 0;
    const o = deliveryOptions.find((x) => x.id === selectedDeliveryOptionId);
    return o ? o.feeSar : 0;
  }, [deliveryOptions, selectedDeliveryOptionId, deliveryOptionsError]);
  const taxableBase = netAfterCoupon + deliveryFee;
  const vatAmount = Math.round(taxableBase * VAT_RATE_SA * 100) / 100;
  const finalPrice = Math.round((taxableBase + vatAmount) * 100) / 100;

  useEffect(() => {
    if (!coupon || !authReady) return;
    let cancelled = false;
    void (async () => {
      const res = await validateCouponForCart(coupon.code, {
        userId: user?.id ?? null,
        subtotal: totalPrice,
        lang,
      });
      if (cancelled) return;
      if (!res.valid) {
        setCoupon(null);
        setCouponError(res.error);
      } else {
        setCouponError('');
      }
    })();
    return () => { cancelled = true; };
  }, [coupon?.code, totalPrice, user?.id, authReady, lang]);

  const openDeliveryAddressModal = useCallback(() => {
    setIsCartOpen(false);
    setIsCheckoutOpen(false);
    setIsDeliveryAddressModalOpen(true);
  }, []);
  const closeDeliveryAddressModal = useCallback(() => {
    setIsDeliveryAddressModalOpen(false);
  }, []);

  const openCart = useCallback(() => {
    setIsCartOpen(true);
    setIsCheckoutOpen(false);
    setIsDeliveryAddressModalOpen(false);
  }, []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openCheckout = useCallback(() => {
    setIsDeliveryAddressModalOpen(false);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }, []);
  const closeCheckout = useCallback(() => setIsCheckoutOpen(false), []);

  const openProductDetail = useCallback((id: number) => setProductDetailId(id), []);
  const closeProductDetail = useCallback(() => setProductDetailId(null), []);

  return (
    <CartContext.Provider value={{
      items, addToCart, removeFromCart, updateQuantity, clearCart,
      totalItems, totalPrice, netAfterCoupon, vatAmount, finalPrice,
      deliveryFee, deliveryOptions, deliveryOptionsLoading, deliveryOptionsError,
      selectedDeliveryOptionId, setSelectedDeliveryOptionId,
      coupon, couponError, applyCoupon, removeCoupon,
      deliveryType, setDeliveryType,
      deliveryAddress, setDeliveryAddress,
      isCartOpen, openCart, closeCart,
      isCheckoutOpen, openCheckout, closeCheckout,
      isDeliveryAddressModalOpen, openDeliveryAddressModal, closeDeliveryAddressModal,
      shoppingEntryDone, completeShoppingEntry,
      productDetailId, openProductDetail, closeProductDetail,
    }}>
      {children}
    </CartContext.Provider>
  );
}
