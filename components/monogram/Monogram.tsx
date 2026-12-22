import type { SVGProps } from "react";

// Traced from Figma node 1:5 (vectors 1:7, 1:8, 1:9), rounded and run through svgo.
const letters = [
  {
    id: "s",
    transform: "translate(.65 .65)",
    d: "m126.12.17 2.62-.17c.39 32.37.16 66.08-.02 98.48l-23.27-.03c-.09-23.55.44-48.23-.05-71.63-45.3 12.83-75.6 48.17-81.52 94.84l69.63.01q17.66-.09 35.31.12c-.58 48.13.45 96.72-.11 144.89a132.2 132.2 0 0 1-85.52-35.02c-19.37-17.99-31.46-38.01-38.64-63.37q12.13.1 24.27-.13c2.09 5.68 4.22 11 7.05 16.36a111 111 0 0 0 51.39 48.82c6.38 2.93 11.54 4.56 18.21 6.62l.02-94.91-105.16-.07c-2.28-35.76 7.28-69.54 30.63-97.15a132.7 132.7 0 0 1 75.08-45.05c7.04-1.44 12.92-2.02 20.08-2.61",
  },
  {
    id: "d",
    transform: "translate(138.58 .68)",
    d: "M.02 0a133 133 0 0 1 85.4 34.86c27.13 24.63 41.57 57.49 43.35 93.85-31.45.43-63.33-.28-94.81.03-11.27.11-22.7-.18-33.95.06L0 83.07l.01-50.49c8.28.3 15.41 1.58 23.31 3.79v69.08l78.68-.02c-3.84-13.16-8.45-23.81-16.36-35.08C65.48 41.61 34.77 25.3.03 23.37z",
  },
  {
    id: "t",
    transform: "translate(138.54 138.55)",
    d: "M0 0c12.75.46 28.71.02 41.67.02l87.11.03c-.95 34.29-15.28 65.75-39.3 90.01.01-5.68-.63-34.02.4-37.58.97-3.35 3.47-6.5 4.97-9.68 2.97-6.31 5.2-12.74 7.17-19.41l-29.35-.03c-1.03-.04-1.21-.07-2.26.09l-.43.5c-.24 22.03.01 62.42-.08 82.3a132 132 0 0 1-23.23 12.38v-95.3c-7.24.25-15.86.03-23.21.03-.54 11.73-.07 27.27-.09 39.27q-11.65-.13-23.31 0z",
  },
];

type Props = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /**
   * Path ids become `${idPrefix}-s`, `-d` and `-t`. The hero keeps the default.
   * Any other copy on the page needs its own prefix, since ids are unique.
   */
  idPrefix?: string;
  /** Set when text next to the logo already names it. */
  decorative?: boolean;
};

export function Monogram({ idPrefix = "mono", decorative = false, ...props }: Props) {
  const label = decorative
    ? ({ "aria-hidden": true } as const)
    : ({ role: "img", "aria-label": "SDT monogram" } as const);

  return (
    <svg
      viewBox="0 0 268 268"
      fill="currentColor"
      overflow="visible"
      data-monogram=""
      {...label}
      {...props}
    >
      {letters.map((letter) => (
        <path
          key={letter.id}
          id={`${idPrefix}-${letter.id}`}
          data-letter={letter.id}
          transform={letter.transform}
          d={letter.d}
        />
      ))}
    </svg>
  );
}
