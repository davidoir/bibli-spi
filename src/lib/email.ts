import Mailjet from "node-mailjet";

const mailjet =
  process.env.MAILJET_API_KEY && process.env.MAILJET_SECRET_KEY
    ? new Mailjet({
        apiKey: process.env.MAILJET_API_KEY,
        apiSecret: process.env.MAILJET_SECRET_KEY,
      })
    : null;

const FROM_EMAIL = process.env.MAILJET_FROM_EMAIL || "noreply@biblioparoisse.fr";
const FROM_NAME = process.env.MAILJET_FROM_NAME || "BiblioParoisse";

export interface SendEmailParams {
  to: string;
  toName: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

export async function sendEmail(params: SendEmailParams): Promise<boolean> {
  if (!mailjet) {
    console.warn(
      "Mailjet not configured (missing MAILJET_API_KEY or MAILJET_SECRET_KEY). Email not sent."
    );
    return false;
  }

  try {
    await mailjet.post("send", { version: "v3.1" }).request({
      Messages: [
        {
          From: {
            Email: FROM_EMAIL,
            Name: FROM_NAME,
          },
          To: [
            {
              Email: params.to,
              Name: params.toName,
            },
          ],
          Subject: params.subject,
          TextPart: params.textContent || "",
          HTMLPart: params.htmlContent,
        },
      ],
    });
    return true;
  } catch (error) {
    console.error("Failed to send email via Mailjet:", error);
    return false;
  }
}

export function isEmailConfigured(): boolean {
  return mailjet !== null;
}
