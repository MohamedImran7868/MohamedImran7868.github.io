import { useEffect, useRef } from 'react';
import { Icon } from '~/components/Icon';
import { RobotFace } from '~/components/RobotFace';
import type { GuideQuestion } from '~/content/types';
import { useLanguage } from '~/lib/language';
import { useRoom } from '~/state/RoomProvider';

const questions: GuideQuestion[] = ['work', 'project', 'football', 'contact'];

/** The robot's four fixed questions. There is no AI behind it: every answer is written by hand. */
export const Guide = () => {
  const { w } = useLanguage();
  const { asked, ask, closePanel } = useRoom();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  return (
    <div className="card panel" role="dialog" aria-labelledby="guide-title">
      <div className="guide-hello">
        <RobotFace size={44} />
        <p>{w.guide.hello}</p>
        <button type="button" className="close" aria-label={w.guide.close} onClick={closePanel}>
          <Icon name="close" />
        </button>
      </div>
      <h2 id="guide-title" ref={title} tabIndex={-1}>
        {w.guide.title}
      </h2>
      <ul className="questions">
        {questions.map((question) => (
          <li key={question}>
            <button type="button" className="chip" onClick={() => ask(question)}>
              {w.guide.ask[question]}
              <Icon name={asked.has(question) ? 'tick' : 'next'} size={18} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** The robot's answer, above the card of the place it points to. */
export const Answer = () => {
  const { w } = useLanguage();
  const { answer, status, panel, openGuide, closeAnswer } = useRoom();
  const isShown = answer !== null && panel !== 'guide';
  return (
    <div className="answer-spot" role="status">
      {isShown && (
        <div key={answer} className="card answer">
          <RobotFace />
          <div>
            <p>{answer === 'football' && status === 'none' ? w.guide.footballNoRoom : w.guide.answer[answer]}</p>
            <button type="button" className="text-button" onClick={openGuide}>
              {w.guide.another}
            </button>
          </div>
          <button type="button" className="close" aria-label={w.guide.close} onClick={closeAnswer}>
            <Icon name="close" />
          </button>
        </div>
      )}
    </div>
  );
};
