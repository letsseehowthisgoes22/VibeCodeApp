import type { ProcessCardResponse } from "../types/card";
import { apiRequest } from "./config";

interface SendEmailRequest {
  cardData: {
    name?: string;
    email?: string;
    company?: string;
    title?: string;
  };
  emailContent: {
    from: {
      name: string;
      email: string;
    };
    to: {
      name: string;
      email: string;
    };
    subject: string;
    body: string;
  };
  templateId: string;
  confirmationStatus: boolean;
}

/**
 * Sends an email after user confirmation
 * This is called from the EmailPreviewScreen after user approves
 */
export async function sendEmail(
  request: SendEmailRequest
): Promise<ProcessCardResponse> {
  try {
    console.log("[EMAIL SERVICE] Sending email...", request);

    // Security check: Ensure confirmation is true
    if (!request.confirmationStatus) {
      return {
        success: false,
        message: "",
        error: "Email must be confirmed before sending",
      };
    }

    // PRODUCTION: Uncomment this to connect to your backend
    /*
    const response = await apiRequest<ProcessCardResponse>(
      "/send-email",
      {
        method: "POST",
        body: JSON.stringify({
          card_data: request.cardData,
          email_content: request.emailContent,
          template_id: request.templateId,
          confirmation_status: request.confirmationStatus,
        }),
      }
    );

    return response;
    */

    // DEMO MODE: Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    return {
      success: true,
      message: `Email sent to ${request.emailContent.to.email}!`,
    };
  } catch (error) {
    console.error("[EMAIL SERVICE] Error sending email:", error);
    return {
      success: false,
      message: "",
      error: error instanceof Error ? error.message : "Failed to send email",
    };
  }
}
