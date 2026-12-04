export function Logo() {
  return (
    <span className="wordmark">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#5750d7" />
        <path d="M4 19h5m4-2 7-6m-5 8h7" stroke="white" strokeWidth="1.7" />
        <circle
          cx="11"
          cy="19"
          r="4"
          fill="#5750d7"
          stroke="white"
          strokeWidth="1.7"
        />
        <circle
          cx="23"
          cy="10"
          r="3.5"
          fill="#5750d7"
          stroke="white"
          strokeWidth="1.7"
        />
        <circle
          cx="24"
          cy="21"
          r="4"
          fill="#5750d7"
          stroke="white"
          strokeWidth="1.7"
        />
        <circle
          cx="24"
          cy="21"
          r="2"
          fill="none"
          stroke="white"
          strokeWidth="1"
        />
      </svg>
      <span>
        Statewise<span className="wordmark-dot">.</span>
      </span>
    </span>
  );
}
