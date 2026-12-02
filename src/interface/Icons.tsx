import type { CSSProperties } from 'react'
const symbols = {
  map: (
    <>
      <path d="M7 3v18M11 5h7M11 12h4M11 19h7" />
      <circle cx="7" cy="12" r="2.1" fill="currentColor" />
    </>
  ),
  view: (
    <>
      <path d="M2 12s3.7-6.4 10-6.4S22 12 22 12s-3.7 6.4-10 6.4S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  lamp: (
    <>
      <path d="m3 16 6-6 5 5-6 6zM9 10l2-4 7 7-4 2M16 3l-1 4m6-1-3 3m4 1-3 1" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5m0-9v.4" />
    </>
  ),
  wave: (
    <>
      <path d="M2 10q3 0 5-4t5 1 5 2 5-3M2 16q4-4 7 0t7 0 6-1" />
    </>
  ),
  spectrum: (
    <>
      <path d="m4 17 7-12 7 12H4Zm10-5 8-2m-7 4h7m-6 2 6 2" />
    </>
  ),
  book: (
    <>
      <path d="M5 4.5h12a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2zM8.5 4.5v15M11.5 9h4M11.5 12h3" />
    </>
  ),
  audio: (
    <>
      <path d="M3 10v4m4-7v10m5-14v18m5-15v12m4-9v6" />
    </>
  ),
  expand: <path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  up: <path d="M12 20V4m-6 6 6-6 6 6" />,
  down: <path d="M12 4v16m-6-6 6 6 6-6" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  layers: (
    <>
      <path d="m2 9 10-5 10 5-10 5zM2 13l10 5 10-5M2 17l10 5 10-5" />
    </>
  ),
  mouse: (
    <>
      <rect x="6.5" y="2" width="11" height="19" rx="5.5" />
      <path d="M12 6v4" />
    </>
  ),
  adjust: (
    <>
      <path d="M4 7h6m4 0h6M4 17h10m4 0h2" />
      <circle cx="12" cy="7" r="2" />
      <circle cx="16" cy="17" r="2" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  horizon: (
    <>
      <path d="M2 14h20M6 11a6 6 0 0 1 12 0M5 17h14M9 20h6" />
    </>
  ),
}
export function Icon({
  name,
  size = 18,
  style,
}: {
  name: keyof typeof symbols
  size?: number
  style?: CSSProperties
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {symbols[name]}
    </svg>
  )
}
export function Emblem() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="36"
      height="36"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d="M4 21h32M7 17.5a13.5 13.5 0 0 1 26 0M12 17.5a8.7 8.7 0 0 1 16 0M7 25h26M11 29h18M16 33h8" />
    </svg>
  )
}
