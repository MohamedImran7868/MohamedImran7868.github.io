import { Link, useLocation } from 'react-router';
import { Icon } from '~/components/Icon';
import type { Lang } from '~/content/types';
import { pathIn, useLanguage } from '~/lib/language';
import { store } from '~/lib/storage';
import { LANGUAGE_KEY, toggleTheme } from '~/lib/theme';
import { goTo } from '~/lib/places';
import { BackLink } from './BackLink';

const languages: { lang: Lang; label: string; name: string }[] = [
  { lang: 'en', label: 'EN', name: 'English' },
  { lang: 'ms', label: 'BM', name: 'Bahasa Melayu' },
];

export const TopBar = () => {
  const { lang, w, path, to } = useLanguage();
  const { hash } = useLocation();
  const isHome = path === '/';

  return (
    <header className="top-bar">
      <Link
        to={to('/')}
        className="bar-name"
        onClick={(event) => {
          if (!isHome) return;
          event.preventDefault();
          goTo('room');
        }}
      >
        Imran
      </Link>
      <div className="bar-tools">
        {path === '/quick' ? (
          <BackLink to={to('/')} className="bar-button" label={w.bar.room}>
            <Icon name="home" />
            <span className="bar-word">{w.bar.room}</span>
          </BackLink>
        ) : (
          <Link to={to('/quick')} state={{ fromRoom: isHome }} className="bar-button" aria-label={w.bar.quick}>
            <Icon name="quick" />
            <span className="bar-word">{w.bar.quick}</span>
          </Link>
        )}
        <div className="bar-languages" role="group" aria-label={w.bar.language}>
          {languages.map((option) => (
            <Link
              key={option.lang}
              to={{ pathname: pathIn(option.lang, path), hash: isHome ? '' : hash }}
              replace
              preventScrollReset
              lang={option.lang}
              hrefLang={option.lang}
              aria-label={option.name}
              aria-current={option.lang === lang || undefined}
              onClick={() => store(LANGUAGE_KEY, option.lang)}
            >
              {option.label}
            </Link>
          ))}
        </div>
        <button type="button" className="bar-button" onClick={toggleTheme}>
          <Icon name="lamp" />
          <span className="bar-word only-light">{w.bar.night}</span>
          <span className="bar-word only-dark">{w.bar.day}</span>
        </button>
      </div>
    </header>
  );
};
