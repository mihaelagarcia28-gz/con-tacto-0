export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl text-luna ${className}`}>
      <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
        <circle cx="32" cy="32" r="19" fill="none" stroke="#2c3d7a" strokeWidth="6" />
        <path d="M32 13a19 19 0 1 1-16.5 9.5" fill="none" stroke="#9dbcff" strokeWidth="6" strokeLinecap="round" />
        <circle cx="41" cy="24" r="5" fill="#ffd8a8" />
      </svg>
      Con tacto 0
    </span>
  )
}
