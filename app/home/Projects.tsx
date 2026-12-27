import { Link } from 'react-router';
import { Icon } from '~/components/Icon';
import { Rich } from '~/components/Rich';
import { projects } from '~/content/projects';
import { useLanguage } from '~/lib/language';
import { useRoom } from '~/state/RoomProvider';
import { Section } from './Section';
import { useTvPicture } from './useTvPicture';

export const Projects = () => {
  const { lang, w, to } = useLanguage();
  const { project: index, showProject } = useRoom();
  const [tvPicture, coverTv] = useTvPicture();

  return (
    <Section place="projects">
      <div className="card-top">
        <h2 id="projects-title">{w.projects.title}</h2>
        <span className="note">{w.projects.count(index + 1, projects.length)}</span>
      </div>
      {/* All five stay in the page, so search engines and screening tools can read them. */}
      <div className="cases">
        {projects.map((project, i) => (
          <article key={project.slug} className="case" data-now={i === index || undefined} inert={i !== index}>
            <h3>{project.name}</h3>
            <p className="note">{project.text[lang].kind}</p>
            <p>
              <Rich text={project.text[lang].summary} />
            </p>
            <Link to={to(`/projects/${project.slug}`)} state={{ fromRoom: true }} viewTransition className="button" onClick={coverTv}>
              {project.unreleased ? w.projects.openUnfinished : w.projects.open}
            </Link>
          </article>
        ))}
      </div>
      <div className="case-buttons">
        <button type="button" className="button quiet round" aria-label={w.projects.previous} onClick={() => showProject(index - 1)}>
          <Icon name="previous" />
        </button>
        <button type="button" className="button quiet round" aria-label={w.projects.next} onClick={() => showProject(index + 1)}>
          <Icon name="next" />
        </button>
      </div>
      <span ref={tvPicture} className="tv-picture" aria-hidden="true" />
    </Section>
  );
};
