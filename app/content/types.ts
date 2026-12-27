export type Lang = 'en' | 'ms';

/** Text where **keyword** parts are shown bold with a highlight. */
export type RichText = string;

export const places = ['room', 'projects', 'work', 'skills', 'off', 'contact'] as const;
export type Place = (typeof places)[number];

export type Side = 'left' | 'middle' | 'right';
export type ThingName = 'lamp' | 'ball' | 'dumbbell' | 'shoes' | 'robot' | 'monitor' | 'tv' | 'phone' | 'pad';

export type Job = { title: string; when: string; points: RichText[]; summary: RichText };
export type GuideQuestion = 'work' | 'project' | 'football' | 'contact';

export type Words = {
  role: string;
  meta: { title: string; description: string; quickTitle: string; quickDescription: string };
  bar: { quick: string; room: string; night: string; day: string; language: string; places: string };
  nav: Record<Place, string>;
  hello: { title: string; text: RichText; ask: string };
  projects: { title: string; count: (n: number, of: number) => string; open: string; openUnfinished: string; previous: string; next: string };
  work: { title: string; jobs: [Job, Job]; facts: { label: string; value: string }[]; pay: string };
  skills: { title: string; text: string };
  off: { title: string; text: string; kick: string; rep: string; run: string; penalties: string; goals: string; reps: string; laps: string };
  contact: {
    title: string;
    text: string;
    name: string;
    email: string;
    message: string;
    send: string;
    sending: string;
    retry: string;
    errors: { name: string; email: string; message: string; failed: string; offline: string };
    sentTitle: string;
    sentText: string;
    again: string;
    resume: string;
    trap: string;
  };
  guide: { title: string; hello: string; ask: Record<GuideQuestion, string>; answer: Record<GuideQuestion, string>; footballNoRoom: string; another: string; close: string };
  penalty: {
    title: string;
    shot: (n: number) => string;
    ready: string;
    away: Record<Side, string>;
    goal: string;
    saved: string;
    missed: string;
    sides: Record<Side, string>;
    noBest: string;
    best: (n: number) => string;
    newBest: string;
    stop: string;
    again: string;
    tryAgain: string;
    results: { title: string; text: string }[];
    marks: { goal: string; saved: string; missed: string; next: string };
  };
  pills: { goal: string; paid: string; rep: string; lap: string; hello: string; saved: string; missed: string };
  things: Record<ThingName, string>;
  screens: { paid: string; newMessage: string };
  noRoom: string;
  quick: {
    line: RichText;
    headings: { work: string; skills: string; projects: string; education: string; languages: string };
    skills: { label: string; items: string }[];
    degree: string;
    school: string;
    languages: string;
    message: string;
    company: string;
  };
  project: {
    back: string;
    built: string;
    builtSoFar: string;
    madeOf: string;
    layers: [string, string, string];
    code: string;
    frontEnd: string;
    backEnd: string;
    next: string;
    unreleased: string;
    drawing: string;
    enlarge: string;
    close: string;
  };
  notFound: { title: string; text: string; back: string };
};
