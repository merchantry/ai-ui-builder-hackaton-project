"use client";

import { useState } from "react";
import { Button as ShadButton } from "@/components/ui/button";
import type { SelectOption } from "@/types/ui-schema";

/* ── Field descriptor ── */

export interface FieldDescriptor {
  key: string;
  label: string;
  type: "text-input" | "number-input" | "switch" | "select" | "date-input" | "display";
  options?: SelectOption[];
  password?: boolean;
  defaultValue: string | boolean;
}

/* ── Helpers ── */

function formatFieldValue(field: FieldDescriptor, value: string | boolean): string {
  if (field.type === "switch") {
    return (value as boolean) ? "On" : "Off";
  }
  if (!value && value !== false) return "—";
  if (field.type === "select") {
    const opt = field.options?.find((o) => o.value === (value as string));
    return opt?.label ?? (value as string);
  }
  if (field.type === "text-input" && field.password) {
    return "••••••••";
  }
  if (field.type === "date-input") {
    const parts = (value as string).split("-").map(Number);
    if (parts.length === 3 && parts.every((n) => !isNaN(n))) {
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
    return value as string;
  }
  return value as string;
}

/* ── Icons ── */

function ListIcon() {
  return (
    <svg
      width="15" height="15" viewBox="0 0 15 15" fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="1" y="2.5" width="13" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="1" y="6.5" width="13" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="1" y="10.5" width="13" height="1.5" rx="0.75" fill="currentColor" />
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

/* ── Internal sub-components ── */

function ViewToggleButton({
  active,
  title,
  onClick,
  children,
}: {
  active: boolean;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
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
          <path
            d="M2 7.5L6 11.5L13 3.5"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden>
          <rect x="1.5" y="4.5" width="8" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.2" />
          <rect x="4.5" y="1.5" width="8" height="9" rx="1.2" fill="white" stroke="currentColor" strokeWidth="1.2" className="dark:fill-gray-900" />
        </svg>
      )}
    </ShadButton>
  );
}

/* ── FormDataPanel ── */

interface FormDataPanelProps {
  fields: FieldDescriptor[];
  values: Record<string, string | boolean>;
}

export function FormDataPanel({ fields, values }: FormDataPanelProps) {
  const [view, setView] = useState<"readable" | "json">("readable");

  const jsonData = Object.fromEntries(
    fields.map((field) => {
      const raw = values[field.key] ?? field.defaultValue;
      // Emit display (computed) values as numbers in JSON when possible
      if (field.type === "display") {
        const n = Number(raw);
        return [field.key, !isNaN(n) && raw !== "" ? n : raw];
      }
      return [field.key, raw];
    }),
  );
  const jsonString = JSON.stringify(jsonData, null, 2);

  return (
    <div
      className="flex flex-col text-sm border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden"
      style={{ width: 240, alignSelf: "flex-start" }}
    >
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-gray-200 dark:border-white/10 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider opacity-50">
          Form data
        </span>
        <div className="flex gap-1">
          <ViewToggleButton
            active={view === "readable"}
            title="Human readable"
            onClick={() => setView("readable")}
          >
            <ListIcon />
          </ViewToggleButton>
          <ViewToggleButton
            active={view === "json"}
            title="JSON format"
            onClick={() => setView("json")}
          >
            <CurlyBracesIcon />
          </ViewToggleButton>
        </div>
      </div>

      {/* Body */}
      {fields.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs opacity-40">
          No interactive fields in this schema
        </p>
      ) : view === "readable" ? (
        <div className="flex flex-col divide-y divide-gray-100 dark:divide-white/5">
          {fields.map((field) => {
            if (field.type === "display") {
              const result = (values[field.key] as string) || "";
              return (
                <div
                  key={field.key}
                  className="px-4 py-3 flex flex-col gap-0.5 bg-gray-50/60 dark:bg-white/[0.03]"
                >
                  <span className="text-xs opacity-50 truncate flex items-center gap-1.5">
                    {field.label}
                    <span className="font-mono text-[9px] bg-gray-200 dark:bg-white/10 px-1 py-px rounded leading-none">
                      fx
                    </span>
                  </span>
                  <span className={`font-medium font-mono leading-snug tabular-nums wrap-break-word ${result ? "" : "opacity-25"}`}>
                    {result || "—"}
                  </span>
                </div>
              );
            }

            const raw = values[field.key] ?? field.defaultValue;
            const display = formatFieldValue(field, raw);
            const isEmpty = display === "—";
            return (
              <div key={field.key} className="px-4 py-3 flex flex-col gap-0.5">
                <span className="text-xs opacity-50 truncate">{field.label}</span>
                <span
                  className={`font-medium leading-snug wrap-break-word ${
                    isEmpty ? "opacity-25" : ""
                  } ${field.type === "switch" ? (raw ? "text-blue-600 dark:text-blue-400" : "") : ""}`}
                >
                  {display}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative bg-gray-50 dark:bg-white/5">
          <pre
            className="p-4 m-0 text-xs leading-relaxed overflow-x-hidden overflow-y-auto text-gray-700 dark:text-gray-300 whitespace-pre-wrap wrap-break-word"
            style={{ maxHeight: "400px" }}
          >
            {jsonString}
          </pre>
          <CopyButton text={jsonString} label="Copy JSON" />
        </div>
      )}
    </div>
  );
}
