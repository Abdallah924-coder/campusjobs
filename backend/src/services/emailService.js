import axios from 'axios';

const brand = {
  name: 'CampusJobs Congo',
  logo: 'CJ',
  gold: '#d9b45f',
  ink: '#050506',
  carbon: '#101114',
  smoke: '#d8d2c4'
};

export async function sendEmail({ to, subject, html }) {
  if (!process.env.BREVO_API_KEY) return { skipped: true };

  try {
    return await axios.post('https://api.brevo.com/v3/smtp/email', {
      sender: {
        name: process.env.MAIL_FROM_NAME || brand.name,
        email: process.env.MAIL_FROM_EMAIL || 'no-reply@campusjobs.cg'
      },
      to: [{ email: to }],
      subject,
      htmlContent: renderEmail(html)
    }, {
      headers: {
        accept: 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json'
      },
      timeout: 10000
    });
  } catch (error) {
    console.error(`Brevo email delivery failed: ${error.response?.data?.message || error.message}`);
    return { skipped: true, error: error.response?.data?.message || error.message };
  }
}

export async function notifyAdmin({ subject, html }) {
  if (!process.env.ADMIN_EMAIL) return { skipped: true };
  return sendEmail({ to: process.env.ADMIN_EMAIL, subject, html });
}

function renderEmail(content) {
  return `
    <div style="margin:0;background:${brand.ink};padding:32px;font-family:Arial,Helvetica,sans-serif;color:#f5f1e8">
      <div style="max-width:620px;margin:0 auto;background:${brand.carbon};border:1px solid rgba(255,255,255,.12);border-radius:12px;overflow:hidden">
        <div style="padding:24px;border-bottom:1px solid rgba(255,255,255,.1);display:flex;align-items:center;gap:12px">
          <div style="width:42px;height:42px;border-radius:8px;background:${brand.gold};color:${brand.ink};display:inline-flex;align-items:center;justify-content:center;font-weight:800">${brand.logo}</div>
          <div>
            <div style="font-size:18px;font-weight:700;color:#fff">${brand.name}</div>
            <div style="font-size:12px;color:${brand.smoke}">Brazzaville · Pointe-Noire</div>
          </div>
        </div>
        <div style="padding:28px;font-size:15px;line-height:1.7;color:${brand.smoke}">
          ${content}
        </div>
        <div style="padding:18px 28px;border-top:1px solid rgba(255,255,255,.1);font-size:12px;color:rgba(216,210,196,.65)">
          Paiements vérifiés manuellement. Commission plateforme: 15%.
        </div>
      </div>
    </div>
  `;
}

export const emailTemplates = {
  welcome: (name) => ({ subject: 'Bienvenue sur CampusJobs Congo', html: `<h2 style="color:#fff;margin-top:0">Bienvenue ${name}</h2><p>Votre compte CampusJobs Congo est prêt.</p>` }),
  passwordReset: (link) => ({ subject: 'Récupération de mot de passe', html: `<h2 style="color:#fff;margin-top:0">Réinitialisation</h2><p>Utilisez ce lien pour changer votre mot de passe:</p><p><a style="color:${brand.gold}" href="${link}">${link}</a></p>` }),
  newMission: (title) => ({ subject: 'Nouvelle mission disponible', html: `<p>Une mission vient d'être publiée: <strong>${title}</strong>.</p>` }),
  applicationReceived: (title) => ({ subject: 'Candidature reçue', html: `<p>Vous avez reçu une candidature pour <strong>${title}</strong>.</p>` }),
  missionAccepted: (title) => ({ subject: 'Mission acceptée', html: `<p>Votre candidature est acceptée pour <strong>${title}</strong>.</p>` }),
  paymentPending: (reference, amount) => ({ subject: 'Paiement reçu en vérification', html: `<p>Votre paiement <strong>${reference}</strong> de <strong>${amount}</strong> est en vérification.</p>` }),
  adminPaymentPending: (reference, amount) => ({ subject: `Paiement à vérifier ${reference}`, html: `<p>Nouveau paiement à vérifier: <strong>${reference}</strong>.</p><p>Montant: <strong>${amount}</strong>.</p>` }),
  paymentConfirmed: (amount) => ({ subject: 'Paiement confirmé', html: `<p>Paiement confirmé: <strong>${amount}</strong>.</p>` }),
  paymentReleased: (amount) => ({ subject: 'Paiement libéré', html: `<p>Le paiement de <strong>${amount}</strong> a été libéré.</p>` }),
  newMessage: (name) => ({ subject: 'Nouveau message CampusJobs', html: `<p><strong>${name}</strong> vous a envoyé un message.</p>` })
};
