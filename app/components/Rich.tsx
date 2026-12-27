import type { CSSProperties } from 'react';
import type { RichText } from '~/content/types';

type KeywordStyle = CSSProperties & { '--i': number };

/** Turns **keyword** into bold text with a highlight. `first` continues the sweep from an earlier paragraph. */
export const Rich = ({ text, first = 0 }: { text: RichText; first?: number }) =>
  text.split('**').map((part, i) => {
    if (i % 2 === 0) return part;
    const style: KeywordStyle = { '--i': first + (i - 1) / 2 };
    return (
      <strong key={i} className="keyword" style={style}>
        {part}
      </strong>
    );
  });

export const countKeywords = (text: RichText) => (text.split('**').length - 1) / 2;
