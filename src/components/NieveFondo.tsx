import type { CSSProperties } from 'react';

interface Copo {
  left: string;
  size: number;
  duracion: number;
  retraso: number;
  opacidad: number;
  deriva: number;
  soloEscritorio?: boolean;
}

// Coordenadas determinísticas para evitar diferencias de hidratación y mantener
// una distribución equilibrada con menor carga en pantallas móviles.
const COPOS: Copo[] = [
  { left: '4%', size: 7, duracion: 15, retraso: -2, opacidad: 0.78, deriva: 22 },
  { left: '10%', size: 5, duracion: 19, retraso: -10, opacidad: 0.65, deriva: -18, soloEscritorio: true },
  { left: '15%', size: 8, duracion: 17, retraso: -6, opacidad: 0.72, deriva: 26 },
  { left: '21%', size: 6, duracion: 22, retraso: -14, opacidad: 0.62, deriva: -24, soloEscritorio: true },
  { left: '27%', size: 5, duracion: 18, retraso: -4, opacidad: 0.68, deriva: 16 },
  { left: '33%', size: 9, duracion: 14, retraso: -11, opacidad: 0.7, deriva: -22, soloEscritorio: true },
  { left: '38%', size: 6, duracion: 20, retraso: -7, opacidad: 0.64, deriva: 20 },
  { left: '44%', size: 7, duracion: 16, retraso: -12, opacidad: 0.68, deriva: -16, soloEscritorio: true },
  { left: '50%', size: 5, duracion: 23, retraso: -1, opacidad: 0.6, deriva: 24 },
  { left: '56%', size: 8, duracion: 15, retraso: -9, opacidad: 0.74, deriva: -26, soloEscritorio: true },
  { left: '62%', size: 6, duracion: 18, retraso: -5, opacidad: 0.66, deriva: 18 },
  { left: '68%', size: 7, duracion: 21, retraso: -16, opacidad: 0.7, deriva: -20, soloEscritorio: true },
  { left: '74%', size: 5, duracion: 17, retraso: -10, opacidad: 0.64, deriva: 22 },
  { left: '80%', size: 8, duracion: 16, retraso: -3, opacidad: 0.76, deriva: -24 },
  { left: '86%', size: 6, duracion: 20, retraso: -12, opacidad: 0.65, deriva: 20, soloEscritorio: true },
  { left: '92%', size: 7, duracion: 18, retraso: -6, opacidad: 0.72, deriva: -18 },
  { left: '7%', size: 6, duracion: 21, retraso: -15, opacidad: 0.62, deriva: 16, soloEscritorio: true },
  { left: '19%', size: 7, duracion: 19, retraso: -8, opacidad: 0.68, deriva: -22 },
  { left: '30%', size: 5, duracion: 24, retraso: -13, opacidad: 0.58, deriva: 26, soloEscritorio: true },
  { left: '42%', size: 8, duracion: 17, retraso: -1, opacidad: 0.7, deriva: -20 },
  { left: '54%', size: 6, duracion: 19, retraso: -11, opacidad: 0.64, deriva: 22, soloEscritorio: true },
  { left: '66%', size: 7, duracion: 18, retraso: -5, opacidad: 0.72, deriva: -18 },
  { left: '77%', size: 5, duracion: 22, retraso: -17, opacidad: 0.6, deriva: 20, soloEscritorio: true },
  { left: '89%', size: 6, duracion: 16, retraso: -7, opacidad: 0.68, deriva: -24 },
  { left: '95%', size: 5, duracion: 20, retraso: -12, opacidad: 0.62, deriva: -16, soloEscritorio: true },
  { left: '2%', size: 6, duracion: 19, retraso: -4, opacidad: 0.66, deriva: 18 },
];

export function NieveFondo() {
  return (
    <div
      aria-hidden="true"
      className="capa-nieve fixed inset-0 z-20 overflow-hidden pointer-events-none select-none"
    >
      {COPOS.map((copo, idx) => {
        const estilo = {
          left: copo.left,
          width: `${copo.size}px`,
          height: `${copo.size}px`,
          '--copo-duracion': `${copo.duracion}s`,
          '--copo-retraso': `${copo.retraso}s`,
          '--copo-opacidad': `${copo.opacidad}`,
          '--copo-deriva': `${copo.deriva}px`,
        } as CSSProperties;

        return (
          <span
            key={idx}
            style={estilo}
            className={`copo-nieve${copo.soloEscritorio ? ' hidden sm:block' : ''}`}
          />
        );
      })}
    </div>
  );
}
