import { useEffect, useState } from 'react';
import { useLanguage } from '~/lib/language';
import { EMAIL } from '~/lib/site';
import { Icon } from './Icon';

const CONFIRMATION = 2400;

export const CopyEmail = () => {
  const { w } = useLanguage();
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setIsCopied(false), CONFIRMATION);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setIsCopied(true);
    } catch {
      // Without permission to copy, showing the address is the next best thing.
      window.prompt(w.contact.copy, EMAIL);
    }
  };

  return (
    <button type="button" className="button quiet" onClick={() => void copy()} title={EMAIL}>
      <Icon name={isCopied ? 'tick' : 'copy'} />
      <span aria-live="polite">{isCopied ? w.contact.copied : w.contact.copy}</span>
    </button>
  );
};
