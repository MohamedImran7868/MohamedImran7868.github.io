import { useLayoutEffect, useRef } from 'react';
import type { Room } from '~/room/createRoom';
import { useRoom } from '~/state/RoomProvider';

const coverTv = (element: HTMLElement | null, room: Room | null) => {
  if (!element) return;
  const rectangle = room?.tvRectangle();
  element.hidden = !rectangle;
  if (!rectangle) return;
  const { left, top, width, height } = rectangle;
  Object.assign(element.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
};

/**
 * An empty box laid exactly over the TV. The browser's view transition grows it into the
 * picture at the top of the project page, and shrinks it back when you return.
 */
export const useTvPicture = () => {
  const { room, status } = useRoom();
  const box = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => coverTv(box.current, room.current), [room, status]);
  return [box, () => coverTv(box.current, room.current)] as const;
};
