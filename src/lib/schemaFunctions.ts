/**
 * Function engine for UISchema.
 *
 * Three categories:
 *  - Button functions  — side-effects only, modify field values, return void
 *  - Return functions  — take field-ID args, return a displayable string/number
 *  - Boolean functions — return functions that return boolean, used in `show` fields
 */

export interface ParsedCall {
  name: string;
  args: string[];
}

/** Parses "functionName(arg1, arg2, ...)" into a structured object. */
export function parseFunctionCall(str: string): ParsedCall | null {
  const match = str.trim().match(/^(\w+)\(([^)]*)\)$/);
  if (!match) return null;
  const name = match[1];
  const args = match[2]
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return { name, args };
}

/* ── Argument resolution ── */

/**
 * Resolves an argument to a number.
 * If arg is a numeric literal it is returned directly;
 * otherwise the field value is looked up from `values`.
 */
function resolveNum(arg: string, values: Record<string, string | boolean>): number {
  const asNum = Number(arg);
  if (!isNaN(asNum) && arg.trim() !== "") return asNum;
  const val = values[arg];
  if (val === undefined) return 0;
  if (typeof val === "boolean") return val ? 1 : 0;
  return parseFloat(val) || 0;
}

/** Returns the raw field value (string | boolean | undefined). */
function resolveRaw(arg: string, values: Record<string, string | boolean>): string | boolean | undefined {
  return values[arg];
}

/* ── Button functions ── */

type UpdateValuesFn = (
  updater: (prev: Record<string, string | boolean>) => Record<string, string | boolean>
) => void;

type ButtonFn = (
  args: string[],
  values: Record<string, string | boolean>,
  updateValues: UpdateValuesFn
) => void;

const buttonFunctions: Record<string, ButtonFn> = {
  /** Increment a number field by 1 */
  increment: (args, values, updateValues) => {
    const id = args[0];
    if (!id) return;
    const cur = parseFloat(values[id] as string) || 0;
    updateValues((prev) => ({ ...prev, [id]: String(cur + 1) }));
  },

  /** Decrement a number field by 1 */
  decrement: (args, values, updateValues) => {
    const id = args[0];
    if (!id) return;
    const cur = parseFloat(values[id] as string) || 0;
    updateValues((prev) => ({ ...prev, [id]: String(cur - 1) }));
  },

  /** Clear a field (set to "") */
  clear: (args, _values, updateValues) => {
    const id = args[0];
    if (!id) return;
    updateValues((prev) => ({ ...prev, [id]: "" }));
  },

  /** Reset all fields to "" */
  reset: (_args, values, updateValues) => {
    updateValues((_prev) =>
      Object.fromEntries(Object.keys(values).map((k) => [k, ""]))
    );
  },

  /** Set a field to a literal value: set(fieldId, value) */
  set: (args, _values, updateValues) => {
    const [id, value] = args;
    if (!id || value === undefined) return;
    updateValues((prev) => ({ ...prev, [id]: value }));
  },
};

/* ── Return / boolean functions ── */

type AnyValue = string | number | boolean;
type ReturnFn = (args: string[], values: Record<string, string | boolean>) => AnyValue;

const returnFunctions: Record<string, ReturnFn> = {
  // ── Numeric ──
  /** multiply(a, b) — a × b */
  multiply: (args, values) => resolveNum(args[0], values) * resolveNum(args[1], values),

  /** add(a, b) — a + b */
  add: (args, values) => resolveNum(args[0], values) + resolveNum(args[1], values),

  /** subtract(a, b) — a − b */
  subtract: (args, values) => resolveNum(args[0], values) - resolveNum(args[1], values),

  /** divide(a, b) — a ÷ b */
  divide: (args, values) => {
    const b = resolveNum(args[1], values);
    if (b === 0) return "∞";
    return resolveNum(args[0], values) / b;
  },

  /** round(a, decimals?) — round to N decimal places (default 0) */
  round: (args, values) => {
    const decimals = args[1] ? parseInt(args[1]) : 0;
    return +resolveNum(args[0], values).toFixed(decimals);
  },

  /** abs(a) — absolute value */
  abs: (args, values) => Math.abs(resolveNum(args[0], values)),

  /** max(a, b, ...) — maximum */
  max: (args, values) => Math.max(...args.map((a) => resolveNum(a, values))),

  /** min(a, b, ...) — minimum */
  min: (args, values) => Math.min(...args.map((a) => resolveNum(a, values))),

  // ── Boolean (for `show` field) ──
  /** isgreater(a, b) — a > b */
  isgreater: (args, values) => resolveNum(args[0], values) > resolveNum(args[1], values),

  /** isgreaterequal(a, b) — a >= b */
  isgreaterequal: (args, values) => resolveNum(args[0], values) >= resolveNum(args[1], values),

  /** isless(a, b) — a < b */
  isless: (args, values) => resolveNum(args[0], values) < resolveNum(args[1], values),

  /** islessequal(a, b) — a <= b */
  islessequal: (args, values) => resolveNum(args[0], values) <= resolveNum(args[1], values),

  /** isequal(a, b) — a == b */
  isequal: (args, values) => resolveNum(args[0], values) === resolveNum(args[1], values),

  /** isnotempty(fieldId) — field has a non-empty value */
  isnotempty: (args, values) => {
    const val = resolveRaw(args[0], values);
    return val !== undefined && val !== "" && val !== false;
  },

  /** isempty(fieldId) — field is empty */
  isempty: (args, values) => {
    const val = resolveRaw(args[0], values);
    return val === undefined || val === "" || val === false;
  },
};

/* ── Public API ── */

/**
 * Execute a button-function call string.
 * e.g. "increment(qty)", "clear(email)", "reset()"
 */
export function executeButtonFunction(
  call: string,
  values: Record<string, string | boolean>,
  updateValues: UpdateValuesFn
): void {
  const parsed = parseFunctionCall(call);
  if (!parsed) return;
  const fn = buttonFunctions[parsed.name];
  if (fn) fn(parsed.args, values, updateValues);
}

/**
 * Execute a return-function call string and return a displayable string.
 * e.g. "multiply(qty, price)", "add(a, b)"
 */
export function executeReturnFunction(
  call: string,
  values: Record<string, string | boolean>
): string {
  const parsed = parseFunctionCall(call);
  if (!parsed) return "";
  const fn = returnFunctions[parsed.name];
  if (!fn) return "";
  const result = fn(parsed.args, values);
  if (result === "∞") return "∞";
  if (typeof result === "number") {
    // Trim floating-point noise
    return String(+result.toFixed(10));
  }
  if (typeof result === "boolean") return result ? "true" : "false";
  return String(result);
}

/**
 * Evaluate a boolean-function call string.
 * Returns true if the expression cannot be parsed (fail-open → always show).
 * e.g. "isgreater(qty, 0)", "isnotempty(email)"
 */
export function evaluateBoolExpression(
  call: string,
  values: Record<string, string | boolean>
): boolean {
  const parsed = parseFunctionCall(call);
  if (!parsed) return true;
  const fn = returnFunctions[parsed.name];
  if (!fn) return true;
  return Boolean(fn(parsed.args, values));
}

/** Returns the names of all available button functions. */
export const BUTTON_FUNCTION_NAMES = Object.keys(buttonFunctions);

/** Returns the names of all available return/boolean functions. */
export const RETURN_FUNCTION_NAMES = Object.keys(returnFunctions);
