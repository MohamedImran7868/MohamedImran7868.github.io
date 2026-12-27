import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

type BackLinkProps = { to: string; label?: string; className?: string; viewTransition?: boolean; children: ReactNode };

/** Goes back in the browser when this visit started in the room, so you land where you left. Otherwise it is a normal link. */
export const BackLink = ({ to, label, className, viewTransition, children }: BackLinkProps) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const cameFromRoom = (state as { fromRoom?: boolean } | null)?.fromRoom;
  return (
    <Link
      to={to}
      className={className}
      aria-label={label}
      viewTransition={viewTransition}
      onClick={(event) => {
        if (!cameFromRoom || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        void navigate(-1);
      }}
    >
      {children}
    </Link>
  );
};
