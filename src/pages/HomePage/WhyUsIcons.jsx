export const ChevronIcon = ({ className, direction = 'left' }) => (
  <svg
    className={className}
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    style={{ transform: direction === 'right' ? 'rotate(180deg)' : undefined }}
  >
    <path
      d="M13 4 L7 10 L13 16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);
