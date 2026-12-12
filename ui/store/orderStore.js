"use client";

import { create } from "zustand";
import axiosInstance from "../utils/axiosInstance";
import { isValidOrderNumber, normalizeOrderRef } from "../lib/order";

const parseError = (err, fallback = "Order placement failed.") => {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  if (data.error) return data.error;
  if (data.errors) return data.errors;
  return fallback;
};

export const useOrderStore = create((set) => ({
  isPlacing: false,
  placedOrder: null,
  error: null,
  isTracking: false,
  trackedOrder: null,
  trackError: null,

  placeOrder: async (payload) => {
    set({ isPlacing: true, error: null, placedOrder: null });
    try {
      const res = await axiosInstance.post("/store/public/orders/", payload);
      const data = res.data;
      if (data.success && data.order) {
        set({ placedOrder: data.order, isPlacing: false, error: null });
        return { success: true, order: data.order };
      }
      const err = data.errors || data.message || "Order placement failed.";
      set({ error: err, isPlacing: false });
      return { success: false, error: err };
    } catch (err) {
      const parsed = parseError(err, "Failed to place order. Please try again.");
      set({ error: parsed, isPlacing: false });
      return { success: false, error: parsed };
    }
  },

  fetchOrderById: async (orderId) => {
    const cleanId = normalizeOrderRef(orderId);
    if (!isValidOrderNumber(cleanId)) {
      const msg = "Please enter the full order number from your confirmation (e.g. LF-20261212-A7K9X2Q4) — not just a numeric id.";
      set({ trackError: msg, trackedOrder: null, isTracking: false });
      return { success: false, error: msg };
    }

    set({ isTracking: true, trackError: null });
    try {
      const res = await axiosInstance.get(`/store/public/orders/${encodeURIComponent(cleanId)}/`);
      const data = res.data;
      if (data.success && data.order) {
        set({ trackedOrder: data.order, isTracking: false, trackError: null });
        return { success: true, order: data.order };
      }
      const err = data.message || "Order not found.";
      set({ trackError: err, trackedOrder: null, isTracking: false });
      return { success: false, error: err };
    } catch (err) {
      const parsed = parseError(err, "Order not found. Please check your order number.");
      set({ trackError: parsed, trackedOrder: null, isTracking: false });
      return { success: false, error: parsed };
    }
  },

  clearTrackedOrder: () => set({ isTracking: false, trackedOrder: null, trackError: null }),

  reset: () => set({ isPlacing: false, placedOrder: null, error: null }),
}));
