/**
 * Emulador de Firestore 100% em memória, usado pela demonstração da Maxtrix.
 *
 * Implementa o subconjunto da API `firebase/firestore` que o sistema utiliza
 * (documentos, coleções, consultas, onSnapshot, transações e lotes), de modo que
 * toda a lógica de negócio original continua funcionando, sem banco de dados e
 * sem nenhuma conexão externa. Os dados vivem apenas na aba do navegador.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export type DocumentData = { [field: string]: any };
export type Unsubscribe = () => void;
export interface FirestoreError extends Error { code?: string }

/* ------------------------------------------------------------------ valores */

export class Timestamp {
  constructor(public readonly seconds: number, public readonly nanoseconds: number) {}
  static now() { return Timestamp.fromMillis(Date.now()); }
  static fromMillis(ms: number) { return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6); }
  static fromDate(date: Date) { return Timestamp.fromMillis(date.getTime()); }
  toMillis() { return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6); }
  toDate() { return new Date(this.toMillis()); }
  isEqual(other: Timestamp) { return other.seconds === this.seconds && other.nanoseconds === this.nanoseconds; }
  valueOf() { return String(this.toMillis()); }
}

export class Bytes {
  private constructor(private readonly bytes: Uint8Array) {}
  static fromUint8Array(bytes: Uint8Array) { return new Bytes(new Uint8Array(bytes)); }
  static fromBase64String(value: string) {
    const raw = atob(value);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
    return new Bytes(bytes);
  }
  toUint8Array() { return new Uint8Array(this.bytes); }
  toBase64() {
    let binary = '';
    this.bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary);
  }
  isEqual(other: Bytes) { return other.toBase64() === this.toBase64(); }
}

class FieldSentinel { constructor(readonly kind: 'serverTimestamp' | 'delete' | 'documentId') {} }
const DOCUMENT_ID = new FieldSentinel('documentId');
export const serverTimestamp = () => new FieldSentinel('serverTimestamp');
export const deleteField = () => new FieldSentinel('delete');
export const documentId = () => DOCUMENT_ID;

function clone<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Timestamp || value instanceof Bytes || value instanceof FieldSentinel) return value;
  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (value instanceof Uint8Array) return new Uint8Array(value) as T;
  if (Array.isArray(value)) return value.map(clone) as T;
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(value as Record<string, unknown>)) out[key] = clone(inner);
  return out as T;
}

/* ------------------------------------------------------------- referências */

export class Firestore { readonly type = 'firestore'; }

function autoId() {
  return Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
}

type Constraint =
  | { kind: 'where'; field: string | FieldSentinel; op: string; value: unknown }
  | { kind: 'orderBy'; field: string | FieldSentinel; direction: 'asc' | 'desc' }
  | { kind: 'limit'; count: number }
  | { kind: 'startAfter'; cursor: unknown[] };

export class Query<T = DocumentData> {
  readonly type: string = 'query';
  readonly _t?: T;
  constructor(readonly firestore: Firestore, readonly path: string, readonly constraints: Constraint[] = []) {}
}

export class CollectionReference<T = DocumentData> extends Query<T> {
  readonly type: string = 'collection';
  get id() { return this.path.split('/').pop() as string; }
  get parent(): DocumentReference | null {
    const parts = this.path.split('/');
    return parts.length > 1 ? new DocumentReference(this.firestore, parts.slice(0, -1).join('/')) : null;
  }
}

export class DocumentReference<T = DocumentData> {
  readonly type = 'document';
  readonly _t?: T;
  constructor(readonly firestore: Firestore, readonly path: string) {}
  get id() { return this.path.split('/').pop() as string; }
  get parent() { return new CollectionReference(this.firestore, this.path.split('/').slice(0, -1).join('/')); }
}

type Parent = Firestore | CollectionReference<any> | DocumentReference<any>;

export function collection(parent: Parent, ...segments: string[]): CollectionReference {
  const tail = segments.join('/');
  const path = parent instanceof Firestore ? tail : parent.path + '/' + tail;
  return new CollectionReference(parent instanceof Firestore ? parent : parent.firestore, path);
}

export function doc(parent: Parent, ...segments: string[]): DocumentReference {
  const firestore = parent instanceof Firestore ? parent : parent.firestore;
  if (parent instanceof Firestore) return new DocumentReference(firestore, segments.join('/'));
  if (parent instanceof CollectionReference) return new DocumentReference(firestore, parent.path + '/' + (segments.length ? segments.join('/') : autoId()));
  return new DocumentReference(firestore, parent.path + '/' + segments.join('/'));
}

export const where = (field: string | FieldSentinel, op: string, value: unknown): Constraint => ({ kind: 'where', field, op, value });
export const orderBy = (field: string | FieldSentinel, direction: 'asc' | 'desc' = 'asc'): Constraint => ({ kind: 'orderBy', field, direction });
export const limit = (count: number): Constraint => ({ kind: 'limit', count });
export const startAfter = (...cursor: unknown[]): Constraint => ({ kind: 'startAfter', cursor });

export function query<T = DocumentData>(source: Query<T>, ...constraints: Constraint[]): Query<T> {
  return new Query<T>(source.firestore, source.path, [...source.constraints, ...constraints]);
}

/* ---------------------------------------------------------------- snapshots */

const METADATA = { fromCache: false, hasPendingWrites: false } as const;

export class DocumentSnapshot<T = DocumentData> {
  readonly metadata = METADATA;
  constructor(readonly ref: DocumentReference<T>, private readonly raw: DocumentData | undefined) {}
  get id() { return this.ref.id; }
  exists(): this is QueryDocumentSnapshot<T> { return this.raw !== undefined; }
  data(): T | undefined { return this.raw === undefined ? undefined : (clone(this.raw) as T); }
  get(field: string) { return readField(this.raw, field); }
}
export type QueryDocumentSnapshot<T = DocumentData> = DocumentSnapshot<T> & { data(): T };

export class QuerySnapshot<T = DocumentData> {
  readonly metadata = METADATA;
  constructor(readonly query: Query<T>, readonly docs: QueryDocumentSnapshot<T>[]) {}
  get size() { return this.docs.length; }
  get empty() { return this.docs.length === 0; }
  forEach(callback: (snapshot: QueryDocumentSnapshot<T>) => void) { this.docs.forEach(callback); }
}

/* ------------------------------------------------------------------- dados */

const store = new Map<string, DocumentData>();
const parentOf = (path: string) => path.slice(0, path.lastIndexOf('/'));

function readField(data: DocumentData | undefined, field: string): unknown {
  let current: any = data;
  for (const part of field.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = current[part];
  }
  return current;
}

function comparable(value: unknown): number | string {
  if (value instanceof Timestamp) return value.toMillis();
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'number' || typeof value === 'string') return value;
  return JSON.stringify(value ?? null);
}

function compareValues(a: unknown, b: unknown) {
  if (a === undefined && b === undefined) return 0;
  if (a === undefined) return -1;
  if (b === undefined) return 1;
  const x = comparable(a);
  const y = comparable(b);
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  const xs = String(x);
  const ys = String(y);
  return xs < ys ? -1 : xs > ys ? 1 : 0;
}

function fieldOf(id: string, data: DocumentData, field: string | FieldSentinel) {
  return field === DOCUMENT_ID ? id : readField(data, field as string);
}

function matches(value: unknown, op: string, expected: unknown) {
  switch (op) {
    case '==': return compareValues(value, expected) === 0 && value !== undefined;
    case '!=': return value !== undefined && compareValues(value, expected) !== 0;
    case '<': return value !== undefined && compareValues(value, expected) < 0;
    case '<=': return value !== undefined && compareValues(value, expected) <= 0;
    case '>': return value !== undefined && compareValues(value, expected) > 0;
    case '>=': return value !== undefined && compareValues(value, expected) >= 0;
    case 'in': return Array.isArray(expected) && expected.some((item) => compareValues(value, item) === 0);
    case 'not-in': return Array.isArray(expected) && !expected.some((item) => compareValues(value, item) === 0);
    case 'array-contains': return Array.isArray(value) && value.some((item) => compareValues(item, expected) === 0);
    case 'array-contains-any': return Array.isArray(value) && Array.isArray(expected) && value.some((item) => expected.some((e) => compareValues(item, e) === 0));
    default: return false;
  }
}

function runQuery<T>(source: Query<T>): QuerySnapshot<T> {
  let rows: Array<{ id: string; path: string; data: DocumentData }> = [];
  for (const [path, data] of store) {
    if (parentOf(path) === source.path) rows.push({ id: path.slice(path.lastIndexOf('/') + 1), path, data });
  }
  const orders = source.constraints.filter((c): c is Extract<Constraint, { kind: 'orderBy' }> => c.kind === 'orderBy');
  for (const c of source.constraints) {
    if (c.kind === 'where') rows = rows.filter((row) => matches(fieldOf(row.id, row.data, c.field), c.op, c.value));
  }
  const sort = orders.length ? orders : [{ kind: 'orderBy' as const, field: DOCUMENT_ID, direction: 'asc' as const }];
  rows.sort((a, b) => {
    for (const order of sort) {
      const result = compareValues(fieldOf(a.id, a.data, order.field), fieldOf(b.id, b.data, order.field));
      if (result !== 0) return order.direction === 'desc' ? -result : result;
    }
    return compareValues(a.id, b.id);
  });
  for (const c of source.constraints) {
    if (c.kind !== 'startAfter') continue;
    const cursor = c.cursor[0];
    if (cursor instanceof DocumentSnapshot) {
      const at = rows.findIndex((row) => row.id === cursor.id);
      if (at >= 0) rows = rows.slice(at + 1);
    } else {
      rows = rows.filter((row) => {
        for (let i = 0; i < sort.length && i < c.cursor.length; i += 1) {
          const result = compareValues(fieldOf(row.id, row.data, sort[i].field), c.cursor[i]);
          if (result !== 0) return sort[i].direction === 'desc' ? result < 0 : result > 0;
        }
        return false;
      });
    }
  }
  const cap = source.constraints.filter((c): c is Extract<Constraint, { kind: 'limit' }> => c.kind === 'limit').pop();
  if (cap) rows = rows.slice(0, cap.count);
  const docs = rows.map((row) => new DocumentSnapshot(new DocumentReference<T>(source.firestore, row.path), row.data) as QueryDocumentSnapshot<T>);
  return new QuerySnapshot<T>(source, docs);
}

const snapshotOf = <T>(ref: DocumentReference<T>) => new DocumentSnapshot<T>(ref, store.get(ref.path));

export const getDoc = async <T>(ref: DocumentReference<T>) => snapshotOf(ref);
export const getDocFromServer = getDoc;
export const getDocs = async <T>(source: Query<T>) => runQuery(source);
export const getDocsFromServer = getDocs;

/* ------------------------------------------------------------------ escritas */

type WriteOp =
  | { type: 'set'; path: string; data: DocumentData; merge: boolean }
  | { type: 'create'; path: string; data: DocumentData }
  | { type: 'update'; path: string; data: DocumentData }
  | { type: 'delete'; path: string };

function setNested(target: DocumentData, field: string, value: unknown) {
  const parts = field.split('.');
  let node = target;
  for (const part of parts.slice(0, -1)) {
    if (node[part] === null || typeof node[part] !== 'object' || Array.isArray(node[part])) node[part] = {};
    node = node[part];
  }
  const last = parts[parts.length - 1];
  if (value instanceof FieldSentinel && value.kind === 'delete') delete node[last];
  else node[last] = value;
}

function resolve(value: unknown, now: Timestamp): unknown {
  if (value instanceof FieldSentinel) return value.kind === 'serverTimestamp' ? now : value;
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Timestamp || value instanceof Bytes || value instanceof Date || value instanceof Uint8Array) return value;
  if (Array.isArray(value)) return value.map((item) => resolve(item, now));
  const out: DocumentData = {};
  for (const [key, inner] of Object.entries(value)) {
    if (inner === undefined) continue;
    out[key] = resolve(inner, now);
  }
  return out;
}

function stripDeletes(value: any): any {
  if (value instanceof FieldSentinel) return undefined;
  if (value === null || typeof value !== 'object' || value instanceof Timestamp || value instanceof Bytes || value instanceof Date) return value;
  if (Array.isArray(value)) return value;
  const out: DocumentData = {};
  for (const [key, inner] of Object.entries(value)) {
    const next = stripDeletes(inner);
    if (next !== undefined) out[key] = next;
  }
  return out;
}

function fail(message: string, code: string): never {
  const error = new Error(message) as FirestoreError;
  error.code = code;
  throw error;
}

function commit(writes: WriteOp[]) {
  const staged = new Map<string, DocumentData | null>();
  const current = (path: string) => (staged.has(path) ? staged.get(path) ?? undefined : store.get(path));
  const now = Timestamp.now();
  for (const write of writes) {
    const existing = current(write.path);
    if (write.type === 'delete') { staged.set(write.path, null); continue; }
    if (write.type === 'create') {
      if (existing) fail('Documento já existe: ' + write.path, 'already-exists');
      staged.set(write.path, stripDeletes(resolve(write.data, now)));
      continue;
    }
    if (write.type === 'set') {
      const data = resolve(write.data, now) as DocumentData;
      if (!write.merge) { staged.set(write.path, stripDeletes(data)); continue; }
      const next = clone(existing ?? {});
      for (const [key, value] of Object.entries(data)) setNested(next, key, value);
      staged.set(write.path, next);
      continue;
    }
    if (!existing) fail('Documento não encontrado: ' + write.path, 'not-found');
    const next = clone(existing);
    for (const [key, value] of Object.entries(write.data)) {
      if (value === undefined) continue;
      setNested(next, key, resolve(value, now));
    }
    staged.set(write.path, next);
  }
  const touched = new Set<string>();
  for (const [path, data] of staged) {
    if (data === null) store.delete(path); else store.set(path, data);
    touched.add(path);
  }
  notify(touched);
}

function updateArgs(args: unknown[]): DocumentData {
  if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null) return args[0] as DocumentData;
  const data: DocumentData = {};
  for (let i = 0; i < args.length; i += 2) data[String(args[i])] = args[i + 1];
  return data;
}

export const setDoc = async (ref: DocumentReference<any>, data: DocumentData, options?: { merge?: boolean }) => commit([{ type: 'set', path: ref.path, data, merge: Boolean(options?.merge) }]);
export const updateDoc = async (ref: DocumentReference<any>, ...args: unknown[]) => commit([{ type: 'update', path: ref.path, data: updateArgs(args) }]);
export const deleteDoc = async (ref: DocumentReference<any>) => commit([{ type: 'delete', path: ref.path }]);
export const addDoc = async (source: CollectionReference<any>, data: DocumentData) => {
  const ref = doc(source);
  commit([{ type: 'set', path: ref.path, data, merge: false }]);
  return ref;
};

export interface Transaction {
  get<T>(ref: DocumentReference<T>): Promise<DocumentSnapshot<T>>;
  set(ref: DocumentReference<any>, data: DocumentData, options?: { merge?: boolean }): Transaction;
  create(ref: DocumentReference<any>, data: DocumentData): Transaction;
  update(ref: DocumentReference<any>, ...args: unknown[]): Transaction;
  delete(ref: DocumentReference<any>): Transaction;
}

function recorder(writes: WriteOp[]) {
  const api = {
    set(ref: DocumentReference<any>, data: DocumentData, options?: { merge?: boolean }) { writes.push({ type: 'set', path: ref.path, data, merge: Boolean(options?.merge) }); return api; },
    create(ref: DocumentReference<any>, data: DocumentData) { writes.push({ type: 'create', path: ref.path, data }); return api; },
    update(ref: DocumentReference<any>, ...args: unknown[]) { writes.push({ type: 'update', path: ref.path, data: updateArgs(args) }); return api; },
    delete(ref: DocumentReference<any>) { writes.push({ type: 'delete', path: ref.path }); return api; },
  };
  return api;
}

export async function runTransaction<T>(_db: Firestore, update: (transaction: Transaction) => Promise<T>): Promise<T> {
  const writes: WriteOp[] = [];
  const transaction = { ...recorder(writes), get: async <D>(ref: DocumentReference<D>) => snapshotOf(ref) } as Transaction;
  const result = await update(transaction);
  commit(writes);
  return result;
}

export function writeBatch(_db: Firestore) {
  const writes: WriteOp[] = [];
  return { ...recorder(writes), commit: async () => commit(writes) };
}

/* ---------------------------------------------------------------- listeners */

type Listener = { target: Query<any> | DocumentReference<any>; fire: () => void };
const listeners = new Set<Listener>();
const dirty = new Set<Listener>();
let scheduled = false;

function notify(paths: Set<string>) {
  for (const listener of listeners) {
    const target = listener.target;
    const hit = target instanceof DocumentReference
      ? paths.has(target.path)
      : [...paths].some((path) => parentOf(path) === target.path);
    if (hit) dirty.add(listener);
  }
  if (scheduled || !dirty.size) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    const batch = [...dirty];
    dirty.clear();
    batch.forEach((listener) => { if (listeners.has(listener)) listener.fire(); });
  }, 0);
}

export function onSnapshot(target: any, ...rest: any[]): Unsubscribe {
  let index = 0;
  if (rest[0] && typeof rest[0] === 'object' && typeof rest[0].next !== 'function' && 'includeMetadataChanges' in rest[0]) index = 1;
  const first = rest[index];
  const next: (value: any) => void = typeof first === 'function' ? first : first.next.bind(first);
  const onError: ((error: Error) => void) | undefined = typeof first === 'function' ? rest[index + 1] : first.error?.bind(first);
  const read = () => (target instanceof DocumentReference ? snapshotOf(target) : runQuery(target));
  const listener: Listener = {
    target,
    fire: () => { try { next(read()); } catch (error) { onError?.(error as Error); } },
  };
  listeners.add(listener);
  queueMicrotask(() => { if (listeners.has(listener)) listener.fire(); });
  return () => { listeners.delete(listener); dirty.delete(listener); };
}

/* ----------------------------------------------------- controle da demonstração */

export type SeedEntry = [path: string, data: DocumentData];

let seedEntries: SeedEntry[] = [];

function load(entries: SeedEntry[]) {
  const now = Timestamp.now();
  for (const [path, data] of entries) store.set(path, resolve(clone(data), now) as DocumentData);
}

/** Define os dados fictícios iniciais da demonstração e os carrega. */
export function seedDemoData(entries: SeedEntry[]) {
  seedEntries = entries;
  store.clear();
  load(entries);
}

/** Descarta tudo o que o visitante fez e volta aos dados fictícios iniciais. */
const resetHooks = new Set<() => void>();
export function onDemoReset(hook: () => void) { resetHooks.add(hook); }

export function resetDemoData() {
  resetHooks.forEach((hook) => hook());
  const touched = new Set<string>([...store.keys()]);
  store.clear();
  load(seedEntries);
  for (const [path] of seedEntries) touched.add(path);
  notify(touched);
}

export function listDemoDocuments(collectionPath: string) {
  return runQuery(new Query(new Firestore(), collectionPath)).docs;
}

export function deleteDemoDocument(path: string) {
  commit([{ type: 'delete', path }]);
}
