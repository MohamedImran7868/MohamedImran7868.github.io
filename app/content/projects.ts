import type { Lang, RichText } from './types';

export const projectSlugs = ['pocketledger', 'mira', 'pokedex', 'person-management', 'notes'] as const;
export type ProjectSlug = (typeof projectSlugs)[number];

type ProjectText = {
  kind: string;
  /** One line for lists. */
  short: string;
  summary: RichText;
  features: { title: string; text: RichText }[];
  pictureAlt: string;
};

export type Project = {
  slug: ProjectSlug;
  name: string;
  /** The case on the shelf and the project's screen on the TV. */
  color: string;
  /** A darker version of the colour, safe behind white text. */
  deepColor: string;
  /** Phone apps have an upright picture. */
  upright?: boolean;
  /** Still being built: no links anywhere. */
  unreleased?: boolean;
  code?: string;
  backEndCode?: string;
  /** What you see, the logic, the data. */
  layers: [string, string, string];
  text: Record<Lang, ProjectText>;
};

export const projects: Project[] = [
  {
    slug: 'pocketledger',
    name: 'PocketLedger',
    color: '#3E7C5B',
    deepColor: '#2C5B43',
    unreleased: true,
    layers: ['React Native, Expo', 'Redux-Saga, TypeScript', 'Supabase, PostgreSQL'],
    text: {
      en: {
        kind: 'In progress, not released yet',
        short: 'Expense tracker for Android. In progress.',
        summary: 'An expense tracker for Android, built with **React Native**, **Redux-Saga** and **Supabase**.',
        pictureAlt: 'Drawing of an expense app with a balance and a small bar chart',
        features: [
          { title: 'Log a purchase', text: 'Amount, category and how it was paid, in one short form.' },
          { title: 'Money owed back', text: 'Expenses someone else will repay are kept apart from real spending.' },
          { title: 'Budgets', text: 'A monthly limit for each category.' },
          { title: 'Repeating bills', text: 'Rent and salary go in by themselves each month.' },
        ],
      },
      ms: {
        kind: 'Sedang dibangunkan, belum dilancarkan',
        short: 'Perekod perbelanjaan untuk Android. Sedang dibangunkan.',
        summary: 'Aplikasi Android untuk merekod perbelanjaan, dibina dengan **React Native**, **Redux-Saga** dan **Supabase**.',
        pictureAlt: 'Lukisan aplikasi perbelanjaan dengan baki dan carta bar kecil',
        features: [
          { title: 'Rekod pembelian', text: 'Jumlah, kategori dan cara bayaran, dalam satu borang ringkas.' },
          { title: 'Duit yang akan dipulangkan', text: 'Perbelanjaan yang akan dibayar balik diasingkan daripada perbelanjaan sebenar.' },
          { title: 'Bajet', text: 'Had bulanan untuk setiap kategori.' },
          { title: 'Bil berulang', text: 'Sewa dan gaji masuk sendiri setiap bulan.' },
        ],
      },
    },
  },
  {
    slug: 'mira',
    name: 'Mira',
    color: '#4C63B6',
    deepColor: '#4C63B6',
    code: 'https://github.com/MohamedImran7868/Mira',
    layers: ['React', 'Flask, Python, RoBERTa', 'Supabase, PostgreSQL'],
    text: {
      en: {
        kind: 'Final-year project',
        short: 'Chatbot for students. Final-year project.',
        summary: 'A web chatbot where students can talk about how they feel. Built with **React**, **Flask** and **Supabase**.',
        pictureAlt: 'Mira welcome screen',
        features: [
          { title: 'Reads the mood', text: 'A **RoBERTa** model finds the emotion in each message.' },
          { title: 'Answers as it writes', text: 'Replies from a **LLaMA** model appear word by word.' },
          { title: 'Accounts', text: 'Sign up, profile and password reset through **Supabase**.' },
          { title: 'Admin side', text: 'A dashboard to manage users, feedback and resources.' },
        ],
      },
      ms: {
        kind: 'Projek tahun akhir',
        short: 'Chatbot untuk pelajar. Projek tahun akhir.',
        summary: 'Chatbot web untuk pelajar meluahkan perasaan. Dibina dengan **React**, **Flask** dan **Supabase**.',
        pictureAlt: 'Skrin selamat datang Mira',
        features: [
          { title: 'Membaca emosi', text: 'Model **RoBERTa** mengesan emosi dalam setiap mesej.' },
          { title: 'Menjawab sambil menulis', text: 'Balasan daripada model **LLaMA** muncul satu demi satu perkataan.' },
          { title: 'Akaun', text: 'Pendaftaran, profil dan tetapan semula kata laluan melalui **Supabase**.' },
          { title: 'Bahagian admin', text: 'Papan pemuka untuk mengurus pengguna, maklum balas dan sumber.' },
        ],
      },
    },
  },
  {
    slug: 'pokedex',
    name: 'PokeDex',
    color: '#D9603F',
    deepColor: '#A8432A',
    code: 'https://github.com/MohamedImran7868/PokeDex',
    layers: ['React, Emotion', 'Redux Toolkit, TypeScript', 'PokéAPI'],
    text: {
      en: {
        kind: 'Web app',
        short: 'Search and collect Pokémon.',
        summary: 'Search, filter and collect Pokémon. Built with **React**, **TypeScript** and **Redux Toolkit**.',
        pictureAlt: 'PokeDex list of Pokémon cards',
        features: [
          { title: 'Search and filter', text: 'Find Pokémon by name, number, type or generation.' },
          { title: 'Detail pages', text: 'Stats, abilities and the evolution chain.' },
          { title: 'Collections', text: 'Group Pokémon and drag them into order.' },
          { title: 'Four languages', text: 'English, Malay, Tamil and Chinese.' },
        ],
      },
      ms: {
        kind: 'Aplikasi web',
        short: 'Cari dan kumpul Pokémon.',
        summary: 'Cari, tapis dan kumpul Pokémon. Dibina dengan **React**, **TypeScript** dan **Redux Toolkit**.',
        pictureAlt: 'Senarai kad Pokémon dalam PokeDex',
        features: [
          { title: 'Cari dan tapis', text: 'Cari Pokémon mengikut nama, nombor, jenis atau generasi.' },
          { title: 'Halaman butiran', text: 'Statistik, kebolehan dan rantaian evolusi.' },
          { title: 'Koleksi', text: 'Kumpulkan Pokémon dan seret untuk menyusunnya.' },
          { title: 'Empat bahasa', text: 'Inggeris, Melayu, Tamil dan Cina.' },
        ],
      },
    },
  },
  {
    slug: 'person-management',
    name: 'Person Management',
    color: '#C98A1E',
    deepColor: '#855A0C',
    code: 'https://github.com/MohamedImran7868/person-management',
    backEndCode: 'https://github.com/MohamedImran7868/person-management-backend',
    layers: ['React', 'Java, Spring Boot, REST API', 'MongoDB'],
    text: {
      en: {
        kind: 'Full-stack app',
        short: 'Full-stack app with a Java API.',
        summary: 'Add, search, edit and delete people. **React** in front, **Spring Boot** and **MongoDB** behind.',
        pictureAlt: 'Person Management list of people',
        features: [
          { title: 'People records', text: 'Add, search, edit and delete people from one screen.' },
          { title: 'Its own API', text: 'A **REST API** in **Java** and **Spring Boot**, kept apart from the front end.' },
        ],
      },
      ms: {
        kind: 'Aplikasi full-stack',
        short: 'Aplikasi full-stack dengan API Java.',
        summary: 'Tambah, cari, sunting dan padam rekod orang. **React** di hadapan, **Spring Boot** dan **MongoDB** di belakang.',
        pictureAlt: 'Senarai orang dalam Person Management',
        features: [
          { title: 'Rekod orang', text: 'Tambah, cari, sunting dan padam rekod dari satu skrin.' },
          { title: 'API sendiri', text: '**REST API** dengan **Java** dan **Spring Boot**, berasingan daripada frontend.' },
        ],
      },
    },
  },
  {
    slug: 'notes',
    name: 'Notes',
    color: '#8A5AA8',
    deepColor: '#7B4C99',
    upright: true,
    code: 'https://github.com/MohamedImran7868/Notes',
    layers: ['React Native', 'Expo', 'Appwrite'],
    text: {
      en: {
        kind: 'Mobile app',
        short: 'Mobile notes app with accounts.',
        summary: 'A note-taking app with accounts, built with **React Native**, **Expo** and **Appwrite**.',
        pictureAlt: 'Notes welcome screen on a phone',
        features: [
          { title: 'Write and edit', text: 'Add notes and change them any time.' },
          { title: 'Accounts', text: 'Sign up and log in to reach your own notes.' },
          { title: 'Saved online', text: 'Notes are kept in a database hosted by **Appwrite**.' },
          { title: 'Plain screens', text: 'A simple layout that keeps the words in front.' },
        ],
      },
      ms: {
        kind: 'Aplikasi mudah alih',
        short: 'Aplikasi nota mudah alih dengan akaun.',
        summary: 'Aplikasi nota dengan akaun pengguna, dibina dengan **React Native**, **Expo** dan **Appwrite**.',
        pictureAlt: 'Skrin selamat datang Notes pada telefon',
        features: [
          { title: 'Tulis dan sunting', text: 'Tambah nota dan ubah pada bila-bila masa.' },
          { title: 'Akaun', text: 'Daftar dan log masuk untuk melihat nota sendiri.' },
          { title: 'Disimpan dalam talian', text: 'Nota disimpan dalam pangkalan data yang dihoskan oleh **Appwrite**.' },
          { title: 'Skrin ringkas', text: 'Susun atur mudah yang mengutamakan tulisan.' },
        ],
      },
    },
  },
];

export const findProject = (slug: string | undefined) => projects.findIndex((project) => project.slug === slug);
