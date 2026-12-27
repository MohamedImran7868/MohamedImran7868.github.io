import { useLanguage } from '~/lib/language';
import { RESUME_URL } from '~/lib/site';
import { Icon } from './Icon';

/** Shows nothing until RESUME_URL points at a file. */
export const ResumeLink = ({ className }: { className?: string }) => {
  const { w } = useLanguage();
  if (!RESUME_URL) return null;
  return (
    <a className={className} href={RESUME_URL} target="_blank" rel="noreferrer">
      {w.contact.resume}
      <Icon name="document" size={18} />
    </a>
  );
};
