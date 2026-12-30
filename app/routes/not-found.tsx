import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Copyright } from '~/components/Copyright';
import { languageOf, useLanguage, wordsFor } from '~/lib/language';
import { newAddressFor } from '~/lib/oldAddress';
import type { Route } from './+types/not-found';

export const meta = ({ location }: Route.MetaArgs) => [
  { title: wordsFor(languageOf(location.pathname)).notFound.title },
  { name: 'robots', content: 'noindex' },
];

export const UnknownPage = () => {
  const { w, to } = useLanguage();
  const navigate = useNavigate();
  useEffect(() => {
    const next = newAddressFor(window.location);
    if (next) void navigate(next, { replace: true });
  }, [navigate]);

  return (
    <main className="page unknown">
      <p className="note">404</p>
      <h1>{w.notFound.title}</h1>
      <p>{w.notFound.text}</p>
      <Link to={to('/')} className="button">
        {w.notFound.back}
      </Link>
      <Copyright />
    </main>
  );
};

export default UnknownPage;
