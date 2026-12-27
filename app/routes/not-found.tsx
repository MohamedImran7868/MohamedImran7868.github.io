import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { languageOf, useLanguage, wordsFor } from '~/lib/language';
import { newAddressFor } from '~/lib/oldAddress';
import type { Route } from './+types/not-found';

export const meta = ({ location }: Route.MetaArgs) => [
  { title: wordsFor(languageOf(location.pathname)).notFound.title },
  { name: 'robots', content: 'noindex' },
];

export default function NotFound() {
  const navigate = useNavigate();
  useEffect(() => {
    const next = newAddressFor(window.location);
    if (next) void navigate(next, { replace: true });
  }, [navigate]);
  return <WrongDoor />;
}

export const WrongDoor = () => {
  const { w, to } = useLanguage();
  return (
    <main className="page wrong-door">
      <div className="doorway" aria-hidden="true">
        <div className="door">
          <span>404</span>
        </div>
      </div>
      <h1>{w.notFound.title}</h1>
      <p>{w.notFound.text}</p>
      <Link to={to('/')} className="button">
        {w.notFound.back}
      </Link>
    </main>
  );
};
