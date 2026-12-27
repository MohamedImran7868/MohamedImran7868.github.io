import { useLanguage } from '~/lib/language';
import { useRoom } from '~/state/RoomProvider';
import { Section } from './Section';

export const OffWork = () => {
  const { w } = useLanguage();
  const { room, status, counts, isBallAway, startPenalty } = useRoom();
  const tallies = [
    { label: w.off.goals, value: counts.goals },
    { label: w.off.reps, value: counts.reps },
    { label: w.off.laps, value: counts.laps },
  ];

  return (
    <Section place="off">
      <h2 id="off-title">{w.off.title}</h2>
      <p>{w.off.text}</p>
      {status === 'none' ? (
        <p className="note">{w.noRoom}</p>
      ) : (
        <>
          <div className="row games">
            <button type="button" className="button" aria-disabled={isBallAway} onClick={() => !isBallAway && room.current?.kick()}>
              {w.off.kick}
            </button>
            <button type="button" className="button quiet" onClick={() => room.current?.rep()}>
              {w.off.rep}
            </button>
            <button type="button" className="button quiet" onClick={() => room.current?.jog()}>
              {w.off.run}
            </button>
          </div>
          <button type="button" className="button bright wide" disabled={status !== 'ready'} onClick={startPenalty}>
            {w.off.penalties}
          </button>
          <dl className="facts">
            {tallies.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Section>
  );
};
