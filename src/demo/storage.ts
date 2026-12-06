/** Substitui firebase/storage: anexos pesados não existem na demonstração. */
export const getStorage = (..._args: unknown[]) => ({});
export const ref = (_storage: unknown, path: string) => ({ fullPath: path });
export async function uploadBytes(..._args: unknown[]): Promise<never> { throw new Error('Envio de arquivos indisponível na demonstração.'); }
export async function getBlob(..._args: unknown[]): Promise<never> { throw new Error('Arquivos indisponíveis na demonstração.'); }
