import { Link } from 'react-router';
import { Icon } from '~/components/Icon';
import { Rich } from '~/components/Rich';
import { useLanguage } from '~/lib/language';
import { useRoom } from '~/state/RoomProvider';
import { Section } from './Section';

export const Hello = () => {
  const { w, to } = useLanguage();
  const { openGuide } = useRoom();
  return (
    <Section place="room">
      <h1 id="room-title">{w.hello.title}</h1>
      <p className="role">{w.role}</p>
      <p className="hello-text">
        <Rich text={w.hello.text} />
      </p>
      <div className="row">
        <Link to={to('/quick')} state={{ fromRoom: true }} className="button">
          <Icon name="quick" size={18} />
          {w.bar.quick}
        </Link>
        <button type="button" className="button quiet on-card" onClick={openGuide}>
          {w.hello.ask}
        </button>
      </div>
    </Section>
  );
};
