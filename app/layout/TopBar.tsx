import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import { Logo } from '~/components/Logo';
import { type Page, pages } from '~/content/types';
import { useCurrentPage } from '~/journey/currentPage';
import { arrivalAt } from '~/journey/plan';
import { isJourney, jumpTo } from '~/journey/travel';
import { useLanguage } from '~/lib/language';
import { Tools } from './Tools';

const menu = pages.filter((page) => page !== 'hello');

export const TopBar = () => {
  const { w, path, to } = useLanguage();
  const current = useCurrentPage();
  const isHome = path === '/';

  /** On the journey the menu moves the camera. Everywhere else these are ordinary links. */
  const jump = (page: Page) => (event: MouseEvent) => {
    if (!isHome || !isJourney() || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    jumpTo(arrivalAt(pages.indexOf(page)));
  };

  return (
    <header className={isHome ? 'top-bar over-scene' : 'top-bar'}>
      <Link to={to('/')} className="mark" aria-label={w.bar.home} onClick={jump('hello')}>
        <Logo />
        Imran
      </Link>
      <nav aria-label={w.bar.pages}>
        {menu.map((page) => (
          <Link key={page} to={`${to('/')}#${page}`} aria-current={(isHome && page === current) || undefined} onClick={jump(page)}>
            {w.nav[page]}
          </Link>
        ))}
      </nav>
      <Tools />
      {isHome && <div id="bar" />}
    </header>
  );
};
