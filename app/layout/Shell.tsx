import { useEffect } from 'react';
import { Outlet, useParams } from 'react-router';
import { findProject } from '~/content/projects';
import { Stage } from '~/journey/Stage';
import { useLanguage } from '~/lib/language';
import { TopBar } from './TopBar';

export default function Shell() {
  const { lang } = useLanguage();
  const { slug } = useParams();
  // The page for unknown addresses is one file for both languages, so its lang is only right after this.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <>
      <Stage />
      {/* Case studies bring their own header. */}
      {findProject(slug) < 0 && <TopBar />}
      <Outlet />
    </>
  );
}
