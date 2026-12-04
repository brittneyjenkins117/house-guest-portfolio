type Props = { visible: boolean; returning: boolean };

/** Front-facing CRT cabinet shown only during the controller's camera push. */
export function ArcadeFrontTelevision({ visible, returning }: Props) {
  return (
    <g
      className={`arcade-front-tv ${visible ? 'is-active' : ''} ${returning ? 'is-returning' : ''}`}
      aria-hidden="true"
      pointerEvents="none"
      data-testid="arcade-front-tv"
    >
      <ellipse cx="88" cy="351" rx="54" ry="7" fill="#090706" opacity=".48" />
      <path d="M39 230 Q41 225 49 225 L128 227 Q140 228 141 237 L149 333 Q150 344 141 349 L39 345 Q29 343 29 334 L29 241 Q29 232 39 230Z" fill="#1d1917" stroke="#70604e" strokeWidth="1.4" />
      <path d="M39 234 L126 234 Q135 235 136 242 L143 331 Q144 338 137 341 L41 337 Q35 337 35 330 L34 242 Q34 236 39 234Z" fill="#332b25" stroke="#100e0d" strokeWidth="2" />
      <path d="M42 241 L124 241 Q130 242 131 248 L135 309 L46 308 L42 248 Q41 244 42 241Z" fill="#111615" stroke="#78664f" strokeWidth="2" />
      <path d="M46 246 L123 246 L127 304 L49 304Z" fill="#152331" />
      <path d="M48 249 L125 249 M49 299 L126 299" stroke="#4c6870" strokeWidth=".7" opacity=".7" />
      <g className={visible ? 'crt-cartridge-title' : undefined} fontFamily="monospace" textAnchor="middle" data-testid="television-arcade-title">
        <text x="86" y="260" fontSize="4.5" fill="#e1c96f" letterSpacing=".5">HOUSE GUEST ENTERTAINMENT</text>
        <text x="86" y="279" fontSize="11" fontWeight="bold" fill="#f3ca70">BODEGA RUN</text>
        <text x="86" y="293" fontSize="11" fill="#d88061">’98</text>
        <text x="86" y="299" fontSize="4.8" fill="#f5e6c6">GET THE BEC. CATCH THE TRAIN.</text>
      </g>
      <g className={visible ? 'crt-cartridge-static' : undefined} opacity=".45">
        <path d="M50 254 H120 M50 268 H124 M49 284 H127 M51 295 H126" stroke="#dae1cb" strokeWidth=".7" />
      </g>
      <path d="M45 319 H85 M45 323 H86" stroke="#776c5e" strokeWidth="1" strokeDasharray="1 2" />
      <circle cx="114" cy="325" r="4" fill="#171210" stroke="#7f7060" strokeWidth=".8" />
      <circle cx="127" cy="325" r="4" fill="#171210" stroke="#7f7060" strokeWidth=".8" />
      <circle cx="137" cy="334" r="2" fill="#df9949" />
      <path d="M47 341 L51 348 M129 344 L133 350" stroke="#171210" strokeWidth="3" />
    </g>
  );
}
