import { useSyncExternalStore } from 'react';
import { useLanguage } from '~/lib/language';

const FIRST_YEAR = 2026;
const noChanges = () => () => {};

/** The visitor's current year. The pages are built ahead of time, so the built page has the first year until the script runs. */
const useYear = () =>
  useSyncExternalStore(
    noChanges,
    () => Math.max(FIRST_YEAR, new Date().getFullYear()),
    () => FIRST_YEAR,
  );

export const Copyright = () => {
  const { w } = useLanguage();
  return (
    <footer className="copyright">
      © {useYear()} Mohamed Imran. {w.rights}
    </footer>
  );
};
