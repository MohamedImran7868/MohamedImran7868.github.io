import { useEffect } from 'react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router';
import { CopyEmail } from '~/components/CopyEmail';
import { Copyright } from '~/components/Copyright';
import { Icon } from '~/components/Icon';
import { ProfileLinks } from '~/components/ProfileLinks';
import { ResumeLink } from '~/components/ResumeLink';
import { pictures } from '~/content/pictures';
import { projects } from '~/content/projects';
import { pages } from '~/content/types';
import { Passage } from '~/home/Passage';
import { arrivalAt, projectAt, TOTAL } from '~/journey/plan';
import { cutTo, glideTo, isJourney, travel } from '~/journey/travel';
import { useOpenProject } from '~/journey/useOpenProject';
import { languageOf, useLanguage, wordsFor } from '~/lib/language';
import { pageMeta } from '~/lib/meta';
import { newAddressFor } from '~/lib/oldAddress';
import { MAILTO } from '~/lib/site';
import type { Route } from './+types/home';

export const meta = ({ location }: Route.MetaArgs) => {
  const lang = languageOf(location.pathname);
  const { title, description } = wordsFor(lang).meta;
  return pageMeta({ lang, path: '/', title, description, picture: 'home' });
};

/** Starts at the project whose case study was just closed, or at the page named in the address. */
const useArrival = () => {
  const { hash } = useLocation();
  const isBack = useNavigationType() === 'POP';

  useEffect(() => {
    travel.project.isOpen = false;
    // Wherever the browser put the page, the camera starts there.
    travel.cut = true;
    const { returnTo } = travel;
    travel.returnTo = null;
    if (returnTo !== null) {
      if (isJourney()) cutTo(projectAt(returnTo));
      else document.getElementById(projects[returnTo]?.slug ?? '')?.scrollIntoView();
      return;
    }
    const page = pages.findIndex((name) => `#${name}` === hash);
    // Going back keeps the place the visitor had, which may be past the start of the page.
    const hasPlace = isBack && window.scrollY > 0;
    if (page > 0 && isJourney() && !hasPlace) cutTo(arrivalAt(page));
  }, [hash, isBack]);
};

const useOldAddresses = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const next = newAddressFor(window.location);
    if (next) void navigate(next, { replace: true });
  }, [navigate]);
};

export default function Home() {
  const { lang, w, to } = useLanguage();
  const openProject = useOpenProject();
  useArrival();
  useOldAddresses();

  return (
    <main className="home">
      <section className="part">
        <Passage page="hello" heading="h1" {...w.hello}>
          <div className="row">
            <a
              href="#projects"
              className="button"
              onClick={(event) => {
                if (!isJourney()) return;
                event.preventDefault();
                glideTo(arrivalAt(1));
              }}
            >
              {w.hello.projects}
            </a>
            <Link to={to('/quick')} className="button quiet">
              {w.hello.quick}
            </Link>
          </div>
        </Passage>
      </section>

      <section id="projects" className="part">
        <h2 className="part-title">{w.projects.title}</h2>
        {projects.map(({ slug, name, isMobile, text }, i) => (
          <Passage key={slug} id={slug} page="projects" index={i} note={text[lang].kind} title={name} text={text[lang].summary}>
            <Link
              to={to(`/projects/${slug}`)}
              prefetch="intent"
              className="button"
              aria-label={`${w.projects.open}: ${name}`}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                openProject(i);
              }}
            >
              {w.projects.open}
            </Link>
            <img className={isMobile ? 'plain-picture upright' : 'plain-picture'} src={pictures[slug][0]} alt="" loading="lazy" />
          </Passage>
        ))}
      </section>

      <section id="work" className="part deep">
        {w.work.map((passage, i) => (
          <Passage key={i} page="work" index={i} heading={i ? 'h3' : 'h2'} {...passage} />
        ))}
      </section>

      <section id="approach" className="part">
        {w.approach.map((passage, i) => (
          <Passage key={i} page="approach" index={i} heading={i ? 'h3' : 'h2'} {...passage} />
        ))}
      </section>

      <section id="contact" className="part deep">
        <Passage page="contact" heading="h2" {...w.contact}>
          <div className="row">
            <a href={MAILTO} className="button">
              <Icon name="mail" />
              {w.contact.email}
            </a>
            <CopyEmail />
            <ProfileLinks />
            <ResumeLink className="button quiet" />
          </div>
        </Passage>
      </section>

      <Copyright />

      {/* The journey is scrolled through on this empty height. */}
      <div className="track" style={{ height: `${(TOTAL + 1) * 100}lvh` }} />
    </main>
  );
}
