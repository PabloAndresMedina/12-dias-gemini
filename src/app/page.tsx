'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { SantaSaludando } from '@/components/SantaSaludando';

interface RespuestaSanta {
  id: string;
  saludo: string;
  cuerpo: string;
  despedida: string;
  firma: string;
  sello: string;
  fechaRespuesta: string;
}

interface CartaGuardada {
  id: string;
  nombre: string;
  ciudad: string;
  carta?: string;
  respuesta: RespuestaSanta;
  imagenFondo?: string;
  creadaEn: string;
}

interface CartaRecienteItem {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

type PestanaActiva = 'postal' | 'recientes';

const LIMITE_CARTA = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: 'Paz para mi familia',
    texto:
      'Querido Santa, este año quiero pedir mucha salud, paz y momentos felices junto a mi familia. Gracias por traer tanta ilusión cada diciembre.',
  },
  {
    etiqueta: 'Un regalo creativo',
    texto:
      'Hola Santa, me encantaría recibir un kit para pintar y crear cosas nuevas con mis manos. Prometo compartir mis creaciones con todos en casa.',
  },
  {
    etiqueta: 'Un libro mágico',
    texto:
      'Querido Santa, este año deseo un libro lleno de aventuras para leer junto a una taza de chocolate caliente. ¡Saludos a Rodolfo y a los elfos!',
  },
  {
    etiqueta: 'Solo agradecer',
    texto:
      'Querido Santa, hoy no te escribo para pedir un juguete, sino para darte las gracias a ti, a los elfos y a Rodolfo por llenar el mundo de alegría.',
  },
];

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function renderizarTextoConNegritas(texto: string) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g);
  return partes.map((parte, indice) => {
    if (parte.startsWith('**') && parte.endsWith('**') && parte.length > 4) {
      return (
        <strong key={indice} className="font-bold text-tinta">
          {parte.slice(2, -2)}
        </strong>
      );
    }
    return parte;
  });
}

export default function HomePage() {
  const [nombre, setNombre] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [carta, setCarta] = useState('');

  const [pestana, setPestana] = useState<PestanaActiva>('postal');
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [cartaActiva, setCartaActiva] = useState<CartaGuardada | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRecienteItem[]>([]);

  const cargarCartasRecientes = useCallback(async () => {
    try {
      const res = await fetch('/api/cartas', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRecienteItem[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en la carga inicial; el usuario aún puede enviar su carta.
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  const manejarSugerencia = (texto: string) => {
    setCarta(texto.slice(0, LIMITE_CARTA));
    setErroresCampo((prev) => {
      if (!prev.carta) return prev;
      const siguiente = { ...prev };
      delete siguiente.carta;
      return siguiente;
    });
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorGeneral(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();
    const nuevosErrores: Record<string, string> = {};

    if (!nombreLimpio) nuevosErrores.nombre = 'Por favor escribe tu nombre.';
    if (!ciudadLimpia) nuevosErrores.ciudad = 'Por favor escribe tu ciudad.';
    if (!cartaLimpia) {
      nuevosErrores.carta = 'Por favor escribe tu carta para Santa.';
    } else if (cartaLimpia.length > LIMITE_CARTA) {
      nuevosErrores.carta = `Tu carta no puede superar los ${LIMITE_CARTA} caracteres.`;
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErroresCampo(nuevosErrores);
      return;
    }

    setErroresCampo({});
    setEnviando(true);
    setPestana('postal');

    try {
      const res = await fetch('/api/carta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        imagenFondo?: string;
        carta?: CartaGuardada;
        error?: string;
        errores?: Record<string, string>;
      };

      if (!res.ok) {
        if (data.errores) setErroresCampo(data.errores);
        setErrorGeneral(
          data.error ?? 'No pudimos entregar tu carta. Inténtalo de nuevo.'
        );
        return;
      }

      if (data.carta || typeof data.respuesta === 'string') {
        const textoRespuesta =
          typeof data.respuesta === 'string'
            ? data.respuesta
            : data.carta!.respuesta.cuerpo;
        const imagenFondo =
          typeof data.imagenFondo === 'string'
            ? data.imagenFondo
            : data.carta?.imagenFondo;
        const cartaParaMostrar: CartaGuardada = data.carta
          ? {
              ...data.carta,
              imagenFondo,
              respuesta: {
                ...data.carta.respuesta,
                cuerpo: textoRespuesta,
              },
            }
          : {
              id: `carta-${Date.now()}`,
              nombre: nombreLimpio,
              ciudad: ciudadLimpia,
              carta: cartaLimpia,
              imagenFondo,
              creadaEn: new Date().toISOString(),
              respuesta: {
                id: `resp-${Date.now()}`,
                saludo: `¡Ho, ho, ho! Querido/a ${nombreLimpio}:`,
                cuerpo: textoRespuesta,
                despedida: 'Con un abrazo abrigado desde la nieve,',
                firma: 'Santa Claus, Polo Norte',
                sello: 'Taller Central · Polo Norte',
                fechaRespuesta: new Date().toISOString(),
              },
            };

        const nuevaReciente: CartaRecienteItem = {
          id: cartaParaMostrar.id,
          nombre: cartaParaMostrar.nombre,
          ciudad: cartaParaMostrar.ciudad,
          respuesta: textoRespuesta,
          createdAt: cartaParaMostrar.creadaEn,
        };

        setCartaActiva(cartaParaMostrar);
        setCartasRecientes((prev) => [nuevaReciente, ...prev].slice(0, 20));
        setCarta('');
      }
    } catch {
      setErrorGeneral(
        'Ocurrió un problema de conexión con el Polo Norte. Inténtalo nuevamente.'
      );
    } finally {
      setEnviando(false);
    }
  };

  const abrirCartaDesdeLista = (seleccionada: CartaRecienteItem) => {
    setCartaActiva({
      id: seleccionada.id,
      nombre: seleccionada.nombre,
      ciudad: seleccionada.ciudad,
      creadaEn: seleccionada.createdAt,
      respuesta: {
        id: seleccionada.id,
        saludo: `¡Ho, ho, ho! Querido/a ${seleccionada.nombre}:`,
        cuerpo: seleccionada.respuesta,
        despedida: 'Con un abrazo abrigado desde la nieve,',
        firma: 'Santa Claus, Polo Norte',
        sello: 'Taller Central · Polo Norte',
        fechaRespuesta: seleccionada.createdAt,
      },
    });
    setPestana('postal');
  };

  const caracteresRestantes = LIMITE_CARTA - carta.length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Encabezado principal */}
      <header className="border-b border-laton/25 bg-lino-card/95 backdrop-blur-sm shadow-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start sm:items-center gap-4">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-arandano text-white shadow-sm ring-2 ring-laton-light/40"
              >
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-laton">
                  Estafeta Oficial del Polo Norte
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-tinta">
                  La Correspondencia de Santa
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <SantaSaludando />
              <div className="inline-flex items-center gap-2 rounded-full border border-abeto/20 bg-abeto-soft px-3.5 py-1.5 text-xs font-semibold text-abeto">
                <span className="h-2 w-2 rounded-full bg-abeto" aria-hidden="true" />
                Buzón abierto las 24 h
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido en dos paneles */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="lg:col-span-5 rounded-2xl border border-laton/25 bg-lino-card shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] overflow-hidden"
          >
            <div className="h-2 borde-correo-aereo" aria-hidden="true" />

            <div className="p-6 sm:p-7">
              <div className="mb-6">
                <h2
                  id="titulo-formulario"
                  className="font-serif text-xl sm:text-2xl font-semibold text-tinta"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-1.5 text-sm text-tinta-muted leading-relaxed">
                  Cuéntale a Santa tu deseo de este año. Los elfos se encargarán
                  de entregársela y traerte una postal de vuelta.
                </p>
              </div>

              <form onSubmit={manejarEnvio} noValidate className="space-y-5">
                {/* Tu nombre */}
                <div>
                  <label
                    htmlFor="nombre"
                    className="block text-sm font-semibold text-tinta mb-1.5"
                  >
                    Tu nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    value={nombre}
                    onChange={(e) => {
                      setNombre(e.target.value);
                      if (erroresCampo.nombre) {
                        setErroresCampo((prev) => ({ ...prev, nombre: '' }));
                      }
                    }}
                    placeholder="Ej. Mateo López"
                    className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-tinta placeholder:text-tinta-muted/60 transition focus:outline-none focus:ring-2 focus:ring-arandano/30 ${
                      erroresCampo.nombre
                        ? 'border-arandano ring-1 ring-arandano/30'
                        : 'border-lino-border focus:border-arandano'
                    }`}
                  />
                  {erroresCampo.nombre && (
                    <p className="mt-1.5 text-xs font-medium text-arandano">
                      {erroresCampo.nombre}
                    </p>
                  )}
                </div>

                {/* Tu ciudad */}
                <div>
                  <label
                    htmlFor="ciudad"
                    className="block text-sm font-semibold text-tinta mb-1.5"
                  >
                    Tu ciudad
                  </label>
                  <input
                    id="ciudad"
                    name="ciudad"
                    type="text"
                    autoComplete="address-level2"
                    maxLength={80}
                    value={ciudad}
                    onChange={(e) => {
                      setCiudad(e.target.value);
                      if (erroresCampo.ciudad) {
                        setErroresCampo((prev) => ({ ...prev, ciudad: '' }));
                      }
                    }}
                    placeholder="Ej. Bogotá, Madrid, Lima..."
                    className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-tinta placeholder:text-tinta-muted/60 transition focus:outline-none focus:ring-2 focus:ring-arandano/30 ${
                      erroresCampo.ciudad
                        ? 'border-arandano ring-1 ring-arandano/30'
                        : 'border-lino-border focus:border-arandano'
                    }`}
                  />
                  {erroresCampo.ciudad && (
                    <p className="mt-1.5 text-xs font-medium text-arandano">
                      {erroresCampo.ciudad}
                    </p>
                  )}
                </div>

                {/* Tu carta para Santa */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="carta"
                      className="block text-sm font-semibold text-tinta"
                    >
                      Tu carta para Santa
                    </label>
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        caracteresRestantes <= 40
                          ? 'text-arandano'
                          : 'text-tinta-muted'
                      }`}
                    >
                      {carta.length}/{LIMITE_CARTA}
                    </span>
                  </div>

                  {/* Chips de sugerencias rápidas */}
                  <div
                    className="flex flex-wrap gap-2 mb-3"
                    role="group"
                    aria-label="Sugerencias rápidas para tu carta"
                  >
                    {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                      <button
                        key={sugerencia.etiqueta}
                        type="button"
                        onClick={() => manejarSugerencia(sugerencia.texto)}
                        className="rounded-full border border-laton/30 bg-laton-soft px-3 py-1 text-xs font-medium text-tinta transition hover:border-laton hover:bg-laton/15 focus:outline-none focus:ring-2 focus:ring-laton/40"
                      >
                        + {sugerencia.etiqueta}
                      </button>
                    ))}
                  </div>

                  <textarea
                    id="carta"
                    name="carta"
                    rows={3}
                    maxLength={LIMITE_CARTA}
                    value={carta}
                    onChange={(e) => {
                      setCarta(e.target.value);
                      if (erroresCampo.carta) {
                        setErroresCampo((prev) => ({ ...prev, carta: '' }));
                      }
                    }}
                    placeholder="Querido Santa, este año me gustaría pedir..."
                    className={`w-full resize-none rounded-xl border bg-white px-4 py-3 text-sm leading-relaxed text-tinta placeholder:text-tinta-muted/60 transition focus:outline-none focus:ring-2 focus:ring-arandano/30 ${
                      erroresCampo.carta
                        ? 'border-arandano ring-1 ring-arandano/30'
                        : 'border-lino-border focus:border-arandano'
                    }`}
                  />
                  {erroresCampo.carta && (
                    <p className="mt-1.5 text-xs font-medium text-arandano">
                      {erroresCampo.carta}
                    </p>
                  )}
                </div>

                {errorGeneral && (
                  <div
                    role="alert"
                    className="rounded-xl border border-arandano/30 bg-arandano-soft px-4 py-3 text-sm text-arandano"
                  >
                    {errorGeneral}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-arandano px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-arandano-hover focus:outline-none focus:ring-2 focus:ring-arandano focus:ring-offset-2 focus:ring-offset-lino-card disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {enviando ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      />
                      Los elfos están entregando tu carta...
                    </>
                  ) : (
                    <>
                      Enviar carta al Polo Norte
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="lg:col-span-7 rounded-2xl border border-laton-light/35 ring-1 ring-white/10 bg-abeto shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            {/* Barra superior del buzón con pestañas */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 pt-5 pb-4 border-b border-white/15">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-laton-light">
                  Buzón Postal Navideño
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Secciones del buzón"
                className="inline-flex rounded-xl bg-black/25 p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={pestana === 'postal'}
                  onClick={() => setPestana('postal')}
                  className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-laton-light ${
                    pestana === 'postal'
                      ? 'bg-lino-card text-tinta shadow-sm'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={pestana === 'recientes'}
                  onClick={() => {
                    setPestana('recientes');
                    cargarCartasRecientes();
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-laton-light ${
                    pestana === 'recientes'
                      ? 'bg-lino-card text-tinta shadow-sm'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  Cartas recientes
                  <span
                    className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      pestana === 'recientes'
                        ? 'bg-abeto text-white'
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Cuerpo del buzón */}
            <div className="p-5 sm:p-7">
              {pestana === 'postal' ? (
                enviando ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-lino-border bg-lino-card px-6 py-16 text-center shadow-inner">
                    <div
                      aria-hidden="true"
                      className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-laton bg-laton-soft text-arandano animate-pulse"
                    >
                      <svg
                        className="h-8 w-8"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m22 2-7 20-4-9-9-4Z" />
                        <path d="M22 2 11 13" />
                      </svg>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-tinta">
                      Los elfos están entregando tu carta...
                    </h3>
                    <p className="mt-2 max-w-sm text-sm text-tinta-muted">
                      Cruzando el cielo nevado rumbo al taller del Polo Norte.
                      Santa preparará tu postal en un instante.
                    </p>
                  </div>
                ) : cartaActiva ? (
                  <article className="postal-sello shadow-card">
                    <div className="relative overflow-hidden bg-lino-card border border-dashed border-laton/40 p-6 sm:p-8">
                      {cartaActiva.imagenFondo ? (
                        <>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35"
                            style={{
                              backgroundImage: `url(${cartaActiva.imagenFondo})`,
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-lino-card/75 via-lino-card/65 to-lino-card/85"
                          />
                        </>
                      ) : null}

                      <div className="relative z-10">
                        {/* Cabecera de la postal */}
                      <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-dashed border-lino-border pb-5">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-laton">
                            Correo Aéreo · {cartaActiva.respuesta.sello}
                          </p>
                          <p className="mt-1 text-sm text-tinta-muted">
                            Para{' '}
                            <span className="font-semibold text-tinta">
                              {cartaActiva.nombre}
                            </span>{' '}
                            en{' '}
                            <span className="font-semibold text-tinta">
                              {cartaActiva.ciudad}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-tinta-muted/80">
                            {formatearFecha(cartaActiva.respuesta.fechaRespuesta)}
                          </p>
                        </div>

                        {/* Sello postal */}
                        <div className="self-start shrink-0 rounded-sm border-2 border-dashed border-laton bg-laton-soft px-3.5 py-2.5 text-center rotate-1 shadow-sm">
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-arandano">
                            Polo Norte
                          </p>
                          <p className="font-serif text-lg font-bold leading-none text-tinta mt-0.5">
                            25 DIC
                          </p>
                          <p className="text-[9px] font-semibold uppercase tracking-widest text-laton mt-1">
                            Franquicia Real
                          </p>
                        </div>
                      </div>

                      {/* Contenido manuscrito de la respuesta de Santa */}
                      <div className="mt-6 space-y-4">
                        <h3 className="font-hand text-3xl sm:text-[2.1rem] font-bold leading-tight text-arandano">
                          {cartaActiva.respuesta.saludo}
                        </h3>
                        <p className="font-hand text-[1.4rem] sm:text-[1.55rem] font-medium leading-[1.45] text-tinta whitespace-pre-line">
                          {renderizarTextoConNegritas(
                            cartaActiva.respuesta.cuerpo
                          )}
                        </p>
                        <div className="pt-3">
                          <p className="font-hand text-xl sm:text-2xl font-medium text-tinta-muted">
                            {cartaActiva.respuesta.despedida}
                          </p>
                          <p className="font-hand text-3xl sm:text-4xl font-bold text-abeto mt-1">
                            Santa Claus, Polo Norte
                          </p>
                        </div>
                      </div>

                        {/* Resumen de la carta enviada */}
                        {cartaActiva.carta ? (
                          <div className="mt-7 rounded-xl border border-lino-border bg-lino-soft/75 backdrop-blur-[2px] px-4 py-3.5">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-tinta-muted">
                              Tu carta recibida
                            </p>
                            <p className="mt-1.5 text-sm italic text-tinta leading-relaxed">
                              &ldquo;{cartaActiva.carta}&rdquo;
                            </p>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-lino-border/90 bg-lino-card px-6 py-16 text-center">
                    <div
                      aria-hidden="true"
                      className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-laton-soft text-laton border border-laton/30"
                    >
                      <svg
                        className="h-7 w-7"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <path d="m22 6-10 7L2 6" />
                      </svg>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-tinta">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-tinta-muted leading-relaxed">
                      Escribe tu carta en el panel de la izquierda y presiona{' '}
                      <strong className="font-semibold text-tinta">
                        &ldquo;Enviar carta al Polo Norte&rdquo;
                      </strong>
                      . También puedes abrir una en la pestaña{' '}
                      <button
                        type="button"
                        onClick={() => setPestana('recientes')}
                        className="font-semibold text-arandano underline underline-offset-2 hover:text-arandano-hover"
                      >
                        Cartas recientes
                      </button>
                      .
                    </p>
                  </div>
                )
              ) : (
                /* Pestaña: Cartas recientes */
                <div className="space-y-3">
                  {cargandoRecientes ? (
                    <div className="rounded-2xl border border-lino-border bg-lino-card px-6 py-12 text-center text-sm text-tinta-muted">
                      Consultando el buzón del Polo Norte...
                    </div>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-lino-border bg-lino-card px-6 py-12 text-center">
                      <p className="font-serif text-lg font-semibold text-tinta">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1 text-sm text-tinta-muted">
                        ¡Sé el primero en enviar una carta a Santa!
                      </p>
                    </div>
                  ) : (
                    cartasRecientes.map((item) => {
                      const estaSeleccionada = cartaActiva?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => abrirCartaDesdeLista(item)}
                          className={`w-full text-left rounded-xl border bg-lino-card p-4 sm:p-5 transition hover:border-laton hover:shadow-md focus:outline-none focus:ring-2 focus:ring-laton-light ${
                            estaSeleccionada
                              ? 'border-laton ring-2 ring-laton-light/50'
                              : 'border-lino-border'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-serif text-base sm:text-lg font-semibold text-tinta truncate">
                                {item.nombre}
                              </span>
                              <span className="rounded-full bg-laton-soft px-2.5 py-0.5 text-xs font-medium text-laton border border-laton/20">
                                {item.ciudad}
                              </span>
                            </div>
                            <span className="text-xs text-tinta-muted tabular-nums">
                              {formatearFecha(item.createdAt)}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-tinta-muted line-clamp-2 leading-relaxed">
                            {renderizarTextoConNegritas(item.respuesta)}
                          </p>
                          <p className="mt-2.5 text-xs font-semibold text-arandano">
                            Ver postal de Santa →
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Pie de página */}
      <footer className="border-t border-laton/25 bg-lino-card/95 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-tinta-muted">
          <p>
            La Correspondencia de Santa · Las cartas se guardan temporalmente
            en memoria del servidor.
          </p>
          <p className="font-medium text-abeto">
            Listo para Google Cloud Run
          </p>
        </div>
      </footer>
    </div>
  );
}
