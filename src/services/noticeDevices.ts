import type { ActorRole } from '../types/pilotis';

export function isNoticeDeviceEnabled() { return false; }

export async function setNoticeDevice(_enabled: boolean, _actor: ActorRole) {
  throw new Error('Notificações no celular não estão ativas na demonstração.');
}
