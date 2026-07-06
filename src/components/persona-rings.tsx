export function PersonaRings() {
  return (
    <svg
      viewBox="0 0 280 280"
      className="h-55 w-55"
      aria-hidden="true"
    >
      <style>
        {`
          @media (prefers-reduced-motion: no-preference) {
            .persona-ring-a { animation: persona-spin 22s linear infinite; transform-origin: 140px 140px; }
            .persona-ring-b { animation: persona-spin-rev 30s linear infinite; transform-origin: 140px 140px; }
            .persona-ring-c { animation: persona-spin 40s linear infinite; transform-origin: 140px 140px; }
          }
          @keyframes persona-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes persona-spin-rev { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
        `}
      </style>
      <circle
        className="persona-ring-a"
        cx="140"
        cy="140"
        r="100"
        fill="none"
        stroke="#6E5BFF"
        strokeWidth="1.5"
        strokeDasharray="4 10"
        opacity="0.8"
      />
      <circle
        className="persona-ring-b"
        cx="140"
        cy="140"
        r="78"
        fill="none"
        stroke="#FF6B4A"
        strokeWidth="1.5"
        strokeDasharray="2 8"
        opacity="0.7"
      />
      <circle
        className="persona-ring-c"
        cx="140"
        cy="140"
        r="56"
        fill="none"
        stroke="#F3F1EE"
        strokeWidth="1"
        opacity="0.5"
      />
      <circle cx="140" cy="140" r="5" fill="#F3F1EE" />
    </svg>
  )
}