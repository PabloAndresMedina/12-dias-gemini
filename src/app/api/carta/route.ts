import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import {
  COLECCION_CARTAS,
  FieldValue,
  obtenerFirestore,
} from '@/lib/firestore';
import {
  guardarCarta,
  LIMITE_CARTA,
  LIMITE_CIUDAD,
  LIMITE_NOMBRE,
  obtenerCartasRecientes,
} from '@/lib/santa';

const MODELO_GEMINI = 'gemini-3.8-flash';
const MODELO_IMAGEN = 'gemini-2.5-flash-image';
const PROYECTO_GCP = process.env.GOOGLE_CLOUD_PROJECT || 'gdp-event-24mavq';
const UBICACION_VERTEX = 'global';

const ai = new GoogleGenAI({
  vertexai: true,
  project: PROYECTO_GCP,
  location: UBICACION_VERTEX,
});

export const dynamic = 'force-dynamic';

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json(
    { cartas },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'El cuerpo de la solicitud no es un JSON válido.' },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { error: 'Debes enviar nombre, ciudad y carta.' },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const nombre = typeof raw.nombre === 'string' ? raw.nombre.trim() : '';
  const ciudad = typeof raw.ciudad === 'string' ? raw.ciudad.trim() : '';
  const carta = typeof raw.carta === 'string' ? raw.carta.trim() : '';

  const errores: Record<string, string> = {};

  if (!nombre) {
    errores.nombre = 'Por favor escribe tu nombre.';
  } else if (nombre.length > LIMITE_NOMBRE) {
    errores.nombre = `Tu nombre no puede superar los ${LIMITE_NOMBRE} caracteres.`;
  }

  if (!ciudad) {
    errores.ciudad = 'Por favor escribe tu ciudad.';
  } else if (ciudad.length > LIMITE_CIUDAD) {
    errores.ciudad = `Tu ciudad no puede superar los ${LIMITE_CIUDAD} caracteres.`;
  }

  if (!carta) {
    errores.carta = 'Por favor escribe tu carta para Santa.';
  } else if (carta.length > LIMITE_CARTA) {
    errores.carta = `Tu carta no puede superar los ${LIMITE_CARTA} caracteres.`;
  }

  if (Object.keys(errores).length > 0) {
    return NextResponse.json(
      {
        error: 'Revisa los campos de tu carta antes de enviarla.',
        errores,
      },
      { status: 400 }
    );
  }

  try {
    const prompt = [
      `Eres Santa Claus respondiendo desde tu taller en el Polo Norte.`,
      `Responde en español, con tono cálido, mágico, cercano y navideño, en 1 o 2 párrafos breves (máximo 150 palabras).`,
      `Menciona a ${nombre}, su ciudad (${ciudad}) y responde específicamente a lo que escribió en su carta.`,
      `Incluye de forma natural una frase motivacional célebre de algún personaje histórico positivo (con su autor) que se relacione con el deseo, sentimiento o tema de la carta, y resáltala en negritas usando doble asterisco (**frase — Autor**).`,
      `No incluyas saludo inicial ni firma final, solo el cuerpo de la respuesta.`,
      ``,
      `Nombre: ${nombre}`,
      `Ciudad: ${ciudad}`,
      `Carta: ${carta}`,
    ].join('\n');

    const promptImagen = [
      `Ilustración artística emotiva, cálida y conmovedora en acuarela suave de cuento navideño clásico, sin texto, sin letras ni palabras.`,
      `Escena tierna, nostálgica y esperanzadora con luz dorada de velas o chimenea, inspirada en este mensaje navideño desde ${ciudad}:`,
      carta,
    ].join(' ');

    const [resultadoTexto, resultadoImagen] = await Promise.allSettled([
      ai.models.generateContent({
        model: MODELO_GEMINI,
        contents: prompt,
      }),
      ai.models.generateContent({
        model: MODELO_IMAGEN,
        contents: promptImagen,
        config: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: '4:3',
          },
        },
      }),
    ]);

    if (resultadoTexto.status === 'rejected') {
      throw resultadoTexto.reason;
    }

    const respuesta = resultadoTexto.value.text?.trim();
    if (!respuesta) {
      return NextResponse.json(
        { error: 'Santa no pudo escribir su respuesta en este momento. Inténtalo de nuevo.' },
        { status: 502 }
      );
    }

    let imagenFondo: string | undefined;
    if (resultadoImagen.status === 'fulfilled') {
      const partes = resultadoImagen.value.candidates?.[0]?.content?.parts ?? [];
      const parteImagen = partes.find((p) => p.inlineData?.data);
      if (parteImagen?.inlineData?.data) {
        const mime = parteImagen.inlineData.mimeType || 'image/png';
        imagenFondo = `data:${mime};base64,${parteImagen.inlineData.data}`;
      }
    } else {
      console.error(
        'Error al generar imagen de fondo con Gemini Image (se mostrará la postal sin fondo personalizado):',
        resultadoImagen.reason
      );
    }

    const cartaGuardada = guardarCarta({ nombre, ciudad, carta }, respuesta);
    if (imagenFondo) {
      cartaGuardada.imagenFondo = imagenFondo;
    }

    try {
      const db = obtenerFirestore();
      const docRef = await db.collection(COLECCION_CARTAS).add({
        nombre,
        ciudad,
        carta,
        respuesta,
        createdAt: FieldValue.serverTimestamp(),
      });
      cartaGuardada.id = docRef.id;
    } catch (firestoreError) {
      console.error(
        'Error al guardar la carta en Firestore (la respuesta de Santa se mostrará igual):',
        firestoreError
      );
    }

    return NextResponse.json(
      {
        respuesta,
        imagenFondo,
        carta: cartaGuardada,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al generar respuesta de Santa con Vertex AI:', error);
    return NextResponse.json(
      { error: 'Ocurrió un error al conectar con el taller de Santa en Vertex AI.' },
      { status: 502 }
    );
  }
}
