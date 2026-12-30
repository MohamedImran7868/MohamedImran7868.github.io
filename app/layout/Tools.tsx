import { Link, useLocation } from 'react-router';
import type { Lang } from '~/content/types';
import { pathIn, useLanguage } from '~/lib/language';
import { store } from '~/lib/storage';
import { LANGUAGE_KEY, toggleTheme } from '~/lib/theme';

const languages: { lang: Lang; label: string; name: string }[] = [
  { lang: 'en', label: 'EN', name: 'English' },
  { lang: 'ms', label: 'BM', name: 'Bahasa Melayu' },
];

/** The language and the light, on every page. */
export const Tools = () => {
  const { lang, w, path } = useLanguage();
  const { state } = useLocation();
  return (
    <div className="tools">
      <div className="languages" role="group" aria-label={w.bar.language}>
        {languages.map((option) => (
          <Link
            key={option.lang}
            to={pathIn(option.lang, path)}
            state={state}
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
      <button type="button" className="theme" onClick={toggleTheme}>
        <span className="only-light">{w.bar.night}</span>
        <span className="only-dark">{w.bar.day}</span>
      </button>
    </div>
  );
};
