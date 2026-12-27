import { type CSSProperties, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { Icon } from '~/components/Icon';
import { OutLink } from '~/components/OutLink';
import { Rich } from '~/components/Rich';
import { pictures } from '~/content/pictures';
import { findProject, type Project, projects } from '~/content/projects';
import { BackLink } from '~/layout/BackLink';
import { languageOf, useLanguage, wordsFor } from '~/lib/language';
import { pageMeta } from '~/lib/meta';
import { useRoom } from '~/state/RoomProvider';
import type { Route } from './+types/project';
import { WrongDoor } from './not-found';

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

type ProjectColor = CSSProperties & { '--project': string };
const colorOf = ({ deepColor }: Project): ProjectColor => ({ '--project': deepColor });

export default function ProjectPage({ params }: Route.ComponentProps) {
  const { lang, w, to } = useLanguage();
  const { showProject } = useRoom();
  const index = findProject(params.slug);
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  // Going back finds the same case out of the shelf.
  useEffect(() => {
    if (index >= 0) showProject(index);
  }, [index, showProject]);

  if (!project || !next) return <WrongDoor />;
  const text = project.text[lang];

  return (
    <main key={project.slug} className="page project" style={colorOf(project)}>
      <div className="project-top">
        <div>
          <BackLink to={to('/#projects')} className="back-link" viewTransition>
            <Icon name="back" />
            {w.project.back}
          </BackLink>
          <h1>{project.name}</h1>
          <p className={project.unreleased ? 'label' : 'note'}>{text.kind}</p>
          <p className="project-summary">
            <Rich text={text.summary} />
          </p>
          <CodeLinks project={project} />
        </div>
        <Picture project={project} />
      </div>

      <section>
        <h2>{project.unreleased ? w.project.builtSoFar : w.project.built}</h2>
        <div className="features">
          {text.features.map((feature) => (
            <div key={feature.title} className="card">
              <h3>{feature.title}</h3>
              <p>
                <Rich text={feature.text} />
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>{w.project.madeOf}</h2>
        <dl className="layers">
          {project.layers.map((tools, i) => (
            <div key={tools}>
              <dt>{w.project.layers[i]}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
      </section>

      {project.unreleased && <p className="card unreleased">{w.project.unreleased}</p>}

      <Link to={to(`/projects/${next.slug}`)} viewTransition className="next-project" style={colorOf(next)}>
        <span>
          <span>{w.project.next}</span>
          <strong>{next.name}</strong>
        </span>
        <Icon name="next" size={28} />
      </Link>
    </main>
  );
}

const CodeLinks = ({ project: { code, backEndCode } }: { project: Project }) => {
  const { w } = useLanguage();
  if (!code) return null;
  return (
    <div className="row">
      <OutLink href={code} className="button">
        {backEndCode ? w.project.frontEnd : w.project.code}
      </OutLink>
      {backEndCode && (
        <OutLink href={backEndCode} className="button quiet">
          {w.project.backEnd}
        </OutLink>
      )}
    </div>
  );
};

const Picture = ({ project }: { project: Project }) => {
  const { lang, w } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const alt = project.text[lang].pictureAlt;
  const source = pictures[project.slug];

  if (!source) {
    return (
      <figure>
        <div className="project-picture drawn">
          <LedgerDrawing label={alt} />
        </div>
        <figcaption className="note">{w.project.drawing}</figcaption>
      </figure>
    );
  }
  return (
    <>
      <button type="button" className={project.upright ? 'project-picture upright' : 'project-picture'} title={w.project.enlarge} onClick={() => dialog.current?.showModal()}>
        <img src={source} alt={alt} />
      </button>
      <dialog ref={dialog} className="large-picture" aria-label={alt} onClick={() => dialog.current?.close()}>
        <img src={source} alt="" />
        <button type="button" className="close" aria-label={w.project.close}>
          <Icon name="close" />
        </button>
      </dialog>
    </>
  );
};

/** The same drawing the TV shows, until there is a real screenshot. */
const LedgerDrawing = ({ label }: { label: string }) => (
  <svg viewBox="0 0 250 440" role="img" aria-label={label}>
    <rect width={250} height={440} rx={30} fill="#FBFAF6" />
    <path d="M0 190V30A30 30 0 0 1 30 0H220A30 30 0 0 1 250 30V190Z" fill="#1E3524" />
    <text x={125} y={120} textAnchor="middle" fontSize={42} fill="#fff" className="drawing-amount">
      RM 512.40
    </text>
    {[70, 120, 46, 96, 140].map((height, i) => (
      <rect key={height} x={28 + i * 42} y={380 - height} width={26} height={height} rx={6} fill={i === 4 ? '#33573D' : '#9BC3A5'} />
    ))}
  </svg>
);
