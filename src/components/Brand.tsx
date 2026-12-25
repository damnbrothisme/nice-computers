import type { SVGProps } from "react";

// Traced from the supplied NICE COMPUTERS lockups. Use paths, not a substitute font.
function Wordmark() {
  return (
    <g fill="currentColor" fillRule="evenodd">
      <path d="M0 92V0h29l77 69V0h21v92H98L21 23v69ZM152 0h22v92h-22zM316 0v18h-83q-13 0-13 14v28q0 14 13 14h83v18h-86q-32 0-32-30V30q0-30 32-30zM452 0v18h-80q-9 0-9 9v10h89v18h-89v19h89v18H342V24q0-24 24-24z" />
      <g transform="translate(0 120)">
        <path d="M27 0v4.5H12q-6.7 0-6.7 7.1v5.7q0 6.9 6.7 6.9h15V29H11Q0 29 0 18V11Q0 0 11 0zM69 .2h12q9.9 0 9.9 10.6v7.4Q90.9 29 81 29H69q-10 0-10-10.8v-7.4Q59 .2 69 .2Zm1.7 4.5q-6.4 0-6.4 6.5V18q0 6.2 6.4 6.2h8.6q6.4 0 6.4-6.2v-6.8q0-6.5-6.4-6.5z" />
        <path d="M121 29V0h6l10 15.8L147 0h6v29h-5V7.6l-9.7 15.1h-2.8L126 7.6V29ZM186 29V0h19q8.2 0 8.2 8.7v2.2q0 8.4-8.2 8.4h-13.7V29Zm5.3-14h12.5q4.1 0 4.1-4V8.7q0-4.1-4.1-4.1h-12.5zM247 0v17q0 7.4 7.4 7.4h4.9q7.4 0 7.4-7.4V0h5.2v18q0 11-11.8 11H254q-12 0-12-11V0ZM302 0h31v4.8h-13V29h-5.3V4.8H302zM356 0h26v4.6h-21V12h20v4.5h-20v7.8h21V29h-26zM412 29V0h19q8.5 0 8.5 8.6v1.3q0 7-6 8.2l7.1 10.9h-6.3l-6.8-10.3h-10.3V29Zm5.2-14.7h12.5q4.5 0 4.5-4.1V8.7q0-4.1-4.5-4.1h-12.5zM467 24.3h15q4 0 4-3.9 0-3.4-4-3.4h-9.5q-8.4 0-8.4-8.5Q464.1 0 473 0h17v4.7h-16.6q-4.1 0-4.1 3.8 0 3.6 4.1 3.6h9q9 0 9 8.3 0 8.6-9 8.6H464v-4.7z" />
      </g>
    </g>
  );
}

export const emblem = "M0 195V128L84 46L254 195H167L84 123L59 147V195Z M107 23L130 0H171L306 115V0H365V110L292 182Z";

type Variant = "wide" | "hex" | "signal";

export function Logo({ variant = "wide", ...props }: SVGProps<SVGSVGElement> & { variant?: Variant }) {
  const wide = variant === "wide";
  return (
    <svg
      viewBox={wide ? "0 0 1012 207" : "0 0 500 470"}
      role="img" aria-label="NICE COMPUTERS" focusable="false"
      fill="currentColor" {...props}
    >
      {wide ? (
        <>
          <path transform="translate(0 6)" d={emblem} />
          <path d="M443 0v207" stroke="currentColor" strokeWidth="4" opacity=".56" />
          <g transform="translate(520 32)"><Wordmark /></g>
        </>
      ) : (
        <>
          {variant === "hex" ? (
            <g transform="translate(119 0) scale(1.25)">
              <path d="M0 166V59L105 0l105 59v49L105 43 34 82v102ZM57 197v-96l34-21v85l14 10 43-19 35 23-78 45Zm106-51 21-13 26 16v16l-14 8z" />
            </g>
          ) : (
            <g transform="translate(25 59) scale(1.18)" fill="#ff7916">
              <path d="M0 129 152 0h32l72 47h18l-47 39-59-40-98 83zM105 129l46-40 60 40L309 47h70L227 176h-34l-70-47z" />
            </g>
          )}
          <g transform="translate(4 318)"><Wordmark /></g>
        </>
      )}
    </svg>
  );
}
