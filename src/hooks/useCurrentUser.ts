import { useCallback } from 'react';
import { DEMO_USER } from '../lib/firebase';
import { resetDemoData } from '../demo/firestore';

export type AuthIssue = 'unauthorized_email' | 'email_not_verified' | null;
export type VerificationEmailResult = 'sent' | 'already-verified';

export interface CurrentUserState {
  user: typeof DEMO_USER | null;
  loading: boolean;
  isAuthorized: boolean;
  authIssue: AuthIssue;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<VerificationEmailResult>;
  reloadUser: () => Promise<boolean>;
}

/** Na demonstração há sempre uma sessão fictícia ativa. "Sair" restaura os dados de exemplo. */
export function useCurrentUser(): CurrentUserState {
  const logout = useCallback(async () => { resetDemoData(); }, []);
  return {
    user: DEMO_USER,
    loading: false,
    isAuthorized: true,
    authIssue: null,
    logout,
    resendVerificationEmail: async () => 'already-verified',
    reloadUser: async () => true,
  };
}
