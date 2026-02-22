type NotificationType =
  | "DUE_DATE_REMINDER"
  | "OVERDUE"
  | "BOOK_AVAILABLE"
  | "BORROW_CONFIRMATION"
  | "RETURN_CONFIRMATION"
  | "ADMIN_ALERT";

interface TemplateData {
  userName: string;
  bookTitle?: string;
  dueDate?: string;
  borrowDate?: string;
  message?: string;
}

function baseLayout(content: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:Arial,Helvetica,sans-serif;background-color:#f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;max-width:100%;">
          <tr>
            <td style="background-color:#2563eb;padding:24px 32px;">
              <h1 style="color:#ffffff;margin:0;font-size:20px;">BiblioParoisse</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:16px 32px;border-top:1px solid #e5e7eb;">
              <p style="color:#6b7280;font-size:12px;margin:0;text-align:center;">
                BiblioParoisse - Biblioth&egrave;que paroissiale
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function getEmailSubject(
  type: NotificationType,
  data: TemplateData
): string {
  switch (type) {
    case "DUE_DATE_REMINDER":
      return `Rappel : retour de "${data.bookTitle}" pr\u00e9vu le ${data.dueDate}`;
    case "OVERDUE":
      return `Retard : "${data.bookTitle}" aurait d\u00fb \u00eatre rendu`;
    case "BOOK_AVAILABLE":
      return `"${data.bookTitle}" est maintenant disponible`;
    case "BORROW_CONFIRMATION":
      return `Confirmation d'emprunt : "${data.bookTitle}"`;
    case "RETURN_CONFIRMATION":
      return `Confirmation de retour : "${data.bookTitle}"`;
    case "ADMIN_ALERT":
      return "Alerte administrateur - BiblioParoisse";
  }
}

export function getEmailHtml(
  type: NotificationType,
  data: TemplateData
): string {
  let content = "";

  switch (type) {
    case "DUE_DATE_REMINDER":
      content = `
        <h2 style="color:#1f2937;margin:0 0 16px;">Rappel de retour</h2>
        <p style="color:#374151;line-height:1.6;">Bonjour ${data.userName},</p>
        <p style="color:#374151;line-height:1.6;">
          Nous vous rappelons que le livre <strong>${data.bookTitle}</strong>
          doit \u00eatre retourn\u00e9 le <strong>${data.dueDate}</strong>.
        </p>
        <p style="color:#374151;line-height:1.6;">
          Merci de le rapporter \u00e0 la biblioth\u00e8que avant cette date.
        </p>`;
      break;

    case "OVERDUE":
      content = `
        <h2 style="color:#dc2626;margin:0 0 16px;">Livre en retard</h2>
        <p style="color:#374151;line-height:1.6;">Bonjour ${data.userName},</p>
        <p style="color:#374151;line-height:1.6;">
          Le livre <strong>${data.bookTitle}</strong> aurait d\u00fb \u00eatre retourn\u00e9
          le <strong>${data.dueDate}</strong>.
        </p>
        <p style="color:#dc2626;line-height:1.6;font-weight:bold;">
          Merci de le rapporter d\u00e8s que possible.
        </p>`;
      break;

    case "BOOK_AVAILABLE":
      content = `
        <h2 style="color:#16a34a;margin:0 0 16px;">Livre disponible</h2>
        <p style="color:#374151;line-height:1.6;">Bonjour ${data.userName},</p>
        <p style="color:#374151;line-height:1.6;">
          Le livre <strong>${data.bookTitle}</strong> que vous attendiez
          est maintenant disponible \u00e0 la biblioth\u00e8que.
        </p>
        <p style="color:#374151;line-height:1.6;">
          N'h\u00e9sitez pas \u00e0 venir l'emprunter.
        </p>`;
      break;

    case "BORROW_CONFIRMATION":
      content = `
        <h2 style="color:#1f2937;margin:0 0 16px;">Confirmation d'emprunt</h2>
        <p style="color:#374151;line-height:1.6;">Bonjour ${data.userName},</p>
        <p style="color:#374151;line-height:1.6;">
          Votre emprunt du livre <strong>${data.bookTitle}</strong> a bien \u00e9t\u00e9 enregistr\u00e9.
        </p>
        <p style="color:#374151;line-height:1.6;">
          Date de retour pr\u00e9vue : <strong>${data.dueDate}</strong>
        </p>`;
      break;

    case "RETURN_CONFIRMATION":
      content = `
        <h2 style="color:#16a34a;margin:0 0 16px;">Retour confirm\u00e9</h2>
        <p style="color:#374151;line-height:1.6;">Bonjour ${data.userName},</p>
        <p style="color:#374151;line-height:1.6;">
          Le retour du livre <strong>${data.bookTitle}</strong> a bien \u00e9t\u00e9 enregistr\u00e9.
        </p>
        <p style="color:#374151;line-height:1.6;">
          Merci et \u00e0 bient\u00f4t \u00e0 la biblioth\u00e8que !
        </p>`;
      break;

    case "ADMIN_ALERT":
      content = `
        <h2 style="color:#1f2937;margin:0 0 16px;">Alerte administrateur</h2>
        <p style="color:#374151;line-height:1.6;">${data.message || ""}</p>`;
      break;
  }

  return baseLayout(content);
}

export function getEmailText(
  type: NotificationType,
  data: TemplateData
): string {
  switch (type) {
    case "DUE_DATE_REMINDER":
      return `Bonjour ${data.userName}, le livre "${data.bookTitle}" doit \u00eatre retourn\u00e9 le ${data.dueDate}. Merci de le rapporter \u00e0 la biblioth\u00e8que.`;
    case "OVERDUE":
      return `Bonjour ${data.userName}, le livre "${data.bookTitle}" aurait d\u00fb \u00eatre retourn\u00e9 le ${data.dueDate}. Merci de le rapporter d\u00e8s que possible.`;
    case "BOOK_AVAILABLE":
      return `Bonjour ${data.userName}, le livre "${data.bookTitle}" est maintenant disponible \u00e0 la biblioth\u00e8que.`;
    case "BORROW_CONFIRMATION":
      return `Bonjour ${data.userName}, votre emprunt de "${data.bookTitle}" a \u00e9t\u00e9 confirm\u00e9. Retour pr\u00e9vu le ${data.dueDate}.`;
    case "RETURN_CONFIRMATION":
      return `Bonjour ${data.userName}, le retour de "${data.bookTitle}" a \u00e9t\u00e9 confirm\u00e9. Merci !`;
    case "ADMIN_ALERT":
      return data.message || "Alerte administrateur";
  }
}
