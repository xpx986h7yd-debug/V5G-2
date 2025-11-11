const { Resend } = require("resend");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  try {
    let body = req.body || {};
    if (typeof body === "string") {
      try { body = JSON.parse(body); } catch {}
    }

    const required = ["NomPrenom", "Telephone", "Capacite"];
    for (const k of required) {
      if (!body[k]) return res.status(400).json({ ok: false, error: "Champ manquant: " + k });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const to = ["marco@nightvisionclub.com","gaetan@nightvisionclub.com","contact@nightvisionclub.com"];

    const subject = "Nouveau contact — Night Vision";
    const html = `
      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;line-height:1.6">
        <h2>Nouveau message</h2>
        <ul>
          <li><strong>Nom Prénom</strong>: ${body.NomPrenom || "-"}</li>
          <li><strong>Fonction</strong>: ${body.Fonction || "-"}</li>
          <li><strong>Établissement</strong>: ${body.Etablissement || "-"}</li>
          <li><strong>Type</strong>: ${body.Type || "-"}</li>
          <li><strong>Ville</strong>: ${body.Ville || "-"}</li>
          <li><strong>Capacité</strong>: ${body.Capacite || "-"}</li>
          <li><strong>Téléphone</strong>: ${body.Telephone || "-"}</li>
          <li><strong>Email</strong>: ${body.Email || "-"}</li>
        </ul>
        ${body.Message ? `<p><strong>Message</strong><br/>${String(body.Message).replace(/\n/g,"<br/>")}</p>` : ""}
      </div>
    `;

    await resend.emails.send({
      from: process.env.MAIL_FROM || "Site Night Vision <no-reply@nightvisionclub.com>",
      to,
      subject,
      html,
    });

    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: "Envoi impossible" });
  }
};