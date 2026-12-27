import { useLayoutEffect, useRef } from 'react';
import { places } from '~/content/types';
import { useLanguage } from '~/lib/language';
import { goTo } from '~/lib/places';
import { useRoom } from '~/state/RoomProvider';

/** The menu at the bottom. The filled pill slides to the current place. */
export const PlacesNav = () => {
  const { lang, w } = useLanguage();
  const { place } = useRoom();
  const nav = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const move = () => {
      const current = nav.current?.querySelector<HTMLElement>('[aria-current]');
      if (!current || !marker.current) return;
      marker.current.style.width = `${current.offsetWidth}px`;
      marker.current.style.transform = `translateX(${current.offsetLeft}px)`;
      marker.current.hidden = !current.offsetWidth;
      const box = nav.current;
      box?.scrollTo({ left: current.offsetLeft - (box.clientWidth - current.offsetWidth) / 2 });
    };
    move();
    void document.fonts.ready.then(move);
    window.addEventListener('resize', move);
    return () => window.removeEventListener('resize', move);
  }, [place, lang]);

  return (
    <nav ref={nav} className="places-nav" aria-label={w.bar.places}>
      <span ref={marker} className="nav-marker" aria-hidden="true" />
      {places.map((name) => (
        <a
          key={name}
          href={`#${name}`}
          aria-current={name === place ? 'true' : undefined}
          onClick={(event) => {
            event.preventDefault();
            goTo(name);
          }}
        >
          {w.nav[name]}
        </a>
      ))}
    </nav>
  );
};
