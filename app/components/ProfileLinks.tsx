import { GITHUB_URL, LINKEDIN_URL } from '~/lib/site';
import { BrandIcon } from './BrandIcon';
import { OutLink } from './OutLink';

/** GitHub and LinkedIn as a matching pair of buttons. */
export const ProfileLinks = () => (
  <>
    <OutLink href={GITHUB_URL} className="button quiet">
      <BrandIcon name="github" />
      GitHub
    </OutLink>
    <OutLink href={LINKEDIN_URL} className="button quiet">
      <BrandIcon name="linkedin" />
      LinkedIn
    </OutLink>
  </>
);
