import { NextResponse } from 'next/server';
import {
  COLECCION_CARTAS,
  obtenerFirestore,
  Timestamp,
} from '@/lib/firestore';

export const dynamic = 'force-dynamic';

export interface CartaRecienteDTO {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

export async function GET() {
  try {
    const db = obtenerFirestore();
    const snapshot = await db
      .collection(COLECCION_CARTAS)
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    const cartas: CartaRecienteDTO[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      const createdAtValor = data.createdAt;
      const createdAt =
        createdAtValor instanceof Timestamp
          ? createdAtValor.toDate().toISOString()
          : typeof createdAtValor === 'string'
            ? createdAtValor
            : '';

      return {
        id: doc.id,
        nombre: typeof data.nombre === 'string' ? data.nombre : '',
        ciudad: typeof data.ciudad === 'string' ? data.ciudad : '',
        respuesta: typeof data.respuesta === 'string' ? data.respuesta : '',
        createdAt,
      };
    });

    return NextResponse.json(
      { cartas },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    console.error('Error al consultar cartas recientes en Firestore:', error);
    return NextResponse.json(
      { error: 'No se pudieron obtener las cartas recientes.' },
      { status: 500 }
    );
  }
}
