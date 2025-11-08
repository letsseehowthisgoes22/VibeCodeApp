import type {
  BusinessCard,
  ScanCardResponse,
  ProcessCardResponse,
  ProcessCardRequest,
} from "../types/card";
import { getOpenAIClient } from "./openai";
import * as FileSystem from "expo-file-system";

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

    return {
      success: true,
      parsedData: cleanedData,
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
