import type { ReactNode } from 'react';
import { Icon } from './Icon';

/** A link to another website. It opens in a new tab. */
export const OutLink = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) => (
  <a className={className} href={href} target="_blank" rel="noreferrer">
    {children}
    <Icon name="out" size={16} />
  </a>
);
