import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { places } from '~/content/types';
import { Contact } from '~/home/Contact';
import { Answer, Guide } from '~/home/Guide';
import { Hello } from '~/home/Hello';
import { OffWork } from '~/home/OffWork';
import { Penalty } from '~/home/Penalty';
import { PlacesNav } from '~/home/PlacesNav';
import { Projects } from '~/home/Projects';
import { Skills } from '~/home/Skills';
import { Work } from '~/home/Work';
import { languageOf, wordsFor } from '~/lib/language';
import { pageMeta } from '~/lib/meta';
import { newAddressFor } from '~/lib/oldAddress';
import { readStage } from '~/lib/places';
import { useRoom } from '~/state/RoomProvider';
import type { Route } from './+types/home';

export const meta = ({ location }: Route.MetaArgs) => {
  const lang = languageOf(location.pathname);
  const { title, description } = wordsFor(lang).meta;
  return pageMeta({ lang, path: '/', title, description, picture: 'room' });
};

/** Scrolling this far while a panel is open means the visitor has moved on. */
const MOVED_ON = 80;

const useScrolling = () => {
  const { visit, panel, closePanel, place, answerPlace, closeAnswer } = useRoom();

  useEffect(() => {
    const follow = () => visit(places[Math.round(readStage())] ?? 'room');
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
    };
  }, [visit]);

  useEffect(() => {
    if (!panel) return;
    const start = window.scrollY;
    const leave = () => {
      if (Math.abs(window.scrollY - start) > MOVED_ON) closePanel();
    };
    window.addEventListener('scroll', leave, { passive: true });
    return () => window.removeEventListener('scroll', leave);
  }, [panel, closePanel]);

  // The answer stays while the camera travels to its place, and goes when the visitor leaves that place.
  useEffect(() => {
    if (!answerPlace || place !== answerPlace) return;
    return () => closeAnswer();
  }, [place, answerPlace, closeAnswer]);

  // Leaving the page ends whatever was open.
  useEffect(() => closePanel, [closePanel]);
};

const useOldAddresses = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const next = newAddressFor(window.location);
    if (next) void navigate(next, { replace: true });
  }, [navigate]);
};

export default function Home() {
  const { panel, status } = useRoom();
  useScrolling();
  useOldAddresses();

  return (
    <>
      <main className="home" data-panel={panel ?? undefined} data-room={status}>
        <Hello />
        <Projects />
        <Work />
        <Skills />
        <OffWork />
        <Contact />
      </main>
      {panel === 'guide' && <Guide />}
      {panel === 'penalty' && <Penalty />}
      <Answer />
      <PlacesNav />
    </>
  );
}
