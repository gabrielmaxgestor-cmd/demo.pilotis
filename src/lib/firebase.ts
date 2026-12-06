/**
 * Camada de "banco" da demonstração Maxtrix.
 * Nenhum serviço externo é usado: tudo roda em memória no navegador.
 */
import { Firestore } from '../demo/firestore';

export const db = new Firestore();

export const DEMO_USER = {
  uid: 'demo',
  email: 'demo@maxtrix.com.br',
  emailVerified: true,
  metadata: { lastSignInTime: 'demo' },
  getIdToken: async (_forceRefresh?: boolean) => 'demo-token',
  reload: async () => undefined,
  app: {},
};

export const auth = { currentUser: DEMO_USER, app: {} };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  console.error('Erro na demonstração:', operationType, path, error);
  throw error instanceof Error ? error : new Error(String(error));
}
