import { Fragment } from 'react';
import { countKeywords, Rich } from '~/components/Rich';
import { useLanguage } from '~/lib/language';
import { useRoom } from '~/state/RoomProvider';
import { Section } from './Section';

export const Work = () => {
  const { w } = useLanguage();
  const { pay, status } = useRoom();
  const [current, before] = w.work.jobs;
  const jobs = [
    { ...current, first: 0 },
    { ...before, first: countKeywords(current.summary) },
  ];

  return (
    <Section place="work">
      <h2 id="work-title">{w.work.title}</h2>
      {jobs.map(({ title, when, summary, first }) => (
        <Fragment key={title}>
          <h3>{title}</h3>
          <p className="note">{when === current.when ? `Finexus Group, ${when}` : when}</p>
          <p className="job-text">
            <Rich text={summary} first={first} />
          </p>
        </Fragment>
      ))}
      <Facts />
      {status !== 'none' && (
        <button type="button" className="button" onClick={pay}>
          {w.work.pay}
        </button>
      )}
    </Section>
  );
};

export const Facts = () => {
  const { w } = useLanguage();
  return (
    <dl className="facts">
      {w.work.facts.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
};
