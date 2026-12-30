import type { Lang, RichText } from './types';

export const projectSlugs = ['pocketledger', 'mira', 'pokedex', 'person-management', 'talabia-chess'] as const;
export type ProjectSlug = (typeof projectSlugs)[number];

type ProjectText = {
  kind: string;
  /** One line for lists. */
  short: string;
  summary: RichText;
  /** How the work was shared, when others took part. */
  team?: string;
  story: { purpose: RichText; decision: RichText; limits: RichText };
  highlights: { title: string; text: RichText }[];
};

export type Project = {
  slug: ProjectSlug;
  name: string;
  /** Phone apps are shown on a phone, everything else on a desktop display. */
  isMobile?: boolean;
  live?: string;
  code?: string;
  apiCode?: string;
  /** What you see, the logic, the data. */
  layers: [screens: string, logic: string, data: string];
  text: Record<Lang, ProjectText>;
};

// Every claim here comes from the project's own code.
export const projects: Project[] = [
  {
    slug: 'pocketledger',
    name: 'PocketLedger',
    isMobile: true,
    layers: ['React Native, Expo', 'Redux-Saga, TypeScript', 'Supabase, PostgreSQL'],
    text: {
      en: {
        kind: 'Mobile product, in development',
        short: 'Personal finance app for Android. In development.',
        summary:
          'A personal finance app that shows what you really spend, even when you pay for other people. Built with **React Native**, **Redux-Saga** and **PostgreSQL**.',
        story: {
          purpose:
            'Most expense trackers count money you lend as money you spent. I modelled it separately, so budgets, reports and savings stay accurate until a claim is repaid or written off.',
          decision:
            'Writing off a claim closes one record and creates another. I moved that rule out of the app and into a single **database transaction**, so a lost connection can never leave the two out of step.',
          limits: 'Saving needs a connection. Offline entry with safe syncing is the next problem to solve.',
        },
        highlights: [
          { title: 'Accurate by design', text: 'Edit windows, claims and ownership are enforced by the database, not only the screen.' },
          { title: 'Consistent history', text: 'Changing a salary or bill never alters the months already closed.' },
          { title: 'Release process', text: 'Automated checks and versioned releases on every merge.' },
        ],
      },
      ms: {
        kind: 'Produk mudah alih, dalam pembangunan',
        short: 'Aplikasi kewangan peribadi untuk Android. Dalam pembangunan.',
        summary:
          'Aplikasi kewangan peribadi yang menunjukkan perbelanjaan sebenar anda, walaupun anda membayar untuk orang lain. Dibina dengan **React Native**, **Redux-Saga** dan **PostgreSQL**.',
        story: {
          purpose:
            'Kebanyakan aplikasi perbelanjaan mengira wang yang dipinjamkan sebagai wang yang dibelanjakan. Saya asingkan kedua-duanya, supaya bajet, laporan dan simpanan kekal tepat sehingga tuntutan dibayar atau dihapus kira.',
          decision:
            'Menghapus kira satu tuntutan menutup satu rekod dan mencipta rekod lain. Saya pindahkan peraturan itu daripada aplikasi ke dalam satu **transaksi pangkalan data**, supaya sambungan yang terputus tidak akan menjadikan kedua-duanya tidak selari.',
          limits:
            'Menyimpan rekod memerlukan sambungan internet. Kemasukan luar talian dengan penyegerakan yang selamat ialah masalah seterusnya untuk diselesaikan.',
        },
        highlights: [
          {
            title: 'Tepat dari reka bentuk',
            text: 'Tempoh suntingan, tuntutan dan pemilikan dikuatkuasakan oleh pangkalan data, bukan skrin semata-mata.',
          },
          { title: 'Sejarah yang konsisten', text: 'Mengubah gaji atau bil tidak menjejaskan bulan yang sudah ditutup.' },
          { title: 'Proses keluaran', text: 'Semakan automatik dan keluaran berversi pada setiap merge.' },
        ],
      },
    },
  },
  {
    slug: 'mira',
    name: 'Mira',
    live: 'https://mira-eta-seven.vercel.app/',
    code: 'https://github.com/MohamedImran7868/Mira',
    layers: ['React, TypeScript', 'Edge Functions, Workers AI', 'Supabase, PostgreSQL'],
    text: {
      en: {
        kind: 'Web platform, live',
        short: 'Bilingual support chatbot with an admin console.',
        summary:
          'A bilingual support chatbot with private journals, mood tracking and an admin console. Built with **React**, **TypeScript** and **Supabase**.',
        team: 'Began as a two-person final-year project. A teammate built the first AI models. I built the site and the server, and rebuilt both in 2026.',
        story: {
          purpose:
            'People share sensitive things with a tool like this, so privacy shaped the architecture. Administrators see totals without names, and cannot open chats, moods or journals.',
          decision:
            'An AI model should not decide what happens in an emergency. The server checks each message first, and signs of danger return emergency contacts immediately, without waiting for the model.',
          limits: 'No word list catches everything, so the model is also asked to flag risk as a second check.',
        },
        highlights: [
          {
            title: 'Tested end to end',
            text: 'Unit, server and browser tests run on every **pull request**, including accessibility checks.',
          },
          { title: 'Layered access', text: 'Guest, user, admin and super admin roles, with two-step login for administrators.' },
          { title: 'Clear structure', text: '**Feature-Sliced Design**, with one typed contract shared by the site and the server.' },
        ],
      },
      ms: {
        kind: 'Platform web, sedang beroperasi',
        short: 'Chatbot sokongan dwibahasa dengan konsol pentadbir.',
        summary:
          'Chatbot sokongan dwibahasa dengan jurnal peribadi, penjejakan emosi dan konsol pentadbir. Dibina dengan **React**, **TypeScript** dan **Supabase**.',
        team: 'Bermula sebagai projek tahun akhir dua orang. Rakan sepasukan membina model AI yang pertama. Saya membina laman dan pelayan, dan membina semula kedua-duanya pada 2026.',
        story: {
          purpose:
            'Pengguna berkongsi perkara sensitif dengan alat seperti ini, jadi privasi menentukan seni binanya. Pentadbir hanya melihat jumlah tanpa nama, dan tidak boleh membuka perbualan, emosi atau jurnal.',
          decision:
            'Model AI tidak sepatutnya menentukan tindakan semasa kecemasan. Pelayan menyemak setiap mesej dahulu, dan tanda bahaya terus memaparkan talian kecemasan tanpa menunggu model.',
          limits:
            'Tiada senarai perkataan yang dapat mengesan segala-galanya, jadi model turut diminta menandakan risiko sebagai semakan kedua.',
        },
        highlights: [
          {
            title: 'Diuji sepenuhnya',
            text: 'Ujian unit, pelayan dan pelayar dijalankan pada setiap **pull request**, termasuk semakan kebolehcapaian.',
          },
          {
            title: 'Akses berperingkat',
            text: 'Peranan tetamu, pengguna, pentadbir dan pentadbir utama, dengan log masuk dua langkah untuk pentadbir.',
          },
          {
            title: 'Struktur yang jelas',
            text: '**Feature-Sliced Design**, dengan satu kontrak jenis data yang dikongsi oleh laman dan pelayan.',
          },
        ],
      },
    },
  },
  {
    slug: 'pokedex',
    name: 'PokeDex',
    live: 'https://mohamedimran7868.github.io/PokeDex/',
    code: 'https://github.com/MohamedImran7868/PokeDex',
    layers: ['React, Emotion', 'Redux Toolkit, RTK Query', 'PokéAPI, build-time index'],
    text: {
      en: {
        kind: 'Web app, live',
        short: 'Installable reference for 1,025 Pokémon with a team builder.',
        summary:
          'A fast, installable reference for all 1,025 Pokémon, with comparisons and a team builder. Built with **React**, **TypeScript** and **Redux Toolkit**.',
        story: {
          purpose:
            'An educational project. I took a prototype generated with Lovable and re-engineered it with what earlier projects had taught me about state, structure and performance.',
          decision:
            'Filtering and team suggestions need data on every Pokémon, which would mean over a thousand requests. A build step packages a compact index with the app, so results appear without waiting for the network.',
          limits: 'Teams, favourites and collections stay in one browser, because the app has no accounts.',
        },
        highlights: [
          { title: 'Team analysis', text: 'Scores a team’s shared weaknesses and suggests members that cover them.' },
          { title: 'Works offline', text: 'Installs as an app and keeps recently viewed pages available.' },
          { title: 'Two languages', text: 'English and Bahasa Melayu, with dark mode and reduced motion.' },
        ],
      },
      ms: {
        kind: 'Aplikasi web, sedang beroperasi',
        short: 'Rujukan 1,025 Pokémon yang boleh dipasang, dengan pembina pasukan.',
        summary:
          'Rujukan pantas untuk semua 1,025 Pokémon yang boleh dipasang sebagai aplikasi, dengan perbandingan dan pembina pasukan. Dibina dengan **React**, **TypeScript** dan **Redux Toolkit**.',
        story: {
          purpose:
            'Projek pembelajaran. Saya mengambil prototaip yang dijana dengan Lovable dan membangunkannya semula dengan pengalaman daripada projek terdahulu tentang state, struktur dan prestasi.',
          decision:
            'Tapisan dan cadangan pasukan memerlukan data setiap Pokémon, yang bermakna lebih seribu permintaan. Satu langkah semasa build membungkus indeks padat bersama aplikasi, jadi hasil muncul tanpa menunggu rangkaian.',
          limits: 'Pasukan, kegemaran dan koleksi disimpan dalam satu pelayar sahaja, kerana aplikasi ini tiada akaun pengguna.',
        },
        highlights: [
          { title: 'Analisis pasukan', text: 'Menilai kelemahan bersama sesebuah pasukan dan mencadangkan ahli yang menutupinya.' },
          { title: 'Berfungsi luar talian', text: 'Boleh dipasang sebagai aplikasi dan menyimpan halaman yang baru dilihat.' },
          { title: 'Dua bahasa', text: 'Bahasa Inggeris dan Bahasa Melayu, dengan mod gelap dan pilihan kurang gerakan.' },
        ],
      },
    },
  },
  {
    slug: 'person-management',
    name: 'Person Management',
    code: 'https://github.com/MohamedImran7868/person-management',
    apiCode: 'https://github.com/MohamedImran7868/person-management-backend',
    layers: ['React', 'Java, Spring Boot, REST API', 'MongoDB'],
    text: {
      en: {
        kind: 'Full-stack application',
        short: 'Record system with a React client and a Java API.',
        summary:
          'A record system built as two independent services: a **React** client and a **Java** API on **Spring Boot** and **MongoDB**.',
        story: {
          purpose: 'Built to work through the full path of a request, and to keep the client and the server free to change separately.',
          decision:
            'Separate services run on separate origins, which browsers block by default. The API accepts only the origins it trusts, and a development proxy keeps local work simple.',
          limits: 'Automated tests and clearer API errors are what I would add before calling it production-ready.',
        },
        highlights: [
          { title: 'REST API', text: 'Create, search, update and delete, with the client unaware of how data is stored.' },
          { title: 'Separation', text: 'Data access sits in one hook, so screens hold no request logic.' },
        ],
      },
      ms: {
        kind: 'Aplikasi full-stack',
        short: 'Sistem rekod dengan klien React dan API Java.',
        summary:
          'Sistem rekod yang dibina sebagai dua perkhidmatan berasingan: klien **React** dan API **Java** dengan **Spring Boot** dan **MongoDB**.',
        story: {
          purpose:
            'Dibina untuk mendalami perjalanan penuh sesuatu permintaan, dan supaya klien dan pelayan boleh diubah secara berasingan.',
          decision:
            'Perkhidmatan berasingan berjalan pada origin yang berbeza, yang disekat oleh pelayar secara lalai. API hanya menerima origin yang dipercayai, dan proksi pembangunan memudahkan kerja setempat.',
          limits:
            'Ujian automatik dan mesej ralat API yang lebih jelas ialah perkara yang akan saya tambah sebelum menganggapnya sedia untuk produksi.',
        },
        highlights: [
          { title: 'REST API', text: 'Cipta, cari, kemas kini dan padam, tanpa klien perlu tahu cara data disimpan.' },
          { title: 'Pengasingan', text: 'Akses data terletak dalam satu hook, jadi skrin tidak mengandungi logik permintaan.' },
        ],
      },
    },
  },
  {
    slug: 'talabia-chess',
    name: 'Talabia Chess',
    layers: ['JavaFX', 'Java, minimax search', 'Validated save files'],
    text: {
      en: {
        kind: 'Desktop game',
        short: 'Chess variant with a computer opponent, in Java.',
        summary:
          'A chess variant where pieces change roles every two turns, playable against another person or the computer. Built with **Java** and **JavaFX**.',
        team: 'Began as a group assignment at university in 2024. I rebuilt it in 2026 with a new structure, a computer opponent and automated tests.',
        story: {
          purpose:
            'The first version worked, but its rules depended on the screen. The rebuild separates them with **MVC**, so the rules run and can be tested without a window.',
          decision:
            'Two kinds of piece swap roles every two turns, so a good move now can be a poor one later. The computer plays ahead on copies of the game, swaps included, using **minimax** with **alpha-beta pruning** to skip lines that cannot matter.',
          limits: 'The computer weighs the pieces left on the board, not their position. Judging position is what I would add next.',
        },
        highlights: [
          { title: 'Three difficulty levels', text: 'Hard looks six moves ahead, in the background, so the window never freezes.' },
          { title: 'Tested rules', text: '77 **unit tests** cover the pieces, the game, the computer, saved games and the controllers.' },
          {
            title: 'Open to extension',
            text: '**Design patterns** such as Strategy, Observer and Factory let new pieces and opponents fit in without rewriting the game.',
          },
        ],
      },
      ms: {
        kind: 'Permainan desktop',
        short: 'Varian catur dengan lawan komputer, dalam Java.',
        summary:
          'Varian catur yang buahnya bertukar peranan setiap dua giliran, boleh dimainkan dengan orang lain atau komputer. Dibina dengan **Java** dan **JavaFX**.',
        team: 'Bermula sebagai tugasan berkumpulan di universiti pada 2024. Saya membinanya semula pada 2026 dengan struktur baharu, lawan komputer dan ujian automatik.',
        story: {
          purpose:
            'Versi pertama berfungsi, tetapi peraturannya bergantung pada skrin. Versi baharu mengasingkannya dengan **MVC**, supaya peraturan boleh berjalan dan diuji tanpa tetingkap.',
          decision:
            'Dua jenis buah bertukar peranan setiap dua giliran, jadi langkah yang baik sekarang boleh menjadi lemah kemudian. Komputer mencuba langkah seterusnya pada salinan permainan, termasuk pertukaran itu, dengan **minimax** dan **alpha-beta pruning** untuk melangkau pilihan yang tidak penting.',
          limits:
            'Komputer menilai buah yang tinggal di papan, bukan kedudukannya. Penilaian kedudukan ialah perkara seterusnya yang akan saya tambah.',
        },
        highlights: [
          {
            title: 'Tiga tahap kesukaran',
            text: 'Tahap Hard melihat enam langkah ke hadapan di latar belakang, supaya tetingkap tidak pernah terhenti.',
          },
          {
            title: 'Peraturan yang diuji',
            text: '77 **ujian unit** meliputi buah, permainan, komputer, permainan tersimpan dan pengawal.',
          },
          {
            title: 'Mudah diperluas',
            text: '**Corak reka bentuk** seperti Strategy, Observer dan Factory membolehkan buah dan lawan baharu ditambah tanpa menulis semula permainan.',
          },
        ],
      },
    },
  },
];

export const findProject = (slug?: string) => projects.findIndex((project) => project.slug === slug);
