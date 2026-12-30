import { logo } from '~/lib/logo';

export const Logo = () => (
  <svg className="logo" viewBox={`0 0 ${logo.width} ${logo.height}`} aria-hidden="true">
    <path d={logo.m} />
    <path d={logo.i} />
  </svg>
);
