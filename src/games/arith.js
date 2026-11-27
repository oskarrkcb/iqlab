// Safe evaluator for simple arithmetic: numbers, + - * /, parentheses, unary minus.
// Replaces eval/Function so the site can use a strict Content-Security-Policy.
// Throws an Error on anything else.

export function evalArith(input) {
  const s = String(input).replace(/\s+/g, '');
  let i = 0;

  const peek = () => s[i];
  const fail = () => { throw new Error('Invalid expression'); };

  function number() {
    const start = i;
    while (i < s.length && /[0-9.]/.test(s[i])) i++;
    if (start === i) fail();
    const text = s.slice(start, i);
    if ((text.match(/\./g) || []).length > 1) fail();
    return Number(text);
  }

  function factor() {
    if (peek() === '-') { i++; return -factor(); }
    if (peek() === '+') { i++; return factor(); }
    if (peek() === '(') {
      i++;
      const v = expr();
      if (peek() !== ')') fail();
      i++;
      return v;
    }
    return number();
  }

  function term() {
    let v = factor();
    while (peek() === '*' || peek() === '/') {
      const op = s[i++];
      const r = factor();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  }

  function expr() {
    let v = term();
    while (peek() === '+' || peek() === '-') {
      const op = s[i++];
      const r = term();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }

  if (!s) fail();
  const result = expr();
  if (i !== s.length) fail();
  return result;
}
