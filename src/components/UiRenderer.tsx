"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { renderUiSchemaToHtml } from "@/lib/renderUiSchemaToHtml";
import {
  Button,
  LinkButton,
  TextInput,
  NumberInput,
  AppSwitch,
  Select,
  DateInput,
} from "@/components/ui-library";
import { Button as ShadButton } from "@/components/ui/button";
import { FormDataPanel, type FieldDescriptor } from "@/components/FormDataPanel";
import {
  executeButtonFunction,
  executeReturnFunction,
  evaluateBoolExpression,
} from "@/lib/schemaFunctions";
import type {
  UISchema,
  UIElement,
  TextInputElement,
  NumberInputElement,
  SwitchElement,
  SelectElement,
  DateInputElement,
  SectionElement,
  FunctionButtonElement,
  DisplayElement,
} from "@/types/ui-schema";

/* ── Form values context ── */

type ValuesMap = Record<string, string | boolean>;
type UpdateValuesFn = (updater: (prev: ValuesMap) => ValuesMap) => void;

interface FormValuesContextType {
  values: ValuesMap;
  setValue: (key: string, value: string | boolean) => void;
  updateValues: UpdateValuesFn;
}
const FormValuesContext = createContext<FormValuesContextType | null>(null);

/* ── Field descriptor extraction ── */

function collectFields(elements: UIElement[], prefix = ""): FieldDescriptor[] {
  const result: FieldDescriptor[] = [];
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const key = el.id ?? (prefix ? `${prefix}.${i}` : `${i}`);
    if (el.type === "text-input") {
      result.push({
        key,
        label: el.label ?? el.placeholder ?? "Text field",
        type: "text-input",
        password: el.password,
        defaultValue: el.defaultValue ?? "",
      });
    } else if (el.type === "number-input") {
      result.push({
        key,
        label: el.label ?? el.placeholder ?? "Number field",
        type: "number-input",
        defaultValue: el.defaultValue ?? "",
      });
    } else if (el.type === "switch") {
      result.push({
        key,
        label: el.label ?? "Toggle",
        type: "switch",
        defaultValue: el.defaultChecked ?? false,
      });
    } else if (el.type === "select") {
      result.push({
        key,
        label: el.label ?? el.placeholder ?? "Select",
        type: "select",
        options: el.options,
        defaultValue: el.defaultValue ?? "",
      });
    } else if (el.type === "date-input") {
      result.push({
        key,
        label: el.label ?? "Date",
        type: "date-input",
        defaultValue: el.defaultValue ?? "",
      });
    } else if (el.type === "display") {
      result.push({
        key,
        label: el.label ?? "Computed",
        type: "display",
        defaultValue: "",
      });
    } else if (el.type === "section") {
      result.push(...collectFields(el.children, key));
    }
  }
  return result;
}

/* ── Stateful leaf wrappers ── */

function ControlledTextInput({ el, fieldKey }: { el: TextInputElement; fieldKey: string }) {
  const ctx = useContext(FormValuesContext);
  const value = (ctx?.values[fieldKey] ?? el.defaultValue ?? "") as string;
  return (
    <TextInput
      label={el.label}
      placeholder={el.placeholder}
      hint={el.hint}
      password={el.password}
      value={value}
      onChange={(e) => ctx?.setValue(fieldKey, e.target.value)}
    />
  );
}

function ControlledNumberInput({ el, fieldKey }: { el: NumberInputElement; fieldKey: string }) {
  const ctx = useContext(FormValuesContext);
  const value = (ctx?.values[fieldKey] ?? el.defaultValue ?? "") as string;
  return (
    <NumberInput
      label={el.label}
      placeholder={el.placeholder}
      hint={el.hint}
      min={el.min}
      max={el.max}
      value={value}
      onChange={(e) => ctx?.setValue(fieldKey, e.target.value)}
    />
  );
}

function ControlledSwitch({ el, fieldKey }: { el: SwitchElement; fieldKey: string }) {
  const ctx = useContext(FormValuesContext);
  const raw = ctx?.values[fieldKey];
  const checked = raw === true || raw === "true";
  return (
    <AppSwitch
      label={el.label}
      description={el.description}
      checked={checked}
      onCheckedChange={(val) => ctx?.setValue(fieldKey, val)}
      disabled={el.disabled}
    />
  );
}

function ControlledSelect({ el, fieldKey }: { el: SelectElement; fieldKey: string }) {
  const ctx = useContext(FormValuesContext);
  const value = (ctx?.values[fieldKey] ?? el.defaultValue ?? "") as string;
  return (
    <Select
      label={el.label}
      placeholder={el.placeholder}
      hint={el.hint}
      options={el.options}
      value={value}
      disabled={el.disabled}
      onChange={(e) => ctx?.setValue(fieldKey, e.target.value)}
    />
  );
}

function ControlledDateInput({ el, fieldKey }: { el: DateInputElement; fieldKey: string }) {
  const ctx = useContext(FormValuesContext);
  const value = (ctx?.values[fieldKey] ?? el.defaultValue ?? "") as string;
  return (
    <DateInput
      label={el.label}
      hint={el.hint}
      min={el.min}
      max={el.max}
      value={value}
      disabled={el.disabled}
      onChange={(e) => ctx?.setValue(fieldKey, e.target.value)}
    />
  );
}

/* ── Function button ── */

function FunctionButton({ el }: { el: FunctionButtonElement }) {
  const ctx = useContext(FormValuesContext);
  return (
    <Button
      variant={el.variant ?? "default"}
      onClick={() => {
        if (ctx) executeButtonFunction(el.action, ctx.values, ctx.updateValues);
      }}
    >
      {el.label}
    </Button>
  );
}

/* ── Display (computed value) ── */

function DisplayValue({ el }: { el: DisplayElement }) {
  const ctx = useContext(FormValuesContext);
  const result = ctx ? executeReturnFunction(el.fn, ctx.values) : "";

  return (
    <div className="flex flex-col gap-1">
      {el.label && (
        <span className="text-xs font-medium leading-none text-muted-foreground">{el.label}</span>
      )}
      <div className="flex h-9 w-full items-center rounded-md border border-input bg-muted/40 px-3 text-sm font-mono text-foreground select-none tabular-nums">
        {result !== "" ? result : <span className="text-muted-foreground/50">—</span>}
      </div>
    </div>
  );
}

/* ── Conditional wrapper (evaluates `show` field) ── */

function ConditionalElement({
  el,
  index,
  path = "",
}: {
  el: UIElement;
  index: number;
  path?: string;
}) {
  const ctx = useContext(FormValuesContext);
  const showExpr = (el as { show?: string }).show;

  if (showExpr) {
    const visible = ctx ? evaluateBoolExpression(showExpr, ctx.values) : true;
    if (!visible) return null;
  }

  return <>{renderElement(el, index, path)}</>;
}

/* ── Element renderer ── */

function renderElement(el: UIElement, index: number, path = ""): React.ReactNode {
  const pathKey = el.id ?? (path ? `${path}.${index}` : `${index}`);
  const key = el.id ?? index;

  switch (el.type) {
    case "text":
      return (
        <p key={key} className="text-muted-foreground leading-relaxed">
          {el.content}
        </p>
      );

    case "button":
      return (
        <Button key={key} variant={el.variant ?? "default"}>
          {el.label}
        </Button>
      );

    case "link-button":
      return (
        <LinkButton key={key} href={el.href} variant={el.variant ?? "link"} external={el.external}>
          {el.label}
        </LinkButton>
      );

    case "text-input":
      return <ControlledTextInput key={key} el={el} fieldKey={pathKey} />;

    case "number-input":
      return <ControlledNumberInput key={key} el={el} fieldKey={pathKey} />;

    case "switch":
      return <ControlledSwitch key={key} el={el} fieldKey={pathKey} />;

    case "select":
      return <ControlledSelect key={key} el={el} fieldKey={pathKey} />;

    case "date-input":
      return <ControlledDateInput key={key} el={el} fieldKey={pathKey} />;

    case "section":
      return <Section key={key} el={el} path={pathKey} />;

    case "function-button":
      return <FunctionButton key={key} el={el} />;

    case "display":
      return <DisplayValue key={key} el={el} />;
  }
}

/* ── Section ── */

function Section({ el, path }: { el: SectionElement; path: string }) {
  const isRow = el.layout === "row";
  const gap = el.gap ?? 12;
  const columnGap = el.columnGap ?? gap;
  return (
    <section className="flex flex-col gap-2 w-full">
      {el.heading && (
        <h3 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
          {el.heading}
        </h3>
      )}
      {isRow ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${el.children.length}, 1fr)`,
            rowGap: `${gap}px`,
            columnGap: `${columnGap}px`,
          }}
        >
          {el.children.map((child, i) => (
            <ConditionalElement key={child.id ?? i} el={child} index={i} path={path} />
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: `${gap}px` }} className="w-full">
          {el.children.map((child, i) => (
            <ConditionalElement key={child.id ?? i} el={child} index={i} path={path} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ── View-toggle icons ── */

function LayoutIcon() {
  return (
    <svg
      width="15" height="15" viewBox="0 0 15 15" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="1" y="1" width="5.5" height="5.5" rx="1" fill="currentColor" stroke="currentColor" strokeWidth="1.2" />
      <rect x="8.5" y="1" width="5.5" height="5.5" rx="1" fill="currentColor" stroke="currentColor" strokeWidth="1.2" />
      <rect x="1" y="8.5" width="5.5" height="5.5" rx="1" fill="currentColor" stroke="currentColor" strokeWidth="1.2" />
      <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1" fill="currentColor" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg
      width="15" height="15" viewBox="0 0 15 15" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M4.5 4L1 7.5L4.5 11M10.5 4L14 7.5L10.5 11M8.5 2.5L6.5 12.5"
        stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

function CurlyBracesIcon() {
  return (
    <svg
      width="15" height="15" viewBox="0 0 15 15" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M3.5 2C2.67 2 2 2.67 2 3.5v2.75c0 .69-.56 1.25-1.25 1.25C1.44 7.5 2 8.06 2 8.75V11.5C2 12.33 2.67 13 3.5 13M11.5 2c.83 0 1.5.67 1.5 1.5v2.75c0 .69.56 1.25 1.25 1.25-.69 0-1.25.56-1.25 1.25V11.5c0 .83-.67 1.5-1.5 1.5"
        stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  );
}

interface ViewToggleButtonProps {
  active: boolean;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}

function ViewToggleButton({ active, title, onClick, children }: ViewToggleButtonProps) {
  return (
    <ShadButton
      variant={active ? "secondary" : "outline"}
      size="icon-sm"
      title={title}
      onClick={onClick}
      className="border"
    >
      {children}
    </ShadButton>
  );
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ShadButton
      variant="outline"
      size="icon-sm"
      title={label}
      onClick={handleCopy}
      className="absolute top-3 right-3 border bg-white dark:bg-gray-900"
    >
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden>
          <path d="M2 7.5L6 11.5L13 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden>
          {/* back page */}
          <rect x="1.5" y="4.5" width="8" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.2" />
          {/* front page */}
          <rect x="4.5" y="1.5" width="8" height="9" rx="1.2" fill="white" stroke="currentColor" strokeWidth="1.2" className="dark:fill-gray-900" />
        </svg>
      )}
    </ShadButton>
  );
}

/* ── Derived value computation ──
 * Resolves display element results into the values map so subsequent
 * display elements (and show expressions) can reference them by id.
 * Elements are processed in document order, so forward references work
 * as long as a display element is declared before anything that uses it.
 */

function computeDerivedValues(
  elements: UIElement[],
  values: ValuesMap,
  prefix = ""
): ValuesMap {
  const derived = { ...values };
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const key = el.id ?? (prefix ? `${prefix}.${i}` : `${i}`);
    if (el.type === "display") {
      const result = executeReturnFunction(el.fn, derived);
      derived[key] = result;
      // Also index by explicit id so other functions can reference it
      if (el.id && el.id !== key) derived[el.id] = result;
    } else if (el.type === "section") {
      const childDerived = computeDerivedValues(el.children, derived, key);
      Object.assign(derived, childDerived);
    }
  }
  return derived;
}

/* ── Public renderer ── */

interface UiRendererProps {
  schema: UISchema;
  enableFormData?: boolean;
}

export function UiRenderer({ schema, enableFormData = false }: UiRendererProps) {
  const [view, setView] = useState<"ui" | "json" | "html">("ui");
  const [showData, setShowData] = useState(false);
  const htmlOutput = useMemo(() => renderUiSchemaToHtml(schema), [schema]);

  const fields = useMemo(() => collectFields(schema.elements), [schema.elements]);
  const [values, setValues] = useState<ValuesMap>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.defaultValue])),
  );

  const setValue = useCallback((key: string, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateValues = useCallback<UpdateValuesFn>((updater) => {
    setValues(updater);
  }, []);

  // Resolve display element results into the map so chained displays work
  const derivedValues = useMemo(
    () => computeDerivedValues(schema.elements, values),
    [schema.elements, values],
  );

  return (
    <FormValuesContext.Provider value={{ values: derivedValues, setValue, updateValues }}>
      <div className="flex items-start gap-4">
        {/* Schema card */}
        <div className="flex flex-col text-sm border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden" style={{ minWidth: "500px" }}>
          {/* toolbar */}
          <div className="flex items-center justify-between gap-1.5 px-3 py-2 border-b border-gray-200 dark:border-white/10">
            {/* Form data toggle — only relevant in UI view */}
            {enableFormData && view === "ui" ? (
              <ShadButton
                variant={showData ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setShowData((v) => !v)}
                className="text-xs h-7 px-2 gap-1.5"
              >
                <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden>
                  <rect x="1" y="3" width="13" height="2" rx="1" fill="currentColor" />
                  <rect x="1" y="7" width="9" height="2" rx="1" fill="currentColor" />
                  <rect x="1" y="11" width="11" height="2" rx="1" fill="currentColor" />
                </svg>
                Form data
              </ShadButton>
            ) : (
              <div />
            )}
            <div className="flex gap-1.5">
              <ViewToggleButton active={view === "ui"} title="Preview UI" onClick={() => setView("ui")}>
                <LayoutIcon />
              </ViewToggleButton>
              <ViewToggleButton active={view === "json"} title="View JSON" onClick={() => setView("json")}>
                <CurlyBracesIcon />
              </ViewToggleButton>
              <ViewToggleButton active={view === "html"} title="View HTML" onClick={() => setView("html")}>
                <CodeIcon />
              </ViewToggleButton>
            </div>
          </div>

          {/* content */}
          {view === "ui" ? (
            <div
              className="flex flex-col p-4"
              style={{ gap: `${schema.gap ?? 8}px` }}
            >
              {schema.elements.map((el, i) => (
                <ConditionalElement key={el.id ?? i} el={el} index={i} />
              ))}
            </div>
          ) : view === "json" ? (
            <div className="relative bg-gray-50 dark:bg-white/5">
              <pre className="p-4 m-0 text-xs leading-relaxed overflow-x-hidden overflow-y-auto text-gray-700 dark:text-gray-300 whitespace-pre-wrap wrap-break-word" style={{ maxHeight: "600px" }}>
                {JSON.stringify(schema, null, 2)}
              </pre>
              <CopyButton text={JSON.stringify(schema, null, 2)} label="Copy JSON" />
            </div>
          ) : (
            <div className="relative bg-gray-50 dark:bg-white/5">
              <pre className="p-4 m-0 text-xs leading-relaxed overflow-x-hidden overflow-y-auto text-gray-700 dark:text-gray-300 whitespace-pre-wrap wrap-break-word" style={{ maxHeight: "600px" }}>
                {htmlOutput}
              </pre>
              <CopyButton text={htmlOutput} label="Copy HTML" />
            </div>
          )}
        </div>

        {/* Live form data panel — UI view only, shown on demand */}
        {enableFormData && view === "ui" && showData && <FormDataPanel fields={fields} values={derivedValues} />}
      </div>
    </FormValuesContext.Provider>
  );
}
