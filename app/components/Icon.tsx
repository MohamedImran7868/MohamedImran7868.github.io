const paths = {
  quick: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
  home: 'M4 11l8-7 8 7M6 10v10h12V10',
  close: 'M6 6l12 12M18 6L6 18',
  lamp: 'M8 3h8l3 9H5zM12 12v8M8 21h8',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  out: 'M8 16L17 7M9 7h8v8',
  back: 'M19 12H5M11 6l-6 6 6 6',
  tick: 'M5 13l4.5 4.5L19 7',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  document: 'M7 3h7l5 5v13H7zM14 3v5h5',
  warning: 'M12 4l9 16H3zM12 10v4M12 17v.5',
};

export type IconName = keyof typeof paths;

export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg
    className={`icon icon-${name}`}
    style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={paths[name]} />
  </svg>
);
