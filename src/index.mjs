import * as rx from 'rxjs';
import * as ops from 'rxjs/operators';
import atlas from '../grammar.json' with { type: 'json' };
import { validateRecipe } from '../grammar-validator.mjs';
import { createCompiler } from './compiler.mjs';

export { createCompiler } from './compiler.mjs';
export const { describePolicy, compileRecipe, compilePolicy, operator } =
  createCompiler(rx, ops, atlas.grammar, validateRecipe);

// Function-first convenience API. These are grammar-based constructions.
export const flatten = (admission, options = {}) =>
  operator('flatten', { input: 'description', admission }, options);

export const flatMapWith = (project, admission, options = {}) =>
  operator('flatten', { input: 'project', admission }, { ...options, project });

export const effect = flatMapWith;

export const bufferWith = ({ kind, ...operands }) =>
  operator('group', { output: 'buffer', boundary: kind }, operands);

export const windowWith = ({ kind, ...operands }) =>
  operator('group', { output: 'window', boundary: kind }, operands);

export const takeWith = ({ kind, ...operands }) =>
  operator('gate', { direction: 'take', position: kind }, operands);

export const skipWith = ({ kind, ...operands }) =>
  operator('gate', { direction: 'skip', position: kind }, operands);

export const reconnectWith = (trigger, { kind = 'budget', ...operands } = {}) =>
  operator('reconnect', { trigger, control: kind }, operands);

export const observeWith = hooks =>
  operator('observe', { event: 'selected' }, { hooks });

export const finalizeWith = effect =>
  operator('observe', { event: 'finalize' }, { effect });

export const produce = (mode, operands = {}) =>
  compilePolicy('production', { mode }, operands).source;

export const consume = (mode, operands = {}) =>
  compilePolicy('consumption', { mode }, operands).apply;
