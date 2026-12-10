/** The IFD mark: a rounded tile with a rising line. `tone` forces white (on the coloured Welcome screen); by default it uses the theme colours. */
export function Logo({ height, tone }: { height: number; tone?: 'white' }) {
  const w = tone === 'white';
  return (
    <svg className="logo" width={height} height={height} viewBox="0 0 64 64" role="img" aria-label="IFD">
      <rect x="2" y="2" width="60" height="60" rx="16" fill={w ? '#fff' : 'var(--primary, #6a45e8)'} />
      <path d="M14 44l12-12 8 7 16-17" fill="none" stroke={w ? '#6a45e8' : '#fff'} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 20h10v10" fill="none" stroke={w ? '#6a45e8' : '#fff'} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
