import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router';
import { Copyright } from '~/components/Copyright';
import { Icon } from '~/components/Icon';
import { OutLink } from '~/components/OutLink';
import { Rich } from '~/components/Rich';
import { pictures } from '~/content/pictures';
import { findProject, type Project, projects } from '~/content/projects';
import { travel } from '~/journey/travel';
import type { StudyState } from '~/journey/useOpenProject';
import { Tools } from '~/layout/Tools';
import { languageOf, useLanguage, wordsFor } from '~/lib/language';
import { pageMeta } from '~/lib/meta';
import type { Route } from './+types/project';
import { UnknownPage } from './not-found';

export const meta = ({ location, params }: Route.MetaArgs) => {
  const lang = languageOf(location.pathname);
  const project = projects[findProject(params.slug)];
  if (!project) return [{ title: wordsFor(lang).notFound.title }, { name: 'robots', content: 'noindex' }];
  return pageMeta({
    lang,
    path: `/projects/${project.slug}`,
    title: `${project.name}, Mohamed Imran`,
    description: project.text[lang].summary.replaceAll('**', ''),
    picture: project.slug,
  });
};

/** Closing goes back to the project on the home page, wherever the visitor came from. */
const useClose = (index: number) => {
  const navigate = useNavigate();
  const { to } = useLanguage();
  const isFromHome = (useLocation().state as StudyState)?.isFromHome;

  const close = useCallback(() => {
    travel.returnTo = index;
    if (isFromHome) void navigate(-1);
    else void navigate(to('/'));
  }, [index, isFromHome, navigate, to]);

  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, [close]);
  return close;
};

export default function ProjectPage({ params }: Route.ComponentProps) {
  const index = findProject(params.slug);
  const project = projects[index];
  return project ? <CaseStudy project={project} index={index} /> : <UnknownPage />;
}

const CaseStudy = ({ project, index }: { project: Project; index: number }) => {
  const { lang, w, to } = useLanguage();
  const { state } = useLocation();
  const isFirstPage = useNavigationType() === 'POP';
  const title = useRef<HTMLHeadingElement>(null);
  const close = useClose(index);
  const next = projects[(index + 1) % projects.length] ?? project;
  const { kind, summary, team, story, highlights } = project.text[lang];
  const words = w.caseStudy;

  // The camera waits at this project.
  useEffect(() => {
    travel.project = { index, isOpen: true };
    return () => {
      travel.project.isOpen = false;
    };
  }, [index]);

  useEffect(() => {
    if (!isFirstPage) title.current?.focus({ preventScroll: true });
  }, [index, isFirstPage]);

  return (
    <main className="study">
      <header className="study-bar">
        <span className="study-count">{words.count(index + 1, projects.length)}</span>
        <Tools />
        <button type="button" className="close" onClick={close}>
          {words.close}
        </button>
      </header>

      <div key={project.slug} className="study-words">
        <p className="note">{kind}</p>
        <h1 ref={title} tabIndex={-1}>
          {project.name}
        </h1>
        <p className="study-summary">
          <Rich text={summary} />
        </p>
        {team && <p className="study-team">{team}</p>}
        <dl className="layers">
          {project.layers.map((tools, i) => (
            <div key={tools}>
              <dt>{words.layers[i]}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
        <div className="story">
          {(['purpose', 'decision', 'limits'] as const).map((part) => (
            <section key={part}>
              <h2>{words[part]}</h2>
              <p>
                <Rich text={story[part]} />
              </p>
            </section>
          ))}
        </div>
        <h2>{words.highlights}</h2>
        <ul className="highlights">
          {highlights.map((highlight) => (
            <li key={highlight.title}>
              <strong>{highlight.title}</strong>
              <span>
                <Rich text={highlight.text} />
              </span>
            </li>
          ))}
        </ul>
        <footer className="row">
          <ProjectLinks project={project} />
          <Link to={to(`/projects/${next.slug}`)} state={state} replace className="button quiet">
            {words.next} {next.name}
            <Icon name="next" />
          </Link>
        </footer>
        <Copyright />
      </div>

      <Screens key={`${project.slug}-screens`} project={project} />
    </main>
  );
};

const ProjectLinks = ({ project: { live, code, apiCode } }: { project: Project }) => {
  const { caseStudy: words } = useLanguage().w;
  return (
    <>
      {live && (
        <OutLink href={live} className="button">
          {words.live}
        </OutLink>
      )}
      {code && (
        <OutLink href={code} className={live ? 'button quiet' : 'button'}>
          {apiCode ? words.clientCode : words.code}
        </OutLink>
      )}
      {apiCode && (
        <OutLink href={apiCode} className="button quiet">
          {words.apiCode}
        </OutLink>
      )}
    </>
  );
};

/** The project on its device, with a button for each of its screens. */
const Screens = ({ project: { slug, name, isMobile } }: { project: Project }) => {
  const { caseStudy: words } = useLanguage().w;
  const [shown, setShown] = useState(0);
  const screens = pictures[slug];
  const label = (i: number) => words.screen(name, i + 1, screens.length);

  return (
    <div className="study-screens">
      <div className={isMobile ? 'device mobile' : 'device'}>
        <img src={screens[shown]} alt={label(shown)} />
      </div>
      {screens.length > 1 && (
        <div className="screen-buttons" role="group" aria-label={words.screens}>
          {screens.map((screen, i) => (
            <button key={screen} type="button" aria-label={label(i)} aria-pressed={i === shown} onClick={() => setShown(i)}>
              <img src={screen} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
