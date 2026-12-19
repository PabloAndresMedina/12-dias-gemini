import { FieldValue, Firestore, Timestamp } from '@google-cloud/firestore';

export const COLECCION_CARTAS = 'cartas';

const PROYECTO_GCP = process.env.GOOGLE_CLOUD_PROJECT || 'gdp-event-24mavq';

declare global {
  // eslint-disable-next-line no-var
  var __correspondenciaSantaFirestore: Firestore | undefined;
}

export function obtenerFirestore(): Firestore {
  if (!globalThis.__correspondenciaSantaFirestore) {
    globalThis.__correspondenciaSantaFirestore = new Firestore({
      projectId: PROYECTO_GCP,
    });
  }
  return globalThis.__correspondenciaSantaFirestore;
}

export { FieldValue, Timestamp };
