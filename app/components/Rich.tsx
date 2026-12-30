import type { RichText } from '~/content/types';

/** Turns **keyword** into bold text with a thin line under it. */
export const Rich = ({ text }: { text: RichText }) =>
  text.split('**').map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <strong key={i} className="keyword">
        {part}
      </strong>
    ),
  );
