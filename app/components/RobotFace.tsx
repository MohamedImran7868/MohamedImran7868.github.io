export const RobotFace = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }} viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 12V6" stroke="#2A3A66" strokeWidth={2.5} />
    <circle cx={24} cy={5} r={3.5} fill="#FFC933" />
    <rect x={5} y={12} width={38} height={31} rx={11} fill="#fff" stroke="#9DB7DC" strokeWidth={1.5} />
    <rect x={11} y={19} width={26} height={16} rx={5} fill="#2A3A66" />
    <rect x={17} y={23} width={4} height={8} rx={2} fill="#9BE3FF" />
    <rect x={27} y={23} width={4} height={8} rx={2} fill="#9BE3FF" />
  </svg>
);
