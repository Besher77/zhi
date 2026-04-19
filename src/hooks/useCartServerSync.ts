import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import type { CartItem } from "@/types/cart";
import type { AppUser } from "@/types/user";
import { hydrateCartItems, replaceRemoteCart } from "@/services/cart";

function mergeCarts(remote: CartItem[], local: CartItem[]): CartItem[] {
  const byId = new Map<number, CartItem>();
  for (const it of remote) {
    byId.set(it.product.id, { product: it.product, quantity: it.quantity });
  }
  for (const it of local) {
    const r = byId.get(it.product.id);
    if (r) {
      byId.set(it.product.id, {
        product: r.product,
        quantity: r.quantity + it.quantity,
      });
    } else {
      byId.set(it.product.id, it);
    }
  }
  return [...byId.values()];
}

interface UseCartServerSyncParams {
  authReady: boolean;
  user: AppUser | null;
  items: CartItem[];
  setItems: Dispatch<SetStateAction<CartItem[]>>;
  onLogoutClearExtras: () => void;
}

export function useCartServerSync({
  authReady,
  user,
  items,
  setItems,
  onLogoutClearExtras,
}: UseCartServerSyncParams) {
  const prevUserIdRef = useRef<string | null>(null);
  const hydratedUserIdRef = useRef<string | null>(null);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!authReady) return;
    const uid = user?.id ?? null;

    if (!uid) {
      if (hydratedUserIdRef.current !== null) {
        setItems([]);
        onLogoutClearExtras();
      }
      hydratedUserIdRef.current = null;
      prevUserIdRef.current = null;
      return;
    }

    if (hydratedUserIdRef.current === uid) return;

    let cancelled = false;
    void (async () => {
      try {
        const remote = await hydrateCartItems(uid);
        if (cancelled) return;
        const prev = prevUserIdRef.current;
        if (prev && prev !== uid) {
          setItems(mergeCarts(remote, []));
        } else {
          setItems((local) => mergeCarts(remote, local));
        }
        hydratedUserIdRef.current = uid;
        prevUserIdRef.current = uid;
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          hydratedUserIdRef.current = uid;
          prevUserIdRef.current = uid;
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user?.id, setItems, onLogoutClearExtras]);

  useEffect(() => {
    if (!authReady || !user?.id) return;
    if (hydratedUserIdRef.current !== user.id) return;

    if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
    persistTimerRef.current = setTimeout(() => {
      persistTimerRef.current = null;
      void replaceRemoteCart(user.id, items).catch((err) => console.error(err));
    }, 400);

    return () => {
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
        persistTimerRef.current = null;
      }
    };
  }, [items, user?.id, authReady]);
}
