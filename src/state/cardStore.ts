import { create } from "zustand";
import type { BusinessCard, EnrichmentSuggestions } from "../types/card";

interface CardState {
  currentCard: BusinessCard | null;
  enrichmentSuggestions: EnrichmentSuggestions | null;
  isScanning: boolean;
  isProcessing: boolean;

  setCurrentCard: (card: BusinessCard | null) => void;
  setEnrichmentSuggestions: (suggestions: EnrichmentSuggestions | null) => void;
  setIsScanning: (scanning: boolean) => void;
  setIsProcessing: (processing: boolean) => void;
  resetCard: () => void;
}

export const useCardStore = create<CardState>((set) => ({
  currentCard: null,
  enrichmentSuggestions: null,
  isScanning: false,
  isProcessing: false,

  setCurrentCard: (card) => set({ currentCard: card }),
  setEnrichmentSuggestions: (suggestions) => set({ enrichmentSuggestions: suggestions }),
  setIsScanning: (scanning) => set({ isScanning: scanning }),
  setIsProcessing: (processing) => set({ isProcessing: processing }),
  resetCard: () => set({ currentCard: null, enrichmentSuggestions: null, isScanning: false, isProcessing: false }),
}));
