import styles from './TransisiHalaman.module.css'

export function MinMar() {
  return (
    <svg
      aria-hidden="true"
      className={styles.minmar}
      viewBox="0 0 96 96"
      stroke="#06473a"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g fill="#96d45c">
        <path d="M18 57C1 63 2 76 16 71Q23 69 26 62Z" />
        <path className={styles.siripJauh} d="M63 56C80 53 92 82 79 78Q67 75 63 56Z" />
      </g>
      <path fill="#ffebc1" d="M17 61C26 79 65 80 68 58L48 45Z" />
      <path
        stroke="#c9ae76"
        strokeWidth="1.2"
        fill="none"
        d="M25 63L29 70M47 63Q56 69 65 63M57 66L54 72"
      />
      <path fill="#009c98" d="M13 54Q20 28 43 29L55 53Q23 73 10 59Q8 56 13 54Z" />
      <path fill="#008984" d="M13 54Q20 28 43 29L46 46Q36 47 29 54Q17 59 13 54Z" />
      <path fill="none" strokeWidth="1.35" d="M19 56Q17 59 18 62M30 53Q27 58 30 62" />
      <g fill="#fffaf0" stroke="none" transform="rotate(-30 28 44)">
        <ellipse cx="28" cy="44" rx="5.4" ry="3.5" />
        <ellipse cx="35" cy="38" rx="3.4" ry="1.75" />
        <circle cx="18" cy="46" r="2" />
        <circle cx="37" cy="45" r="1.8" />
      </g>
      <g className={styles.tengadah}>
        <path
          fill="#9ce89c"
          d="M38 38C38 21 50 11 64 11C79 11 89 23 89 37C96 45 84 59 65 60C49 61 38 52 38 38Z"
        />
        <g fill="#fffaf0" stroke="none">
          <ellipse cx="59" cy="16.5" rx="3.8" ry="2.5" />
          <ellipse cx="65.5" cy="13.8" rx="2.1" ry="1.2" />
          <circle cx="66" cy="19" r="2" />
          <ellipse cx="71" cy="16" rx="2" ry="1.4" />
        </g>
        <path
          fill="#06473a"
          stroke="none"
          d="M47 28Q49 21 55 24Q51 24 47 28M76 22Q78 17 82 23Q79 21 76 22"
        />
        <g className={styles.mata} fill="#032f29" stroke="none">
          <ellipse cx="55.5" cy="38" rx="8.2" ry="8.7" />
          <ellipse cx="81.5" cy="34" rx="5.2" ry="7.6" transform="rotate(-13 81.5 34)" />
          <g fill="white">
            <path d="M55 30C47 31 46 46 56 46Q47 39 55 30" />
            <circle cx="58.5" cy="34.5" r="2.6" />
            <circle cx="56" cy="41" r="1.2" />
            <circle cx="81" cy="30.8" r="2.2" />
            <circle cx="83" cy="36.4" r="1" />
          </g>
        </g>
        <g fill="#ff884d" stroke="none">
          <ellipse cx="52" cy="49.5" rx="4.7" ry="3.4" />
          <ellipse cx="87.5" cy="43" rx="2.6" ry="3.3" />
        </g>
        <path fill="#873b43" strokeWidth="1.3" d="M66 42Q71 43 77 40C79 53 67 57 66 42Z" />
        <path fill="#ff8990" stroke="none" d="M67.4 46Q72 43 75 48Q71 55 67.4 46Z" />
      </g>
      <path
        className={styles.sirip}
        fill="#96d45c"
        d="M46 55C54 57 46 82 29 83C18 83 29 71 33 64Q40 53 46 55Z"
      />
    </svg>
  )
}
