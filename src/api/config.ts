// Backend API Configuration
// Update these values to point to your backend server

export const API_CONFIG = {
  // Change this to your backend URL in production
  BASE_URL: process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/api",

  // API endpoints
  ENDPOINTS: {
    PROCESS_CARD: "/process-card",
    SEND_EMAIL: "/send-email",
  },

  // Timeout in milliseconds
  TIMEOUT: 30000,
};

// Helper function to make API requests
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timeout");
    }
    throw error;
  }
}
