import { Link } from 'react-router';
import { Copyright } from '~/components/Copyright';
import { Icon } from '~/components/Icon';
import { ProfileLinks } from '~/components/ProfileLinks';
import { ResumeLink } from '~/components/ResumeLink';
import { Rich } from '~/components/Rich';
import { projects } from '~/content/projects';
import { languageOf, useLanguage, wordsFor } from '~/lib/language';
import { pageMeta } from '~/lib/meta';
import { EMAIL, MAILTO } from '~/lib/site';
import type { Route } from './+types/quick';

export const meta = ({ location }: Route.MetaArgs) => {
  const lang = languageOf(location.pathname);
  const { quickTitle, quickDescription } = wordsFor(lang).meta;
  return pageMeta({ lang, path: '/quick', title: quickTitle, description: quickDescription, picture: 'home' });
};

/** Everything a recruiter needs on one plain page. It never loads the 3D scene. */
export default function Quick() {
  const { lang, w, to } = useLanguage();
  const { headings, ...quick } = w.quick;

  return (
    <main className="page quick">
      <div className="quick-top">
        <p className="note">{w.role}</p>
        <h1>Mohamed Imran</h1>
        <p className="quick-line">
          <Rich text={quick.line} />
        </p>
        <div className="row">
          <a href={MAILTO} className="button">
            <Icon name="mail" />
            {EMAIL}
          </a>
          <ProfileLinks />
          <ResumeLink className="button quiet" />
        </div>
      </div>

      <section className="quick-part">
        <h2>{headings.work}</h2>
        <div>
          {quick.jobs.map(({ title, when, points }) => (
            <article key={title} className="job">
              <h3>{title}</h3>
              <p className="quiet-text">
                {quick.company}, {when}
              </p>
              <ul>
                {points.map((point) => (
                  <li key={point}>
                    <Rich text={point} />
                  </li>
                ))}
              </ul>
            </article>
          ))}
          <dl className="facts">
            {quick.facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="quick-part">
        <h2>{headings.skills}</h2>
        <dl className="skills">
          {quick.skills.map(({ label, items }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="quick-part">
        <h2>{headings.projects}</h2>
        <ul className="project-list">
          {projects.map(({ slug, name, text }) => (
            <li key={slug}>
              <Link to={to(`/projects/${slug}`)}>
                <strong>{name}</strong>
                <span>{text[lang].short}</span>
                <Icon name="next" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="quick-part">
        <h2>{headings.education}</h2>
        <div>
          <h3>{quick.degree}</h3>
          <p className="quiet-text">{quick.school}</p>
        </div>
      </section>

      <section className="quick-part">
        <h2>{headings.languages}</h2>
        <p>{quick.languages}</p>
      </section>

      <Copyright />
    </main>
  );
}
