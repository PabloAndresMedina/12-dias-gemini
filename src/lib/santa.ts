import { randomUUID } from 'crypto';

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RespuestaSanta {
  id: string;
  saludo: string;
  cuerpo: string;
  despedida: string;
  firma: string;
  sello: string;
  fechaRespuesta: string;
}

export interface CartaGuardada {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: RespuestaSanta;
  imagenFondo?: string;
  creadaEn: string;
}

export const LIMITE_CARTA = 500;
export const LIMITE_NOMBRE = 80;
export const LIMITE_CIUDAD = 80;
const MAX_CARTAS_EN_MEMORIA = 50;

interface PlantillaSanta {
  sello: string;
  saludo: (nombre: string) => string;
  cuerpo: (datos: CartaInput) => string;
  despedida: string;
  firma: string;
}

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  {
    sello: 'Taller Central · Polo Norte',
    saludo: (nombre) => `¡Ho, ho, ho! Querido/a ${nombre}:`,
    cuerpo: ({ nombre, ciudad }) =>
      `Muchas gracias por enviarme tu carta desde ${ciudad}. Los elfos de la oficina postal la recibieron con una enorme sonrisa y la colgaron junto a la chimenea del taller mientras preparan los juguetes de este año. Ya marqué tu ruta en el mapa del trineo y Rodolfo está practicando sus vuelos nocturnos para que la magia llegue brillante a tu hogar. ¡Gracias por compartir tu espíritu navideño, ${nombre}!`,
    despedida: 'Con un abrazo abrigado desde la nieve,',
    firma: 'Santa Claus, Polo Norte',
  },
  {
    sello: 'Estafeta Ártica · Expreso del Trineo',
    saludo: (nombre) => `¡Saludos cálidos, ${nombre}!`,
    cuerpo: ({ ciudad }) =>
      `Qué alegría leer tu mensaje llegado desde ${ciudad}. Entre tazas de chocolate caliente y villancicos, los elfos y yo leímos tus palabras con mucho cariño y guardamos tu carta en el gran cofre de los deseos. El trineo ya está recién pulido y Rodolfo lleva su nariz más luminosa que nunca, listo para iluminar el camino en Nochebuena. ¡Gracias por escribirme y mantener viva la ilusión!`,
    despedida: 'Deseándote una Navidad llena de luz y paz,',
    firma: 'Santa Claus, Polo Norte',
  },
  {
    sello: 'Oficina de Deseos · Polo Norte',
    saludo: (nombre) => `¡Hola, ${nombre}, desde el Polo Norte!`,
    cuerpo: ({ nombre, ciudad }) =>
      `Tu carta cruzó las nubes desde ${ciudad} y aterrizó sana y salva en nuestro buzón rojo. ¡Muchas gracias por tomarte el tiempo de escribirme! En cuanto los elfos terminaron de envolver unos libros y trenes de madera, me ayudaron a anotar tu nombre en la lista especial de esta Navidad. Rodolfo y los demás renos envían un saludo alegre mientras se preparan para una gran noche de entrega, ${nombre}.`,
    despedida: 'Con cariño y polvo de estrellas,',
    firma: 'Santa Claus, Polo Norte',
  },
  {
    sello: 'Correo Aéreo de los Renos',
    saludo: (nombre) => `¡Querido/a ${nombre}!`,
    cuerpo: ({ ciudad }) =>
      `Recibí tu hermosa carta desde ${ciudad} justo cuando regresábamos de probar los campanos nuevos del trineo. Agradezco de corazón cada palabra que me escribiste; mensajes así llenan de calor todo el Polo Norte incluso en las noches más frías. Los elfos se han puesto manos a la obra en el taller con muchísima ilusión para que esta temporada sea inolvidable para ti y los tuyos.`,
    despedida: 'Que no falten las risas ni los buenos momentos,',
    firma: 'Santa Claus, Polo Norte',
  },
  {
    sello: 'Sello Oficial · Cabaña de Santa',
    saludo: (nombre) => `¡Feliz Navidad anticipada, ${nombre}!`,
    cuerpo: ({ nombre, ciudad }) =>
      `¡Qué sorpresa tan grata recibir correspondencia desde ${ciudad}! Muchas gracias por tu carta: los elfos del archivo mágico ya la sellaron con lacre dorado y Rodolfo no paró de mover la cola al escuchar tu nombre. El trineo está cargado de buenos deseos y listo para partir rumbo a tu cielo. Nunca dejes de creer en la bondad y en los pequeños milagros de cada día, ${nombre}.`,
    despedida: 'Hasta la mágica noche del 24,',
    firma: 'Santa Claus, Polo Norte',
  },
];

let indicePlantilla = 0;

function obtenerIndiceDeterminista(texto: string): number {
  let hash = 0;
  for (let i = 0; i < texto.length; i += 1) {
    hash = (hash * 31 + texto.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Genera una respuesta cálida y festiva de Santa usando plantillas locales.
 *
 * Punto de extensión: para integrar un modelo de IA más adelante (p. ej. Gemini),
 * basta con reemplazar el cuerpo de esta función (y convertirla en `async` si es necesario)
 * manteniendo el contrato de entrada `CartaInput` y salida `RespuestaSanta`.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): RespuestaSanta {
  const semilla = obtenerIndiceDeterminista(`${nombre}|${ciudad}|${carta}`);
  const plantilla = PLANTILLAS_SANTA[(semilla + indicePlantilla) % PLANTILLAS_SANTA.length];
  indicePlantilla = (indicePlantilla + 1) % PLANTILLAS_SANTA.length;

  return {
    id: randomUUID(),
    saludo: plantilla.saludo(nombre),
    cuerpo: plantilla.cuerpo({ nombre, ciudad, carta }),
    despedida: plantilla.despedida,
    firma: plantilla.firma,
    sello: plantilla.sello,
    fechaRespuesta: new Date().toISOString(),
  };
}

// Almacén en memoria del servidor (persiste entre hot-reloads en desarrollo).
declare global {
  // eslint-disable-next-line no-var
  var __correspondenciaSantaCartas: CartaGuardada[] | undefined;
}

function crearCartaEjemplo(): CartaGuardada {
  const input: CartaInput = {
    nombre: 'Sofía Mendoza',
    ciudad: 'Ciudad de México',
    carta:
      'Querido Santa, este año quiero pedir mucha salud para mi abuela y una tarde de chocolate caliente con toda mi familia. ¡Saludos a Rodolfo y a los elfos!',
  };
  const fechaEjemplo = new Date(Date.now() - 1000 * 60 * 35).toISOString();
  const respuesta = generarRespuesta(input);

  return {
    id: 'ejemplo-sofia-001',
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta: {
      ...respuesta,
      fechaRespuesta: fechaEjemplo,
    },
    creadaEn: fechaEjemplo,
  };
}

function obtenerAlmacen(): CartaGuardada[] {
  if (!globalThis.__correspondenciaSantaCartas) {
    globalThis.__correspondenciaSantaCartas = [crearCartaEjemplo()];
  }
  return globalThis.__correspondenciaSantaCartas;
}

export function guardarCarta(
  input: CartaInput,
  respuestaPersonalizada?: string
): CartaGuardada {
  const ahora = new Date().toISOString();
  const respuesta = generarRespuesta(input);
  if (respuestaPersonalizada) {
    respuesta.cuerpo = respuestaPersonalizada;
  }
  const nuevaCarta: CartaGuardada = {
    id: randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    creadaEn: ahora,
  };

  const almacen = obtenerAlmacen();
  almacen.unshift(nuevaCarta);

  if (almacen.length > MAX_CARTAS_EN_MEMORIA) {
    almacen.length = MAX_CARTAS_EN_MEMORIA;
  }

  return nuevaCarta;
}

export function obtenerCartasRecientes(limite = 20): CartaGuardada[] {
  const almacen = obtenerAlmacen();
  return almacen.slice(0, limite);
}
