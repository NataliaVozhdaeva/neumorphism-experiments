const SEND_URL = 'https://api.emailjs.com/api/v1.0/email/send';
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const TEST_RECIPIENT = import.meta.env.VITE_EMAIL_TEST_RECIPIENT;
const SEND_INTERVAL_MS = 1100;
const EMAIL_ENABLED = false;

const isConfigured = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

let queue = Promise.resolve();

async function deliver({ to, subject, message }) {
  const recipient = TEST_RECIPIENT || to;

  if (!EMAIL_ENABLED || !isConfigured || !recipient || recipient.endsWith('@example.com')) {
    console.info(`[email not sent]\nTo: ${to}\nSubject: ${subject}\n\n${message}`);
    return;
  }

  const response = await fetch(SEND_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: SERVICE_ID,
      template_id: TEMPLATE_ID,
      user_id: PUBLIC_KEY,
      template_params: {
        to_email: recipient,
        subject: TEST_RECIPIENT ? `[test for ${to}] ${subject}` : subject,
        message,
      },
    }),
  });

  if (!response.ok) throw new Error(`EmailJS ${response.status}: ${await response.text()}`);

  await new Promise((resolve) => setTimeout(resolve, SEND_INTERVAL_MS));
}

function send(email) {
  queue = queue.then(() => deliver(email)).catch((err) => console.error('Failed to send email', err));
  return queue;
}

export const emailApi = { send };
