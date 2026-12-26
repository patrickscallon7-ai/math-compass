export type AngleMode = 'deg' | 'rad';

export type CalculatorResult =
  | { ok: true; value: number; formatted: string }
  | { ok: false; error: string };

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' | '%' }
  | { type: 'lparen' }
  | { type: 'rparen' };

function formatCalcNumber(n: number): string {
  if (Object.is(n, -0)) return '0';
  const rounded = Math.round(n * 1e10) / 1e10;
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function tokenize(raw: string): Token[] | null {
  const input = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√\s*\(/g, 'sqrt(')
    .replace(/√([0-9.]+)/g, 'sqrt($1)');

  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < input.length && /[0-9.]/.test(input[i])) {
        if (input[i] === '.') dotCount++;
        if (dotCount > 1) return null;
        numStr += input[i];
        i++;
      }
      if (numStr === '.') return null;
      const val = Number(numStr);
      if (!Number.isFinite(val)) return null;
      tokens.push({ type: 'num', value: val });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < input.length && /[a-zA-Z]/.test(input[i])) {
        id += input[i];
        i++;
      }
      tokens.push({ type: 'ident', value: id.toLowerCase() });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === '%') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    return null;
  }

  return tokens;
}

const FUNCTIONS = new Set(['sqrt', 'abs', 'sin', 'cos', 'tan', 'ln', 'log']);

export function evaluateMathExpression(
  expression: string,
  angleMode: AngleMode = 'deg'
): CalculatorResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter an expression' };
  }

  const tokens = tokenize(trimmed);
  if (!tokens || tokens.length === 0) {
    return { ok: false, error: 'Invalid expression' };
  }

  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  const toRadians = (x: number) => (angleMode === 'deg' ? (x * Math.PI) / 180 : x);

  const parseExpression = (): number => parseAddSub();

  const parseAddSub = (): number => {
    let left = parseMulDiv();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
        consume();
        const right = parseMulDiv();
        left = t.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const startsImplicitFactor = (t?: Token): boolean => {
    if (!t) return false;
    return t.type === 'lparen' || t.type === 'ident' || t.type === 'num';
  };

  const parseMulDiv = (): number => {
    let left = parsePower();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '*' || t.value === '/')) {
        consume();
        const right = parsePower();
        if (t.value === '/') {
          if (right === 0) throw new Error('Cannot divide by zero');
          left = left / right;
        } else {
          left = left * right;
        }
      } else if (startsImplicitFactor(t)) {
        const right = parsePower();
        left = left * right;
      } else {
        break;
      }
    }
    return left;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    const t = peek();
    if (t?.type === 'op' && t.value === '^') {
      consume();
      const exp = parsePower();
      const res = Math.pow(base, exp);
      if (!Number.isFinite(res)) throw new Error('Math error');
      return res;
    }
    return base;
  };

  const parseUnary = (): number => {
    const t = peek();
    if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
      consume();
      const val = parseUnary();
      return t.value === '-' ? -val : val;
    }
    return parsePostfix();
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; value: string }).value === '%') {
      consume();
      val = val / 100;
    }
    return val;
  };

  const parsePrimary = (): number => {
    const t = peek();
    if (!t) throw new Error('Incomplete expression');

    if (t.type === 'num') {
      consume();
      return t.value;
    }

    if (t.type === 'lparen') {
      consume();
      const val = parseExpression();
      const close = peek();
      if (close?.type !== 'rparen') {
        throw new Error('Missing closing )');
      }
      consume();
      return val;
    }

    if (t.type === 'ident') {
      consume();
      if (t.value === 'pi') return Math.PI;
      if (t.value === 'e') return Math.E;

      if (FUNCTIONS.has(t.value)) {
        const next = peek();
        if (next?.type !== 'lparen') {
          throw new Error(`Use ${t.value}(...)`);
        }
        consume();
        const arg = parseExpression();
        if (peek()?.type !== 'rparen') {
          throw new Error('Missing closing )');
        }
        consume();

        switch (t.value) {
          case 'sqrt':
            if (arg < 0) throw new Error('Square root of negative');
            return Math.sqrt(arg);
          case 'abs':
            return Math.abs(arg);
          case 'sin': {
            const s = Math.sin(toRadians(arg));
            return Math.abs(s) < 1e-12 ? 0 : s;
          }
          case 'cos': {
            const c = Math.cos(toRadians(arg));
            return Math.abs(c) < 1e-12 ? 0 : c;
          }
          case 'tan': {
            const rad = toRadians(arg);
            const c = Math.cos(rad);
            if (Math.abs(c) < 1e-12) throw new Error('Undefined tan');
            const tn = Math.tan(rad);
            return Math.abs(tn) < 1e-12 ? 0 : tn;
          }
          case 'ln':
            if (arg <= 0) throw new Error('Logarithm domain error');
            return Math.log(arg);
          case 'log':
            if (arg <= 0) throw new Error('Logarithm domain error');
            return Math.log10(arg);
        }
      }

      throw new Error(`Unknown symbol: ${t.value}`);
    }

    throw new Error('Invalid expression');
  };

  try {
    const value = parseExpression();
    if (pos < tokens.length) {
      return { ok: false, error: 'Invalid syntax' };
    }
    if (!Number.isFinite(value)) {
      return { ok: false, error: 'Result is out of range' };
    }
    return {
      ok: true,
      value,
      formatted: formatCalcNumber(value),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid expression',
    };
  }
}
