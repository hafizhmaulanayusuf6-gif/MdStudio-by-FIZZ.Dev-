import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
});

export function IconCopy({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M5 13H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function IconCheck({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4 10.5l4 4L16 6" />
    </svg>
  );
}

export function IconDownload({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M10 3v10m0 0l-3.5-3.5M10 13l3.5-3.5M4 16.5h12" />
    </svg>
  );
}

export function IconUpload({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M4 16.5h12" />
    </svg>
  );
}

export function IconLink({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M8.5 11.5l3-3M7 13l-1.5 1.5a3 3 0 0 1-4.2-4.2L4 7.5a3 3 0 0 1 4.2 0M13 7l1.5-1.5a3 3 0 0 1 4.2 4.2L16 12.5a3 3 0 0 1-4.2 0" />
    </svg>
  );
}

export function IconReset({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M3.5 10a6.5 6.5 0 1 0 1.8-4.5L3.5 7M3.5 3.5V7H7" />
    </svg>
  );
}

export function IconArrowUp({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M10 15V5m0 0L6 9m4-4l4 4" />
    </svg>
  );
}

export function IconArrowDown({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M10 5v10m0 0l-4-4m4 4l4-4" />
    </svg>
  );
}

export function IconTrash({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.7 10.5a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9l.7-10.5" />
    </svg>
  );
}

export function IconPlus({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}

export function IconEye({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z" />
      <circle cx="10" cy="10" r="2.2" />
    </svg>
  );
}

export function IconCode({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M6.5 6L2.5 10l4 4M13.5 6l4 4-4 4M11.2 4.5l-2.4 11" />
    </svg>
  );
}

export function IconBook({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3H10v14H4.5A1.5 1.5 0 0 1 3 15.5v-11zM17 4.5A1.5 1.5 0 0 0 15.5 3H10v14h5.5a1.5 1.5 0 0 0 1.5-1.5v-11z" />
    </svg>
  );
}

export function IconClose({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}

export function IconSun({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="10" cy="10" r="3" />
      <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.1 1.1M14.2 14.2l1.1 1.1M15.3 4.7l-1.1 1.1M5.8 14.2l-1.1 1.1" />
    </svg>
  );
}

export function IconMoon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M15.5 12.2A6.5 6.5 0 0 1 7.8 4.5a6.5 6.5 0 1 0 7.7 7.7z" />
    </svg>
  );
}

export function IconSearch({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="M13.2 13.2L17 17" />
    </svg>
  );
}

export function IconGrid({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="3" y="3" width="6" height="6" rx="1.2" />
      <rect x="11" y="3" width="6" height="6" rx="1.2" />
      <rect x="3" y="11" width="6" height="6" rx="1.2" />
      <rect x="11" y="11" width="6" height="6" rx="1.2" />
    </svg>
  );
}

export function IconImage({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="2.5" y="3.5" width="15" height="13" rx="2" />
      <circle cx="7" cy="8" r="1.3" />
      <path d="M3 14l4-3.5 3 2.5 2.5-2 4.5 3.5" />
    </svg>
  );
}

export function IconUser({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="10" cy="7" r="3" />
      <path d="M4.5 16.5a5.5 5.5 0 0 1 11 0" />
    </svg>
  );
}

export function IconLayers({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M10 3l7 4-7 4-7-4 7-4z" />
      <path d="M3 10.5l7 4 7-4M3 14l7 4 7-4" />
    </svg>
  );
}

export function IconFolder({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M3 5.5A1.5 1.5 0 0 1 4.5 4H8l1.6 2H15.5A1.5 1.5 0 0 1 17 7.5v7A1.5 1.5 0 0 1 15.5 16h-11A1.5 1.5 0 0 1 3 14.5v-9z" />
    </svg>
  );
}

export function IconBarChart({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 16V9.5M10 16V4.5M15.5 16V12" />
    </svg>
  );
}

export function IconAt({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="10" cy="10" r="3" />
      <path d="M13 10v1.2a2 2 0 0 0 4 0V10a7 7 0 1 0-3.2 5.9" />
    </svg>
  );
}

export function IconTerminal({ size = 17, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="2.5" y="4" width="15" height="12" rx="2" />
      <path d="M6 8.5l2.5 2L6 12.5M10.5 12.5H14" />
    </svg>
  );
}

export function IconUndo({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M7.5 4.5L3.5 8.5l4 4" />
      <path d="M4 8.5h7a4.5 4.5 0 0 1 0 9H9" />
    </svg>
  );
}

export function IconRedo({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12.5 4.5l4 4-4 4" />
      <path d="M16 8.5H9a4.5 4.5 0 0 0 0 9h2" />
    </svg>
  );
}

export function IconGrip({ size = 14, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="7" cy="5.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="13" cy="5.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="7" cy="10" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="13" cy="10" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="7" cy="14.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="13" cy="14.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconLayoutGrid({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="2.5" y="3" width="6.5" height="6" rx="1.2" />
      <rect x="11" y="3" width="6.5" height="9" rx="1.2" />
      <rect x="2.5" y="11" width="6.5" height="6" rx="1.2" />
      <rect x="11" y="14" width="6.5" height="3" rx="1" />
    </svg>
  );
}
