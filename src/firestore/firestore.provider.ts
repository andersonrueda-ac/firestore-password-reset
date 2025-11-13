import * as admin from 'firebase-admin';
import { initialize } from 'fireorm';

export function initializeFirestore() {
    if (!admin.apps.length) {
        // Usa las credenciales de Google Cloud CLI
        admin.initializeApp({
            credential: admin.credential.applicationDefault()
        });
    }

    const firestore = admin.firestore();
    
    // Configuración de Firestore
    firestore.settings({
        ignoreUndefinedProperties: true
    });

    initialize(firestore);
    return firestore;
}
