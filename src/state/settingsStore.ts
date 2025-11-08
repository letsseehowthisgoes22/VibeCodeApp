import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppSettings, EmailTemplate, EmailSettings } from "../types/settings";
import { DEFAULT_TEMPLATES } from "../types/settings";

interface SettingsState {
  settings: AppSettings;

  setEmailSettings: (email: EmailSettings) => void;
  setOpenAIKey: (key: string) => void;
  addTemplate: (template: EmailTemplate) => void;
  updateTemplate: (id: string, template: Partial<EmailTemplate>) => void;
  deleteTemplate: (id: string) => void;
  resetSettings: () => void;
}

const defaultSettings: AppSettings = {
  email: {
    senderEmail: "",
    senderName: "",
  },
  templates: DEFAULT_TEMPLATES,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,

      setEmailSettings: (email) =>
        set((state) => ({
          settings: { ...state.settings, email },
        })),

      setOpenAIKey: (key) =>
        set((state) => ({
          settings: { ...state.settings, openaiApiKey: key },
        })),

      addTemplate: (template) =>
        set((state) => ({
          settings: {
            ...state.settings,
            templates: [...state.settings.templates, template],
          },
        })),

      updateTemplate: (id, updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            templates: state.settings.templates.map((t) =>
              t.id === id ? { ...t, ...updates } : t
            ),
          },
        })),

      deleteTemplate: (id) =>
        set((state) => ({
          settings: {
            ...state.settings,
            templates: state.settings.templates.filter((t) => t.id !== id),
          },
        })),

      resetSettings: () => set({ settings: defaultSettings }),
    }),
    {
      name: "app-settings",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
