import { useEffect } from 'react';
import { Outlet } from 'react-router';
import { useLanguage } from '~/lib/language';
import { RoomProvider } from '~/state/RoomProvider';
import { Stage } from '~/stage/Stage';
import { Pill } from './Pill';
import { TopBar } from './TopBar';

export default function Shell() {
  const { lang } = useLanguage();
  // The wrong-door page is one file for both languages, so its lang is only right after this.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <RoomProvider>
      <Stage />
      <TopBar />
      <Outlet />
      <Pill />
    </RoomProvider>
  );
}
