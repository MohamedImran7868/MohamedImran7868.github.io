import type { ReactNode } from 'react';
import { Rich } from '~/components/Rich';
import type { Page, Passage as Words } from '~/content/types';
import { pointOf } from '~/journey/passages';
import { cutTo, isJourney } from '~/journey/travel';

type PassageProps = Words & { page: Page; index?: number; id?: string; heading?: 'h1' | 'h2' | 'h3'; children?: ReactNode };

/** A few lines about what is on screen. On the journey they fade in and out with the camera. */
export const Passage = ({ page, index = 0, id, heading: Heading = 'h3', note, title, text, children }: PassageProps) => (
  <article
    id={id}
    className="passage"
    data-page={page}
    data-passage={index}
    onFocus={({ currentTarget }) => {
      // Someone moving with the keyboard takes the camera along.
      if (isJourney() && !currentTarget.hasAttribute('data-shown')) cutTo(pointOf(page, index));
    }}
  >
    <p className="note">{note}</p>
    <Heading>{title}</Heading>
    <p>
      <Rich text={text} />
    </p>
    {children}
  </article>
);
