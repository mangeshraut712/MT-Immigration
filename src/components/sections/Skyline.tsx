import styles from "./hero.module.css";

// Linework at the foot of the homepage, kept decorative in both reading directions.
export function Skyline() {
  return (
    <svg
      className={styles.skyline}
      viewBox="0 0 1440 150"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="windows"
          width="6"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <path d="M2 1v5" opacity=".65" />
        </pattern>
        <g id="bridge-tower">
          <path d="M0 145V25h-3v-6h6V12h8v7h13V12h8v7h13V12h8v7h6v6h-3v120Z" />
          <path d="M7 106V57Q7 44 16 38Q24 44 24 57v49M32 106V57Q32 44 40 38Q49 44 49 57v49M0 33H56M0 29H56M0 120H56M5 143v-18h17v18M34 143v-18h17v18M8 19V2l14 4H8" />
        </g>
      </defs>
      <circle cx="220" cy="100" r="48" fill="#e6b679" stroke="none" />
      <path
        d="M0 145V87h34v18h12V70h20v31h9V52h8V35h4V14h3v21h4v17h8v50h12V62h22v44h9V84h12v12h24V70h19v35h10V91h15v22h30V92h47v19h24V72h22v24h40V79h23v34h52V91h35v24h19V90h14V64h20v34h18V80h25v27h55V71h26v30h10V64h17V82h37v23h54V55h17V34h7V27h7V3h2v24h7v7h7v21h16v48h30V62h14v43h22V83h45V60h29v50h99V94h150V75h34V90h47V54h24v39h20V65h28v26h25V63h20v50h29V83h37V54h15v36h50v55Z"
        fill="url(#windows)"
        opacity=".55"
      />
      <path d="M-25 102Q180 107 302 20Q469 169 636 20Q766 110 934 100M-25 93Q167 104 246 20Q441 174 580 20Q737 104 934 88" />
      {Array.from({ length: 23 }, (_, i) => {
        const t = (i + 1) / 24;
        const x = 302 + 334 * t;
        return (
          <path
            key={x}
            d={`M${x} ${20 + 298 * t * (1 - t)}V107`}
            strokeWidth="1"
          />
        );
      })}
      <use href="#bridge-tower" x="246" />
      <use href="#bridge-tower" x="580" />
      <path d="M0 108H900M0 115H900M0 146H1440M75 73H102M75 66H102M75 59H102M175 51l10 3 9-4m-48-13 8 3 7-3m524 9 8 3 6-3" />
    </svg>
  );
}
