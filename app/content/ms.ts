import type { Words } from './types';

export const ms: Words = {
  role: 'Jurutera Perisian (Software Engineer)',
  rights: 'Hak cipta terpelihara.',
  meta: {
    title: 'Mohamed Imran, Jurutera Perisian (Software Engineer)',
    description:
      'Jurutera perisian di Malaysia yang bekerja merentas aplikasi mudah alih, web dan backend dengan React Native, React, TypeScript, Java dan PostgreSQL. Lihat pengalaman, lima kajian kes dan pemikiran di sebaliknya.',
    quickTitle: 'Paparan ringkas: Mohamed Imran, Jurutera Perisian',
    quickDescription:
      'Pengalaman, kemahiran, projek dan pendidikan dalam satu halaman. React Native, React, TypeScript, Java, Spring Boot, GraphQL dan PostgreSQL.',
  },
  bar: { night: 'Malam', day: 'Siang', language: 'Bahasa', pages: 'Halaman', home: 'Imran, kembali ke permulaan' },
  nav: { projects: 'Projek', work: 'Kerja', approach: 'Pendekatan', contact: 'Hubungi' },
  hello: {
    note: 'Mohamed Imran, Jurutera Perisian',
    title: 'Saya membina perisian yang boleh diharap',
    text: 'Aplikasi mudah alih, platform web dan sistem di sebaliknya, daripada reka bentuk hingga pelancaran, dengan **React Native**, **React**, **TypeScript** dan **Java**.',
    projects: 'Lihat projek pilihan',
    quick: 'Paparan ringkas',
  },
  projects: { title: 'Projek pilihan', open: 'Lihat kajian kes' },
  work: [
    {
      note: 'Pengalaman, 2025 hingga kini',
      title: 'Terbukti dalam produksi',
      text: 'Di Finexus Group, saya bekerja pada e-dompet **React Native** yang digunakan orang ramai. Setiap keluaran melibatkan wang sebenar dan mesti stabil.',
    },
    {
      note: 'Finexus Group',
      title: 'Dipercayai untuk aliran kritikal',
      text: 'Kerja saya merangkumi pendaftaran **eKYC**, **DuitNow QR**, pindahan ke luar negara dan log masuk **passkey**, termasuk menyelesaikan isu produksi yang kritikal.',
    },
    {
      note: 'Hasil setakat ini',
      title: 'Rekod kerja yang konsisten',
      text: '300+ tiket **Jira**, 100+ **pull request** digabungkan, dan penstrukturan semula **seni bina** yang turut saya rancang, melibatkan 30+ komponen kongsi.',
    },
  ],
  approach: [
    {
      note: 'Cara saya bekerja',
      title: 'Kejuruteraan yang tahan lama',
      text: 'Setiap lapisan saya reka supaya boleh difahami, diuji dan diubah secara berasingan. Prinsip ini sesuai untuk apa-apa produk, dalam apa-apa industri.',
    },
    {
      note: 'React, React Native, TypeScript',
      title: 'Antara muka',
      text: 'Saya utamakan **komponen** yang **mudah diakses** dan boleh diguna semula, supaya kualiti wujud dari awal dan tidak perlu disemak halaman demi halaman.',
    },
    {
      note: 'Redux Toolkit, GraphQL, REST API',
      title: 'Logik',
      text: 'Peraturan perniagaan saya asingkan daripada skrin. Dengan sempadan yang jelas dalam **Feature-Sliced Design**, setiap ciri mudah diuji dan selamat diubah.',
    },
    {
      note: 'PostgreSQL, Supabase, MongoDB',
      title: 'Data',
      text: 'Peraturan kritikal saya letakkan dalam pangkalan data, dengan **transaksi** dan **row-level security**, supaya data kekal betul walaupun aplikasi gagal.',
    },
    {
      note: 'eKYC, biometrik, passkey',
      title: 'Keselamatan',
      text: 'Saya tentukan siapa boleh melihat apa sebelum mula membina, kemudian hadkan akses kepada keperluan setiap peranan sahaja.',
    },
  ],
  contact: {
    note: 'Hubungi',
    title: 'Mari bina yang seterusnya',
    text: 'Saya terbuka kepada jawatan dan projek kejuruteraan perisian dalam apa-apa industri, merentas aplikasi mudah alih, web dan backend.',
    email: 'Hantar e-mel',
    copy: 'Salin alamat',
    copied: 'Alamat disalin',
    resume: 'Resume',
  },
  scene: { work: 'Kerja', approach: 'Lapisan', role: 'Jurutera Perisian', scope: 'Mudah alih, web dan backend' },
  caseStudy: {
    count: (n, of) => `${n} daripada ${of}`,
    close: 'Tutup',
    purpose: 'Tujuan',
    decision: 'Keputusan utama',
    limits: 'Had semasa',
    highlights: 'Sorotan kejuruteraan',
    layers: ['Antara muka', 'Logik', 'Data'],
    screens: 'Skrin',
    screen: (name, n, of) => `${name}, skrin ${n} daripada ${of}`,
    live: 'Buka laman langsung',
    code: 'Lihat kod sumber',
    clientCode: 'Lihat kod klien',
    apiCode: 'Lihat kod API',
    next: 'Kajian kes seterusnya:',
  },
  quick: {
    line: 'Saya membina aplikasi mudah alih, platform web dan sistem di sebaliknya yang boleh diharap, dengan **React Native**, **React**, **TypeScript** dan **Java**. Tinggal di Malaysia dan terbuka kepada jawatan kejuruteraan perisian dalam apa-apa industri.',
    headings: { work: 'Pengalaman', skills: 'Kemahiran', projects: 'Projek', education: 'Pendidikan', languages: 'Bahasa' },
    jobs: [
      {
        title: 'Jurutera Perisian',
        when: 'Mac 2026 hingga kini',
        points: [
          'Turut merancang peralihan kepada **Feature-Sliced Design** merentas 30+ komponen kongsi, supaya satu ciri boleh diubah tanpa menjejaskan yang lain',
          'Terlibat dalam pendaftaran **eKYC** dan pengesahan identiti, yang membawa risiko undang-undang dan kewangan jika tersilap',
          'Menyelesaikan isu produksi kritikal dalam **pembayaran**, **biometrik** dan log masuk **passkey**',
        ],
      },
      {
        title: 'Pelatih Jurutera Perisian',
        when: 'Ogos 2025 hingga Januari 2026',
        points: [
          'Menyumbang kepada pindahan ke luar negara, **DuitNow QR** dan had perbelanjaan dalam e-dompet **React Native**',
          'Menghubungkan API **GraphQL** dengan pengendalian kegagalan yang jelas',
        ],
      },
    ],
    facts: [
      { label: 'Tiket Jira', value: '300+' },
      { label: 'Pull request digabungkan', value: '100+' },
      { label: 'Komponen kongsi', value: '30+' },
    ],
    skills: [
      { label: 'Mudah alih dan web', items: 'React Native, React, TypeScript, Redux Toolkit, Redux-Saga, Expo, Vite' },
      { label: 'Backend dan data', items: 'Java, Spring Boot, REST API, GraphQL, PostgreSQL, Supabase, MongoDB' },
      { label: 'Kejuruteraan', items: 'Feature-Sliced Design, ujian automatik, CI/CD, semakan kod, Git, Jira' },
      { label: 'Pengalaman domain', items: 'Pembayaran, eKYC, DuitNow QR, biometrik, passkey' },
    ],
    degree: 'Ijazah Sarjana Muda Sains Komputer (Kepujian), Kejuruteraan Perisian',
    school: 'Universiti Multimedia, 2022 hingga 2025. Penerima biasiswa merit, CGPA 3.72.',
    languages: 'Inggeris, Melayu, Tamil',
    company: 'Finexus Group (e-dompet Kayaaku)',
  },
  notFound: { title: 'Halaman tidak dijumpai', text: 'Alamat ini tiada dalam laman ini.', back: 'Pergi ke permulaan' },
};
