// M04 ordered composition: this is not an algebraic optimizer.
export const composeOperators = (...operators) => {
  if (!operators.every(op => typeof op === 'function')) throw new TypeError('Expected ordinary operator functions');
  return source => operators.reduce((description, apply) => apply(description), source);
};

export const composeCompiled = (...compiled) => {
  if (!compiled.every(result => result?.kind === 'operator' && typeof result.apply === 'function')) {
    throw new TypeError('Only operator-kind compiler outputs compose linearly');
  }
  return composeOperators(...compiled.map(result => result.apply));
};
