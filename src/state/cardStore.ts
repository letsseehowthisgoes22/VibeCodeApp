import { create } from "zustand";
import type { BusinessCard } from "../types/card";

interface CardState {
  currentCard: BusinessCard | null;
  isScanning: boolean;
  isProcessing: boolean;

  setCurrentCard: (card: BusinessCard | null) => void;
  setIsScanning: (scanning: boolean) => void;
  setIsProcessing: (processing: boolean) => void;
  resetCard: () => void;
}

export const useCardStore = create<CardState>((set) => ({
  currentCard: null,
  isScanning: false,
  isProcessing: false,

  setCurrentCard: (card) => set({ currentCard: card }),
  setIsScanning: (scanning) => set({ isScanning: scanning }),
  setIsProcessing: (processing) => set({ isProcessing: processing }),
  resetCard: () => set({ currentCard: null, isScanning: false, isProcessing: false }),
}));
