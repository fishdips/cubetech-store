"use client";

// The cart lives in this browser's localStorage, so it survives reloads and needs no account.
// Components read it with useCart(); every change goes through the functions below, which apply
// the rules in domain/cart.ts and then tell every subscriber (and other open tabs) to re-render.
import { useSyncExternalStore } from "react";

import {
  addItem,
  CART_STORAGE_KEY,
  type CartItem,
  type CurrentProduct,
  parseStoredCart,
  reconcileCart,
  removeItem,
  setItemQuantity,
} from "@/lib/domain/cart";

const listeners = new Set<() => void>();
// Snapshot cache: useSyncExternalStore needs the same array back until the cart changes.
let cached: { raw: string | null; items: CartItem[] } = { raw: null, items: [] };

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(CART_STORAGE_KEY);
  } catch {
    return null; // storage blocked (private mode, privacy settings): behave as an empty cart
  }
}

function getSnapshot(): CartItem[] {
  const raw = readRaw();
  if (raw !== cached.raw) cached = { raw, items: parseStoredCart(raw) };
  return cached.items;
}

// On the server and during hydration there is no localStorage: null means "not loaded yet".
function getServerSnapshot(): null {
  return null;
}

function write(items: CartItem[]) {
  const raw = JSON.stringify(items);
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
  } catch {
    // storage full or blocked: keep the cart for this page view at least
  }
  cached = { raw, items };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // another tab changed the cart
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The cart's lines, or null until the browser has loaded them (first render). */
export function useCart(): CartItem[] | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const cartActions = {
  add(add: Parameters<typeof addItem>[1]) {
    const result = addItem(getSnapshot(), add);
    if (result.added > 0) write(result.items);
    return result;
  },
  setQuantity(productId: number, quantity: number, stock: number) {
    write(setItemQuantity(getSnapshot(), productId, quantity, stock));
  },
  remove(productId: number) {
    write(removeItem(getSnapshot(), productId));
  },
  /** Updates the cart to the store's current products; returns what changed. */
  reconcile(products: readonly CurrentProduct[]) {
    const { items, notices } = reconcileCart(getSnapshot(), products);
    if (notices.length > 0) write(items);
    return notices;
  },
  clear() {
    write([]);
  },
};
