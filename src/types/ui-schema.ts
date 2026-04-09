export type ButtonVariant =
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";

export interface TextElement {
  type: "text";
  id?: string;
  content: string;
  /** Boolean function call — element is hidden when it returns false. e.g. "isnotempty(email)" */
  show?: string;
}

export interface ButtonElement {
  type: "button";
  id?: string;
  label: string;
  variant?: ButtonVariant;
  show?: string;
}

export interface LinkButtonElement {
  type: "link-button";
  id?: string;
  label: string;
  href: string;
  variant?: ButtonVariant;
  external?: boolean;
  show?: string;
}

export interface TextInputElement {
  type: "text-input";
  id?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  defaultValue?: string;
  password?: boolean;
  show?: string;
}

export interface NumberInputElement {
  type: "number-input";
  id?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  defaultValue?: string;
  min?: number;
  max?: number;
  show?: string;
}

export interface SwitchElement {
  type: "switch";
  id?: string;
  label?: string;
  description?: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  show?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectElement {
  type: "select";
  id?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  options: SelectOption[];
  defaultValue?: string;
  disabled?: boolean;
  show?: string;
}

export interface DateInputElement {
  type: "date-input";
  id?: string;
  label?: string;
  hint?: string;
  /** ISO date string, e.g. "2025-01-01" */
  min?: string;
  /** ISO date string, e.g. "2025-12-31" */
  max?: string;
  defaultValue?: string;
  disabled?: boolean;
  show?: string;
}

export interface SectionElement {
  type: "section";
  id?: string;
  heading?: string;
  layout?: "row" | "column";
  /** Gap between children in pixels. Defaults to 12 for row, 12 for column. */
  gap?: number;
  /** Column gap for row layout (overrides gap for the horizontal axis). */
  columnGap?: number;
  children: UIElement[];
  show?: string;
}

/**
 * A button that executes a built-in action when clicked.
 * The `action` field is a function call string, e.g. "increment(qty)".
 * Available actions: increment(id), decrement(id), clear(id), reset(), set(id, value)
 */
export interface FunctionButtonElement {
  type: "function-button";
  id?: string;
  label: string;
  variant?: ButtonVariant;
  /** Button-function call string, e.g. "increment(qty)" or "reset()" */
  action: string;
  show?: string;
}

/**
 * Displays the result of a return function — a read-only computed value.
 * The `fn` field is a function call string, e.g. "multiply(qty, price)".
 * Available functions: multiply, add, subtract, divide, round, abs, max, min
 */
export interface DisplayElement {
  type: "display";
  id?: string;
  label?: string;
  /** Return-function call string, e.g. "multiply(qty, price)" */
  fn: string;
  show?: string;
}

export type UIElement =
  | TextElement
  | ButtonElement
  | LinkButtonElement
  | TextInputElement
  | NumberInputElement
  | SwitchElement
  | SelectElement
  | DateInputElement
  | SectionElement
  | FunctionButtonElement
  | DisplayElement;

export interface UISchema {
  elements: UIElement[];
  /** Gap between top-level elements in pixels. Defaults to 8. */
  gap?: number;
}
