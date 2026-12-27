import { useRef } from 'react';
import { Icon } from '~/components/Icon';
import { OutLink } from '~/components/OutLink';
import { ProfileLinks } from '~/components/ProfileLinks';
import { ResumeLink } from '~/components/ResumeLink';
import { useLanguage } from '~/lib/language';
import { EMAIL, GMAIL_URL, MAILTO } from '~/lib/site';
import { useRoom } from '~/state/RoomProvider';
import { Section } from './Section';

const [name, host] = EMAIL.split('@');

export const Contact = () => {
  const { w } = useLanguage();
  const { room, say } = useRoom();
  const address = useRef<HTMLElement>(null);
  const text = w.contact;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      say(text.copied);
    } catch {
      // Without permission to copy, the address is selected instead.
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
    }
  };

  return (
    <Section place="contact">
      <h2 id="contact-title">{text.title}</h2>
      <p>{text.text}</p>
      <a href={MAILTO} className="button wide" onClick={() => room.current?.buzz()}>
        <Icon name="mail" />
        {text.emailMe}
      </a>
      <div className="address">
        <span ref={address}>
          {name}@<wbr />
          {host}
        </span>
        <button type="button" className="text-button" aria-label={text.copyLabel} onClick={() => void copy()}>
          <Icon name="copy" size={18} />
          {text.copy}
        </button>
      </div>
      <p className="note">
        {text.noApp} <OutLink href={GMAIL_URL}>{text.gmail}</OutLink>
      </p>
      <div className="contact-links">
        <ResumeLink className="button quiet" />
        <ProfileLinks />
      </div>
    </Section>
  );
};
