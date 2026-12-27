import type { Lang } from './types';

export type Skill = {
  name: string;
  /** Where the panel floats: left to right, height, distance from the monitor. */
  at: [number, number, number];
  where: Record<Lang, string>;
};

// Only skills backed by the resume or a project on show.
export const skills: Skill[] = [
  {
    name: 'React Native',
    at: [-0.95, 2.42, 0.5],
    where: {
      en: 'The Kayaaku e-wallet at Finexus, plus PocketLedger and Notes.',
      ms: 'E-dompet Kayaaku di Finexus, serta PocketLedger dan Notes.',
    },
  },
  {
    name: 'TypeScript',
    at: [0.1, 2.6, 0.25],
    where: {
      en: 'Every day on the Kayaaku app, and in PokeDex and PocketLedger.',
      ms: 'Setiap hari untuk aplikasi Kayaaku, juga dalam PokeDex dan PocketLedger.',
    },
  },
  {
    name: 'React',
    at: [0.95, 2.32, 0.6],
    where: {
      en: 'The front end of Mira, PokeDex and Person Management.',
      ms: 'Bahagian hadapan Mira, PokeDex dan Person Management.',
    },
  },
  {
    name: 'Redux Toolkit',
    at: [1.15, 1.86, 0.3],
    where: {
      en: 'Shared state in PokeDex and PocketLedger.',
      ms: 'Pengurusan state dalam PokeDex dan PocketLedger.',
    },
  },
  {
    name: 'GraphQL',
    at: [-1.2, 1.94, 0.3],
    where: {
      en: 'Connected e-wallet features to GraphQL APIs, with proper error handling.',
      ms: 'Menghubungkan ciri e-dompet kepada API GraphQL, dengan pengendalian ralat yang betul.',
    },
  },
  {
    name: 'Feature-Sliced Design',
    at: [-0.05, 2.16, 0.85],
    where: {
      en: 'Co-planned the refactor of the Kayaaku front end, across 30+ shared components.',
      ms: 'Turut merancang penyusunan semula frontend Kayaaku, melibatkan 30+ komponen kongsi.',
    },
  },
  {
    name: 'eKYC',
    at: [-1.02, 1.5, 0.8],
    where: {
      en: 'Built the full sign-up flow, with identity verification and compliance screens.',
      ms: 'Membina aliran pendaftaran penuh, dengan pengesahan identiti dan skrin pematuhan.',
    },
  },
  {
    name: 'Payments',
    at: [1.05, 1.4, 0.8],
    where: {
      en: 'DuitNow QR, overseas transfers, spending limits and production fixes.',
      ms: 'DuitNow QR, pindahan ke luar negara, had perbelanjaan dan pembaikan produksi.',
    },
  },
  {
    name: 'Biometrics and passkeys',
    at: [-0.05, 0.98, 0.8],
    where: {
      en: 'Fixed critical login problems in the live e-wallet app.',
      ms: 'Membaiki masalah log masuk kritikal dalam aplikasi e-dompet.',
    },
  },
  {
    name: 'Supabase',
    at: [-1.12, 1.14, 0.4],
    where: {
      en: 'Sign-in and database for Mira and PocketLedger.',
      ms: 'Log masuk dan pangkalan data untuk Mira dan PocketLedger.',
    },
  },
  {
    name: 'Java and Spring Boot',
    at: [1.12, 1.05, 0.45],
    where: {
      en: 'The API behind Person Management, with MongoDB.',
      ms: 'API di sebalik Person Management, dengan MongoDB.',
    },
  },
];
