// Operator details for Impressum and privacy policy.
// Name and address come from Vercel environment variables, so they are not
// stored in the public GitHub repository:
//   VITE_IMPRINT_NAME    e.g. "Max Mustermann"
//   VITE_IMPRINT_STREET  e.g. "Musterstraße 1"
//   VITE_IMPRINT_CITY    e.g. "12345 Musterstadt"
// Vercel only applies changed variables to NEW deployments: redeploy afterwards.
// Missing values are shown in red on the page.

const env = import.meta.env;

export const OPERATOR = {
  name: env.VITE_IMPRINT_NAME || '',
  street: env.VITE_IMPRINT_STREET || '',
  city: env.VITE_IMPRINT_CITY || '',
  country: { de: 'Deutschland', en: 'Germany' },
  email: 'iqlab.app@gmail.com',
};

export const LEGAL_UPDATED = { de: '27. November 2026', en: 'November 27, 2026' };
