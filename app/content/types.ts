export type Lang = 'en' | 'ms';

/** Text where **keyword** parts are shown bold and underlined. */
export type RichText = string;

/** The five pages of the journey, in order. Each one is entered through an object on the page before it. */
export const pages = ['hello', 'projects', 'work', 'approach', 'contact'] as const;
export type Page = (typeof pages)[number];

/** A few lines beside the object on screen. */
export type Passage = { note: string; title: string; text: RichText };

type Job = { title: string; when: string; points: RichText[] };
type Fact = { label: string; value: string };

export type Words = {
  role: string;
  /** Follows the copyright line. */
  rights: string;
  meta: { title: string; description: string; quickTitle: string; quickDescription: string };
  bar: { night: string; day: string; language: string; pages: string; home: string };
  nav: Record<Exclude<Page, 'hello'>, string>;
  hello: Passage & { projects: string; quick: string };
  projects: { title: string; open: string };
  work: Passage[];
  approach: Passage[];
  contact: Passage & { email: string; copy: string; copied: string; resume: string };
  /** Words drawn inside the 3D scenes. */
  scene: { work: string; approach: string; role: string; scope: string };
  caseStudy: {
    count: (n: number, of: number) => string;
    close: string;
    purpose: string;
    decision: string;
    limits: string;
    highlights: string;
    layers: [screens: string, logic: string, data: string];
    screens: string;
    screen: (name: string, n: number, of: number) => string;
    live: string;
    code: string;
    clientCode: string;
    apiCode: string;
    next: string;
  };
  quick: {
    line: RichText;
    headings: { work: string; skills: string; projects: string; education: string; languages: string };
    jobs: Job[];
    facts: Fact[];
    skills: { label: string; items: string }[];
    degree: string;
    school: string;
    languages: string;
    company: string;
  };
  notFound: { title: string; text: string; back: string };
};
