/** Substitui firebase/auth: a demonstração não tem login nem troca de senha. */
export class EmailAuthProvider {
  static credential(email: string, password: string) { return { email, password }; }
}
export async function reauthenticateWithCredential(_user: unknown, _credential: unknown): Promise<void> {
  throw new Error('A troca de senha não existe na demonstração.');
}
export async function updatePassword(_user: unknown, _password: string): Promise<void> {
  throw new Error('A troca de senha não existe na demonstração.');
}
