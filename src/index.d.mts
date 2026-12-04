import type {
  Observable, ObservableInput, OperatorFunction, ConnectableObservable,
  Subscription, SchedulerLike, TapObserver, RetryConfig, RepeatConfig
} from 'rxjs';
import type { PolicyRecipe } from '../grammar-types.js';

export type FlattenPolicy = 'merge' | 'switch' | 'concat' | 'exhaust';
export type EffectPolicy = FlattenPolicy;
export type AdmissionOptions<P extends FlattenPolicy> =
  P extends 'merge' ? { concurrency?: number } : { concurrency?: never };

export type BufferBoundary<O = unknown> =
  | { kind: 'count'; size: number; startEvery?: number }
  | { kind: 'time'; span: number; creationInterval?: number; maxSize?: number; scheduler?: SchedulerLike }
  | { kind: 'signal'; notifier: ObservableInput<unknown> }
  | { kind: 'toggle'; openings: ObservableInput<O>; closing: (opening: O) => ObservableInput<unknown> }
  | { kind: 'when'; closing: () => ObservableInput<unknown> }
  | { kind: 'completion' };
export type WindowBoundary<O = unknown> = Exclude<BufferBoundary<O>, { kind: 'completion' }>;

export type TakePolicy<T> =
  | { kind: 'head' | 'tail'; count: number }
  | { kind: 'signal'; notifier: ObservableInput<unknown> }
  | { kind: 'predicate'; predicate: (value: T, index: number) => boolean; inclusive?: boolean };
export type SkipPolicy<T> =
  | { kind: 'head' | 'tail'; count: number }
  | { kind: 'signal'; notifier: ObservableInput<unknown> }
  | { kind: 'predicate'; predicate: (value: T, index: number) => boolean };

export type RecipeChoices = Readonly<Record<string, string>>;
export type Operands = Readonly<Record<string, unknown>>;
export type Bindings = Operands | ReadonlyMap<string, unknown>;
export type Compiled =
  | { kind: 'operator'; caseId: string; apply: OperatorFunction<unknown, unknown> }
  | { kind: 'connectable'; caseId: string; apply: (source: Observable<unknown>) => ConnectableObservable<unknown> }
  | { kind: 'routing'; caseId: string; apply: (source: Observable<unknown>) => [Observable<unknown>, Observable<unknown>] }
  | { kind: 'producer'; caseId: string; source: Observable<unknown> }
  | { kind: 'consumer'; caseId: string; apply: (source: Observable<unknown>) => Subscription | Promise<unknown> };

export function describePolicy(family: PolicyRecipe['family'], choices: RecipeChoices, operands?: Operands): PolicyRecipe;
export function compileRecipe(recipe: PolicyRecipe, bindings?: Bindings): Compiled;
export function compilePolicy(family: PolicyRecipe['family'], choices: RecipeChoices, operands?: Operands): Compiled;
export function operator(family: PolicyRecipe['family'], choices: RecipeChoices, operands?: Operands): OperatorFunction<unknown, unknown>;

export function flatten<T, P extends FlattenPolicy = FlattenPolicy>(policy: P, options?: AdmissionOptions<P>): OperatorFunction<ObservableInput<T>, T>;
export function flatMapWith<T, R, P extends FlattenPolicy = FlattenPolicy>(project: (value: T, index: number) => ObservableInput<R>, policy: P, options?: AdmissionOptions<P>): OperatorFunction<T, R>;
export const effect: typeof flatMapWith;
export function bufferWith<T, O = unknown>(boundary: BufferBoundary<O>): OperatorFunction<T, T[]>;
export function windowWith<T, O = unknown>(boundary: WindowBoundary<O>): OperatorFunction<T, Observable<T>>;
export function takeWith<T>(policy: TakePolicy<T>): OperatorFunction<T, T>;
export function skipWith<T>(policy: SkipPolicy<T>): OperatorFunction<T, T>;
export function reconnectWith<T>(trigger: 'error', policy?: ({ kind?: 'budget' } & RetryConfig) | { kind: 'notifier'; notifier: (errors: Observable<unknown>) => ObservableInput<unknown> }): OperatorFunction<T, T>;
export function reconnectWith<T>(trigger: 'complete', policy?: ({ kind?: 'budget' } & RepeatConfig) | { kind: 'notifier'; notifier: (completions: Observable<void>) => ObservableInput<unknown> }): OperatorFunction<T, T>;
export function observeWith<T>(hooks?: Partial<TapObserver<T>> | ((value: T) => void)): OperatorFunction<T, T>;
export function finalizeWith<T>(effect: () => void): OperatorFunction<T, T>;
export function produce(mode: string, operands?: Operands): Observable<unknown>;
export function consume(mode: string, operands?: Operands): (source: Observable<unknown>) => Subscription | Promise<unknown>;
export function createCompiler(rx: unknown, ops: unknown, grammar: unknown, validateRecipe: (grammar: unknown, recipe: unknown) => {ok: boolean; errors: string[]; caseId?: string}): {
  describePolicy: typeof describePolicy;
  compileRecipe: typeof compileRecipe;
  compilePolicy: typeof compilePolicy;
  operator: typeof operator;
};
