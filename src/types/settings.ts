export interface EmailSettings {
  senderEmail: string;
  senderName: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUsername?: string;
  smtpPassword?: string;
  useOAuth?: boolean;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  isDefault: boolean;
}

export interface AppSettings {
  email: EmailSettings;
  openaiApiKey?: string;
  templates: EmailTemplate[];
}

export const DEFAULT_TEMPLATES: EmailTemplate[] = [
  {
    id: "template_1",
    name: "Professional Introduction",
    subject: "Great meeting you, {name}!",
    body: `Hi {name},

It was wonderful meeting you at {event}. I wanted to follow up and connect.

{personalization_snippet}

Looking forward to staying in touch!

Best regards,
{sender_name}`,
    isDefault: true,
  },
  {
    id: "template_2",
    name: "Business Follow-up",
    subject: "Following up - {company}",
    body: `Dear {name},

Thank you for sharing your business card. I'm reaching out to explore potential collaboration opportunities between our companies.

{personalization_snippet}

Would you be available for a brief call next week?

Best regards,
{sender_name}`,
    isDefault: true,
  },
];
