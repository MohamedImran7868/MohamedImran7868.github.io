import { useEffect, useRef } from 'react';
import { skills } from '~/content/skills';
import { useLanguage } from '~/lib/language';
import { prefersCalm } from '~/lib/motion';
import { useRoom } from '~/state/RoomProvider';
import { Section } from './Section';

export const Skills = () => {
  const { lang, w } = useLanguage();
  const { skill: chosen, showSkill } = useRoom();
  const list = useRef<HTMLUListElement>(null);

  // On a phone the list scrolls sideways, so a skill picked in the room is brought to the middle.
  useEffect(() => {
    const box = list.current;
    const item = box?.children[chosen];
    if (!box || !(item instanceof HTMLElement)) return;
    box.scrollTo({ left: item.offsetLeft - (box.clientWidth - item.offsetWidth) / 2, behavior: prefersCalm() ? 'instant' : 'smooth' });
  }, [chosen]);

  return (
    <Section place="skills">
      <h2 id="skills-title">{w.skills.title}</h2>
      <p>{w.skills.text}</p>
      <ul ref={list} className="chips">
        {skills.map(({ name }, i) => (
          <li key={name}>
            <button type="button" className="chip" aria-pressed={i === chosen} onClick={() => showSkill(i)}>
              {name}
            </button>
          </li>
        ))}
      </ul>
      <div className="proofs" aria-live="polite">
        {skills.map(({ name, where }, i) => (
          <div key={name} className="proof" data-now={i === chosen || undefined}>
            <h3>{name}</h3>
            <p>{where[lang]}</p>
          </div>
        ))}
      </div>
    </Section>
  );
};
