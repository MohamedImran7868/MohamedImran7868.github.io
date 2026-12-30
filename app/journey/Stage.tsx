import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from 'react';
import { useLanguage } from '~/lib/language';
import { useCalm } from '~/lib/motion';
import { MAILTO } from '~/lib/site';
import { useTheme } from '~/lib/theme';
import type { Journey } from './createJourney';
import { setCurrentPage } from './currentPage';
import { arrivalAt } from './plan';
import { glideTo, isJourney } from './travel';
import { useOpenProject } from './useOpenProject';

/** Lets the case study fade in over the scene before the scene stops. */
const AFTERGLOW = 700;

/** The 3D scene behind the home page. It stays loaded while a case study is open, so coming back is instant. */
export const Stage = () => {
  const { lang, w, path } = useLanguage();
  const isHome = path === '/';
  const isNight = useTheme() === 'dark';
  const isCalm = useCalm();
  const openProject = useOpenProject();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [journey, setJourney] = useState<Journey | null>(null);

  // The 3D code is downloaded only once someone visits the home page.
  const [wasOpened, setWasOpened] = useState(isHome);
  if (isHome && !wasOpened) setWasOpened(true);

  // The scene starts with the settings of that moment. The effects below keep it up to date.
  const settings = useRef({ words: w.scene, isNight, isCalm });
  useEffect(() => {
    settings.current = { words: w.scene, isNight, isCalm };
  }, [w, isNight, isCalm]);

  useEffect(() => {
    const { current: element } = canvas;
    if (!wasOpened || !element || !isJourney()) return;
    const root = document.documentElement;
    let isStopped = false;
    let started: Journey | null = null;

    /** Without the scene, the home page is a plain page. */
    const fallBack = (reason: unknown) => {
      if (isStopped) return;
      console.warn('The 3D scene is not available on this device', reason);
      delete root.dataset.mode;
      started?.stop();
      setJourney(null);
    };
    const lose = () => fallBack('The graphics card stopped');
    const start = async () => {
      const { createJourney } = await import('./createJourney');
      if (isStopped) return;
      started = await createJourney(element, {
        ...settings.current,
        onPage: (page) => {
          root.dataset.page = page;
          setCurrentPage(page);
        },
      });
      if (isStopped) return started.stop();
      element.addEventListener('webglcontextlost', lose);
      element.dataset.ready = 'true';
      setJourney(started);
    };
    start().catch(fallBack);

    return () => {
      isStopped = true;
      element.removeEventListener('webglcontextlost', lose);
      started?.stop();
    };
  }, [wasOpened]);

  useEffect(() => {
    if (!journey) return;
    if (isHome) return journey.setDrawing(true);
    const timer = window.setTimeout(() => journey.setDrawing(false), AFTERGLOW);
    return () => window.clearTimeout(timer);
  }, [journey, isHome]);
  useEffect(() => journey?.setWords(w.scene), [journey, w, lang]);
  useEffect(() => journey?.setNight(isNight), [journey, isNight]);
  useEffect(() => journey?.setCalm(isCalm), [journey, isCalm]);

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!journey || event.pointerType !== 'mouse') return;
    journey.point(event);
    const hit = journey.hitAt(event);
    journey.setHovered(hit);
    event.currentTarget.style.cursor = hit ? 'pointer' : '';
  };

  const press = (event: MouseEvent) => {
    const hit = journey?.hitAt(event);
    if (!hit) return;
    if (hit.kind === 'project') openProject(hit.index);
    else if (hit.kind === 'globe') journey?.sendPayments();
    else if (hit.kind === 'next') glideTo(arrivalAt(hit.page));
    else window.location.href = MAILTO;
  };

  // Everything on the canvas can also be reached with the links on the page.
  return (
    <>
      <canvas ref={canvas} className="stage" aria-hidden="true" onPointerMove={point} onClick={press} />
      <div id="veil" />
    </>
  );
};
