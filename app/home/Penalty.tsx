import { useEffect, useRef } from 'react';
import { Icon } from '~/components/Icon';
import type { Side, Words } from '~/content/types';
import { useLanguage } from '~/lib/language';
import { useRoom } from '~/state/RoomProvider';
import { type PenaltyGame, SHOTS } from '~/state/usePenalty';

const sides: Side[] = ['left', 'middle', 'right'];

const lineFor = ({ results, phase, side }: PenaltyGame, text: Words['penalty']) => {
  const last = results.at(-1);
  if (phase === 'landed' && last) return text[last];
  if (phase === 'flying' && side) return text.away[side];
  return text.ready;
};

/** Three penalties against the robot. */
export const Penalty = () => {
  const { w } = useLanguage();
  const { penalty, closePanel } = useRoom();
  const { game, shoot, again } = penalty;
  const text = w.penalty;
  const title = useRef<HTMLHeadingElement>(null);
  const isOver = game.results.length === SHOTS && game.phase === 'ready';
  useEffect(() => title.current?.focus({ preventScroll: true }), [isOver]);

  const shot = game.phase === 'landed' ? game.results.length : game.results.length + 1;
  const goals = game.results.filter((result) => result === 'goal').length;
  const result = text.results[goals];
  const best = game.best ? text.best(game.best) : text.noBest;

  if (isOver && result) {
    return (
      <div className="card panel" role="dialog" aria-labelledby="penalty-title">
        <h2 id="penalty-title" ref={title} tabIndex={-1}>
          {result.title}
        </h2>
        <p>{result.text}</p>
        <div className="score">
          <Marks game={game} />
          <span className="note">{game.isNewBest ? text.newBest : best}</span>
        </div>
        <div className="row">
          <button type="button" className="button" onClick={again}>
            {goals ? text.again : text.tryAgain}
          </button>
          <button type="button" className="button quiet" onClick={closePanel}>
            {text.stop}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card panel" role="dialog" aria-labelledby="penalty-title">
      <div className="card-top">
        <h2 id="penalty-title" ref={title} tabIndex={-1}>
          {text.title}
        </h2>
        <span className="note">{text.shot(shot)}</span>
      </div>
      <p>{lineFor(game, text)}</p>
      <div className="sides">
        {sides.map((side) => (
          <button key={side} type="button" className="button" aria-disabled={game.phase !== 'ready'} onClick={() => shoot(side)}>
            {text.sides[side]}
          </button>
        ))}
      </div>
      <div className="score">
        <Marks game={game} />
        <span className="note">{best}</span>
      </div>
      <button type="button" className="text-button" onClick={closePanel}>
        {text.stop}
      </button>
    </div>
  );
};

const Marks = ({ game: { results } }: { game: PenaltyGame }) => {
  const { marks } = useLanguage().w.penalty;
  return (
    <ul className="marks">
      {Array.from({ length: SHOTS }, (_, i) => {
        const result = results[i];
        const kind = !result ? 'next' : result === 'goal' ? 'goal' : 'saved';
        return (
          <li key={i} className={`mark ${kind}`}>
            {result && <Icon name={kind === 'goal' ? 'tick' : 'close'} size={17} />}
            <span className="hidden-text">{result === 'missed' ? marks.missed : marks[kind]}</span>
          </li>
        );
      })}
    </ul>
  );
};
