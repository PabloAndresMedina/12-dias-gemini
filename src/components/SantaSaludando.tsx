export function SantaSaludando() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-full bg-abeto ring-2 ring-laton-light/50 shadow-sm overflow-hidden"
    >
      <svg
        viewBox="0 0 80 80"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Estrellita decorativa sutil */}
        <circle cx="17" cy="20" r="1.4" fill="#FAF5EC" opacity="0.65" />
        <circle cx="64" cy="18" r="1.1" fill="#FAF5EC" opacity="0.55" />
        <circle cx="13" cy="36" r="1" fill="#C98A2C" opacity="0.7" />

        {/* Brazo saludando (pivote en el hombro) */}
        <g className="santa-mano">
          <path
            d="M52 50 C59 44 63 36 65 29"
            stroke="#991B1B"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Puño blanco */}
          <circle cx="65" cy="29" r="5" fill="#FFFDF9" />
          {/* Manopla dorada/verde */}
          <circle cx="66" cy="24" r="4.6" fill="#C98A2C" />
          <circle cx="61.5" cy="25.5" r="2.2" fill="#C98A2C" />
        </g>

        {/* Cuerpo / abrigo */}
        <path
          d="M16 78 C16 58 26 48 40 48 C54 48 64 58 64 78 Z"
          fill="#991B1B"
        />
        {/* Botonadura / ribete central */}
        <rect x="37" y="54" width="6" height="24" fill="#FFFDF9" opacity="0.95" />
        {/* Cinturón */}
        <rect x="20" y="64" width="40" height="6" rx="2" fill="#1F1814" />
        <rect
          x="35"
          y="63"
          width="10"
          height="8"
          rx="1.5"
          fill="#C98A2C"
          stroke="#FFFDF9"
          strokeWidth="1"
        />

        {/* Brazo izquierdo reposando */}
        <path
          d="M27 51 C21 55 18 61 19 67"
          stroke="#7F1D1D"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Rostro */}
        <circle cx="40" cy="36" r="14" fill="#F6C8B0" />
        {/* Mejillas */}
        <circle cx="32.5" cy="39" r="2.8" fill="#E59882" opacity="0.6" />
        <circle cx="47.5" cy="39" r="2.8" fill="#E59882" opacity="0.6" />
        {/* Ojos */}
        <circle cx="34.5" cy="34" r="1.8" fill="#1F1814" />
        <circle cx="45.5" cy="34" r="1.8" fill="#1F1814" />
        <circle cx="35.1" cy="33.4" r="0.6" fill="#FFFFFF" />
        <circle cx="46.1" cy="33.4" r="0.6" fill="#FFFFFF" />

        {/* Barba */}
        <path
          d="M26 38 C25 50 31 58 40 58 C49 58 55 50 54 38 C50 43 45 45 40 45 C35 45 30 43 26 38 Z"
          fill="#FFFDF9"
        />
        {/* Bigote */}
        <path
          d="M40 40 C35 38.5 31 40.5 31.5 43.5 C34.5 44 37.8 43 40 41.2 C42.2 43 45.5 44 48.5 43.5 C49 40.5 45 38.5 40 40 Z"
          fill="#FAF5EC"
          stroke="#E4D7C5"
          strokeWidth="0.6"
        />
        {/* Nariz */}
        <circle cx="40" cy="38.2" r="2.4" fill="#D97762" />

        {/* Gorro de Santa */}
        <path
          d="M24 27 C26 15 34 10 43 11 C50 12 55 17 57 24 C51 22 46 21 40 21 C34 21 28 23 24 27 Z"
          fill="#991B1B"
        />
        {/* Borde blanco del gorro */}
        <rect x="23" y="24" width="34" height="7" rx="3.5" fill="#FFFDF9" />
        {/* Pompón */}
        <circle cx="58.5" cy="23" r="4" fill="#FFFDF9" />
      </svg>
    </div>
  );
}
