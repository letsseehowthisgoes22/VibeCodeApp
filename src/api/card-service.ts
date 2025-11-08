import type {
  BusinessCard,
  ScanCardResponse,
  ProcessCardResponse,
  ProcessCardRequest,
  EnrichmentSuggestions,
} from "../types/card";
import { getOpenAIClient } from "./openai";
import * as FileSystem from "expo-file-system";

/**
 * List of common free email providers
 */
const FREE_EMAIL_PROVIDERS = [
  "gmail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
  "aol.com",
  "mail.com",
  "protonmail.com",
  "zoho.com",
  "yandex.com",
];

/**
 * Imputes company name from email domain if company is missing
 * @param company - Current company name (may be empty or generic)
 * @param email - Email address
 * @returns Imputed company name or original company
 */
function imputeCompanyName(company: string | undefined, email: string | undefined): string | undefined {
  // If company exists and is not empty, return it
  if (company && company.trim().length > 0) {
    return company;
  }

  // If no email, return undefined
  if (!email || !email.includes("@")) {
    return undefined;
  }

  // Extract domain from email
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) {
    return undefined;
  }

  // Check if it's a free email provider
  if (FREE_EMAIL_PROVIDERS.includes(domain)) {
    return undefined;
  }

  // Extract company name from domain
  // Remove TLD (.com, .net, .co.uk, etc.)
  let companyName = domain.split(".")[0];

  // Remove hyphens and dots, capitalize words
  companyName = companyName
    .replace(/[-_.]/g, " ")
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return companyName;
}

/**
 * Enriches business card data using AI lookup
 * @param name - Person's name
 * @param title - Job title
 * @param company - Company name
 * @returns Enrichment suggestions
 */
async function enrichCardData(
  name?: string,
  title?: string,
  company?: string
): Promise<EnrichmentSuggestions> {
  try {
    console.log("[ENRICHMENT] Starting enrichment with:", { name, title, company });

    // If we don't have enough data, return empty suggestions
    if (!name && !company) {
      console.log("[ENRICHMENT] Insufficient data, skipping enrichment");
      return {};
    }

    const openai = getOpenAIClient();

    const prompt = `You are a business contact enrichment system. Based on the following information, suggest additional data about this business contact. Return ONLY a JSON object with these fields:
{
  "company": "official company name (if you can determine it)",
  "website": "company website URL",
  "industry": "industry sector",
  "linkedinUrl": "LinkedIn profile or company URL"
}

Contact Information:
- Name: ${name || "Unknown"}
- Title: ${title || "Unknown"}
- Company: ${company || "Unknown"}

Rules:
- Only include fields where you have high confidence
- Return null for fields you cannot determine
- For website, include full URL with https://
- For LinkedIn, prefer company page over personal profile if company is known
- Return ONLY the JSON object, no additional text
- If you cannot determine any information with confidence, return {}`;

    console.log("[ENRICHMENT] Calling OpenAI API...");

    const response = await openai.chat.completions.create({
      model: "gpt-4o-2024-11-20",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 300,
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    console.log("[ENRICHMENT] OpenAI response:", content);

    if (!content) {
      console.log("[ENRICHMENT] No content in response");
      return {};
    }

    // Parse the JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.log("[ENRICHMENT] No JSON found in response");
      return {};
    }

    const enrichmentData = JSON.parse(jsonMatch[0]);
    console.log("[ENRICHMENT] Parsed enrichment data:", enrichmentData);

    // Filter out null values and return
    const cleanedData: EnrichmentSuggestions = {};
    for (const [key, value] of Object.entries(enrichmentData)) {
      if (value && value !== "null" && typeof value === "string") {
        cleanedData[key as keyof EnrichmentSuggestions] = value;
      }
    }

    console.log("[ENRICHMENT] Cleaned enrichment data:", cleanedData);
    return cleanedData;
  } catch (error) {
    console.error("[ENRICHMENT] Error enriching card data:", error);
    return {};
  }
}

/**
 * Scans a business card image and returns parsed data using OpenAI Vision
 * @param imageUri - Local URI of the captured image
 * @returns Parsed business card data
 */
export async function scanCard(imageUri: string): Promise<ScanCardResponse> {
  try {
    const openai = getOpenAIClient();

    // Read the image file as base64
    const base64Image = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Call OpenAI Vision API to extract business card information
    const response = await openai.chat.completions.create({
      model: "gpt-4o-2024-11-20",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are a business card OCR system. Extract ALL information from this business card image and return it as a JSON object with these exact fields:
{
  "name": "full name of the person",
  "title": "job title",
  "company": "company name",
  "email": "email address",
  "phone": "phone number",
  "website": "website URL",
  "address": "full address"
}

Rules:
- Only include fields that are clearly visible on the card
- Return null for fields that are not present
- Format phone numbers with country code if visible
- Return ONLY the JSON object, no additional text
- If no business card is detected, return an empty object {}`,
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 500,
      temperature: 0.1,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return {
        success: false,
        parsedData: {},
        error: "No response from OCR service",
      };
    }

    // Parse the JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        success: false,
        parsedData: {},
        error: "Could not parse business card data",
      };
    }

    const parsedData = JSON.parse(jsonMatch[0]);

    // Filter out null values
    const cleanedData: Partial<BusinessCard> = {};
    for (const [key, value] of Object.entries(parsedData)) {
      if (value && value !== "null") {
        cleanedData[key as keyof BusinessCard] = value as string;
      }
    }

    // Check if we got any data
    if (Object.keys(cleanedData).length === 0) {
      return {
        success: false,
        parsedData: {},
        error: "No business card information detected in image",
      };
    }

    // Apply company name imputation
    const imputedCompany = imputeCompanyName(cleanedData.company, cleanedData.email);
    console.log("[CARD SERVICE] Original company:", cleanedData.company);
    console.log("[CARD SERVICE] Email:", cleanedData.email);
    console.log("[CARD SERVICE] Imputed company:", imputedCompany);

    if (imputedCompany) {
      cleanedData.company = imputedCompany;
    }

    // Get AI enrichment suggestions
    console.log("[CARD SERVICE] Calling enrichment with:", {
      name: cleanedData.name,
      title: cleanedData.title,
      company: cleanedData.company
    });

    const enrichmentSuggestions = await enrichCardData(
      cleanedData.name,
      cleanedData.title,
      cleanedData.company
    );

    console.log("[CARD SERVICE] Enrichment suggestions received:", enrichmentSuggestions);

    return {
      success: true,
      parsedData: cleanedData,
      enrichmentSuggestions,
    };
  } catch (error) {
    console.error("Error scanning card:", error);
    return {
      success: false,
      parsedData: {},
      error: error instanceof Error ? error.message : "Failed to scan card",
    };
  }
}

/**
 * Processes a business card with the selected action
 * @param request - Card data and action type
 * @returns Processing result
 */
export async function processCard(
  request: ProcessCardRequest
): Promise<ProcessCardResponse> {
  try {
    // For demo purposes, simulate the API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Mock success response
    let message = "";
    switch (request.actionType) {
      case "SAVE_ONLY":
        message = "Card saved successfully!";
        break;
      case "SEND_EMAIL_1":
        message = "Card saved and Email Template 1 sent!";
        break;
      case "SEND_EMAIL_2":
        message = "Card saved and Email Template 2 sent!";
        break;
    }

    return {
      success: true,
      message,
    };

    /*
    // PRODUCTION CODE - Uncomment when connecting to your backend:

    const response = await fetch(`${API_BASE_URL}/process-card`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        card_data: request.cardData,
        action_type: request.actionType,
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      message: data.message,
    };
    */
  } catch (error) {
    console.error("Error processing card:", error);
    return {
      success: false,
      message: "",
      error: error instanceof Error ? error.message : "Failed to process card",
    };
  }
}
