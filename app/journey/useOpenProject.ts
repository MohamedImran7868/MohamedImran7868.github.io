import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { projects } from '~/content/projects';
import { useLanguage } from '~/lib/language';
import { prefersCalm } from '~/lib/motion';
import { isJourney, travel } from './travel';

/** Long enough for the camera to move in on the project. */
const MOVE_IN = 420;

/** Marks a case study that was opened from the home page, so closing it goes back there. */
export type StudyState = { isFromHome?: boolean } | null;

export const useOpenProject = () => {
  const navigate = useNavigate();
  const { to } = useLanguage();
  return useCallback(
    (index: number) => {
      const project = projects[index];
      if (!project || travel.project.isOpen) return;
      travel.glide = null;
      travel.project = { index, isOpen: true };
      const state: StudyState = { isFromHome: true };
      const open = () => void navigate(to(`/projects/${project.slug}`), { state });
      if (isJourney() && !prefersCalm()) window.setTimeout(open, MOVE_IN);
      else open();
    },
    [navigate, to],
  );
};
