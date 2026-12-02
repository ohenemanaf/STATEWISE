export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          {/* start arrow */}
          <line x1="1" y1="12" x2="5.5" y2="12" />
          <path d="M5.5 9.5 L9 12 L5.5 14.5 Z" fill="currentColor" stroke="none" />
          {/* state q0 */}
          <circle cx="13" cy="12" r="3.2" />
          {/* transition */}
          <line x1="16.2" y1="12" x2="19" y2="12" />
          <path d="M19 9.8 L21.5 12 L19 14.2 Z" fill="currentColor" stroke="none" />
        </g>
      </svg>
      Statewise
    </span>
  );
}
