import type { ReactNode } from 'react';
import type { Place } from '~/content/types';
import { useRoom } from '~/state/RoomProvider';

/** One place in the room: a tall stretch of scrolling with one card that stays in view. */
export const Section = ({ place, children }: { place: Place; children: ReactNode }) => {
  const { place: current, seen } = useRoom();
  return (
    <section id={place} className="place" data-now={current === place || undefined} data-seen={seen.has(place) || undefined} aria-labelledby={`${place}-title`}>
      <div className={place === 'room' ? 'place-text' : 'place-text card'}>{children}</div>
    </section>
  );
};
