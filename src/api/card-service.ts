import type {
  BusinessCard,
  ScanCardResponse,
  ProcessCardResponse,
  ProcessCardRequest,
} from "../types/card";

// Replace with your actual backend API URL
// const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "https://your-backend-api.com/api";
// const API_KEY = process.env.EXPO_PUBLIC_API_KEY || "your-api-key-here";

/**
 * Scans a business card image and returns parsed data
 * @param imageUri - Local URI of the captured image
 * @returns Parsed business card data
 */
export async function scanCard(imageUri: string): Promise<ScanCardResponse> {
  try {
    // For demo purposes, we'll simulate the API call with mock data
    // In production, replace this with actual API call

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock parsed data - in production, this comes from your backend
    const mockParsedData: Partial<BusinessCard> = {
      name: "John Smith",
      title: "Senior Product Manager",
      company: "TechCorp Industries",
      email: "john.smith@techcorp.com",
      phone: "+1 (555) 123-4567",
      website: "www.techcorp.com",
      address: "123 Business Ave, San Francisco, CA 94102",
    };

    return {
      success: true,
      parsedData: mockParsedData,
    };

    /*
    // PRODUCTION CODE - Uncomment and modify this when connecting to your backend:

    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'business-card.jpg',
    } as any);

    const response = await fetch(`${API_BASE_URL}/scan-card`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      parsedData: data.parsed_data,
    };
    */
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
