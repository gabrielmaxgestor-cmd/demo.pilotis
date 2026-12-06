/** Na demonstração há uma única sessão fictícia, sempre no papel de sócio. */
import type { ActorRole } from '../types/pilotis';

export function companyRole(_email?: string | null): ActorRole | null { return 'Sócio'; }
export function companyOwner(identity: { uid: string }) { return identity.uid; }
