export interface BusinessCard {
  id: string;
  imageUri: string;
  name?: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  notes?: string;
}

export interface EnrichmentSuggestions {
  company?: string;
  website?: string;
  industry?: string;
  linkedinUrl?: string;
}

export type ActionType = "SAVE_ONLY" | "SEND_EMAIL_1" | "SEND_EMAIL_2";

export interface ProcessCardRequest {
  cardData: BusinessCard;
  actionType: ActionType;
}

export interface ScanCardResponse {
  success: boolean;
  parsedData: Partial<BusinessCard>;
  enrichmentSuggestions?: EnrichmentSuggestions;
  error?: string;
}

export interface ProcessCardResponse {
  success: boolean;
  message: string;
  error?: string;
}
