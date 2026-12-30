import type { Words } from './types';

export const en: Words = {
  role: 'Software Engineer',
  rights: 'All rights reserved.',
  meta: {
    title: 'Mohamed Imran, Software Engineer',
    description:
      'Software engineer in Malaysia working across mobile, web and backend with React Native, React, TypeScript, Java and PostgreSQL. See the work, five case studies and the thinking behind them.',
    quickTitle: 'Quick view: Mohamed Imran, Software Engineer',
    quickDescription:
      'Experience, skills, projects and education on one page. React Native, React, TypeScript, Java, Spring Boot, GraphQL and PostgreSQL.',
  },
  bar: { night: 'Night', day: 'Day', language: 'Language', pages: 'Pages', home: 'Imran, back to the start' },
  nav: { projects: 'Projects', work: 'Work', approach: 'Approach', contact: 'Contact' },
  hello: {
    note: 'Mohamed Imran, Software Engineer',
    title: 'I build dependable software',
    text: 'Mobile apps, web platforms and the systems behind them, designed, built and shipped with **React Native**, **React**, **TypeScript** and **Java**.',
    projects: 'See selected work',
    quick: 'Quick view',
  },
  projects: { title: 'Selected work', open: 'View case study' },
  work: [
    {
      note: 'Experience, 2025 to present',
      title: 'Proven in production',
      text: 'At Finexus Group I work on a live **React Native** e-wallet, where every release affects real money and has to hold up.',
    },
    {
      note: 'Finexus Group',
      title: 'Trusted with critical flows',
      text: 'My work spans **eKYC** onboarding, **DuitNow QR**, overseas transfers and **passkey** login, including resolving critical production issues.',
    },
    {
      note: 'Impact so far',
      title: 'A record of delivery',
      text: '300+ **Jira** tickets, 100+ merged **pull requests**, and an **architecture** refactor I co-planned across 30+ shared components.',
    },
  ],
  approach: [
    {
      note: 'How I work',
      title: 'Engineering that lasts',
      text: 'I design each layer to be understood, tested and changed on its own. That holds for any product, in any industry.',
    },
    {
      note: 'React, React Native, TypeScript',
      title: 'Interface',
      text: 'I invest in **accessible**, reusable **components** first, so quality is built in rather than checked page by page.',
    },
    {
      note: 'Redux Toolkit, GraphQL, REST APIs',
      title: 'Logic',
      text: 'I keep business rules out of screens. With clear boundaries in **Feature-Sliced Design**, features stay easy to test and safe to change.',
    },
    {
      note: 'PostgreSQL, Supabase, MongoDB',
      title: 'Data',
      text: 'I put critical rules in the database, with **transactions** and **row-level security**, so data stays correct when a client fails.',
    },
    {
      note: 'eKYC, biometrics, passkeys',
      title: 'Security',
      text: 'I decide who can see what before I build it, then keep access to the minimum each role needs.',
    },
  ],
  contact: {
    note: 'Contact',
    title: "Let's build what's next",
    text: 'I am open to software engineering roles and projects in any industry, across mobile, web and backend.',
    email: 'Email me',
    copy: 'Copy address',
    copied: 'Address copied',
    resume: 'Resume',
  },
  scene: { work: 'Work', approach: 'Layers', role: 'Software Engineer', scope: 'Mobile, web and backend' },
  caseStudy: {
    count: (n, of) => `${n} of ${of}`,
    close: 'Close',
    purpose: 'Purpose',
    decision: 'Key decision',
    limits: 'Known limits',
    highlights: 'Engineering highlights',
    layers: ['Interface', 'Logic', 'Data'],
    screens: 'Screens',
    screen: (name, n, of) => `${name}, screen ${n} of ${of}`,
    live: 'Open live site',
    code: 'View source code',
    clientCode: 'View client code',
    apiCode: 'View API code',
    next: 'Next case study:',
  },
  quick: {
    line: 'I build dependable mobile apps, web platforms and the systems behind them, with **React Native**, **React**, **TypeScript** and **Java**. Based in Malaysia and open to software engineering roles in any industry.',
    headings: { work: 'Experience', skills: 'Skills', projects: 'Projects', education: 'Education', languages: 'Languages' },
    jobs: [
      {
        title: 'Software Engineer',
        when: 'March 2026 to present',
        points: [
          'Co-planned the move to **Feature-Sliced Design** across 30+ shared components, so features can change without breaking each other',
          'Work across **eKYC** onboarding and identity checks, where mistakes carry legal and financial risk',
          'Resolved critical production issues in **payments**, **biometrics** and **passkey** login',
        ],
      },
      {
        title: 'Software Engineer Intern',
        when: 'August 2025 to January 2026',
        points: [
          'Contributed to overseas transfers, **DuitNow QR** and spending limits in a live **React Native** e-wallet',
          'Connected **GraphQL** APIs with clear handling of failures',
        ],
      },
    ],
    facts: [
      { label: 'Jira tickets', value: '300+' },
      { label: 'Merged pull requests', value: '100+' },
      { label: 'Shared components', value: '30+' },
    ],
    skills: [
      { label: 'Mobile and web', items: 'React Native, React, TypeScript, Redux Toolkit, Redux-Saga, Expo, Vite' },
      { label: 'Backend and data', items: 'Java, Spring Boot, REST APIs, GraphQL, PostgreSQL, Supabase, MongoDB' },
      { label: 'Engineering', items: 'Feature-Sliced Design, automated testing, CI/CD, code review, Git, Jira' },
      { label: 'Domain experience', items: 'Payments, eKYC, DuitNow QR, biometrics, passkeys' },
    ],
    degree: 'Bachelor of Computer Science (Hons), Software Engineering',
    school: 'Multimedia University, 2022 to 2025. Merit scholar, CGPA 3.72.',
    languages: 'English, Malay, Tamil',
    company: 'Finexus Group (Kayaaku e-wallet)',
  },
  notFound: { title: 'Page not found', text: 'This address does not lead anywhere on the site.', back: 'Go to the start' },
};
