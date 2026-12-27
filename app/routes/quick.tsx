import { Fragment } from 'react';
import { Link, useLocation } from 'react-router';
import { Icon } from '~/components/Icon';
import { OutLink } from '~/components/OutLink';
import { ResumeLink } from '~/components/ResumeLink';
import { Rich } from '~/components/Rich';
import { projects } from '~/content/projects';
import { Facts } from '~/home/Work';
import { languageOf, useLanguage, wordsFor } from '~/lib/language';
import { pageMeta } from '~/lib/meta';
import { GITHUB_URL, LINKEDIN_URL } from '~/lib/site';
import type { Route } from './+types/quick';

export const meta = ({ location }: Route.MetaArgs) => {
  const lang = languageOf(location.pathname);
  const { quickTitle, quickDescription } = wordsFor(lang).meta;
  return pageMeta({ lang, path: '/quick', title: quickTitle, description: quickDescription, picture: 'room' });
};

/** Everything a recruiter needs on one plain page. It never loads the 3D room. */
export default function Quick() {
  const { lang, w, to } = useLanguage();
  const { state } = useLocation();
  const { headings, ...quick } = w.quick;
  const cameFromRoom = (state as { fromRoom?: boolean } | null)?.fromRoom;

  return (
    <main className={cameFromRoom ? 'page quick rises' : 'page quick'}>
      <div className="quick-top">
        <div>
          <h1>Mohamed Imran</h1>
          <p className="role">{w.role}</p>
          <p className="quick-line">
            <Rich text={quick.line} />
          </p>
        </div>
        <div className="row quick-links">
          <OutLink href={GITHUB_URL} className="button quiet">
            GitHub
          </OutLink>
          <OutLink href={LINKEDIN_URL} className="button quiet">
            LinkedIn
          </OutLink>
        </div>
      </div>

      <div className="quick-cards">
        <section className="card quick-work">
          <h2>{headings.work}</h2>
          {w.work.jobs.map(({ title, when, points }) => (
            <Fragment key={title}>
              <h3>{title}</h3>
              <p className="note">
                {quick.company}, {when}
              </p>
              <ul className="points">
                {points.map((point) => (
                  <li key={point}>
                    <Rich text={point} />
                  </li>
                ))}
              </ul>
            </Fragment>
          ))}
          <Facts />
        </section>

        <section className="card">
          <h2>{headings.skills}</h2>
          <dl className="skill-groups">
            {quick.skills.map(({ label, items }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="card">
          <h2>{headings.projects}</h2>
          <ul className="project-list">
            {projects.map(({ slug, name, text }) => (
              <li key={slug}>
                <Link to={to(`/projects/${slug}`)}>
                  <span>
                    <strong>{name}</strong>
                    {text[lang].short}
                  </span>
                  <Icon name="next" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>{headings.education}</h2>
          <p>
            <strong>{quick.degree}</strong>
          </p>
          <p>{quick.school}</p>
          <h2 className="second-heading">{headings.languages}</h2>
          <p>{quick.languages}</p>
        </section>
      </div>

      <div className="quick-actions">
        <ResumeLink className="button" />
        <Link to={to('/#contact')} className="button">
          {quick.message}
        </Link>
      </div>
    </main>
  );
}
