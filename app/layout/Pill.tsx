import { useRoom } from '~/state/RoomProvider';

/** A short message at the top, such as "Goal!". It leaves by itself. */
export const Pill = () => {
  const { pill } = useRoom();
  return (
    <div className="pill-spot" role="status">
      {pill && (
        <p key={pill.id} className="pill">
          {pill.text}
          {pill.detail && <span className="hidden-text"> {pill.detail}</span>}
        </p>
      )}
    </div>
  );
};
