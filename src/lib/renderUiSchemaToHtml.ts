import type { UIElement, UISchema } from "@/types/ui-schema";

function escHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const BUTTON_STYLES: Record<string, string> = {
  default:
    "display:inline-flex;align-items:center;justify-content:center;padding:8px 16px;border-radius:6px;border:none;background:#18181b;color:#fff;font-size:14px;font-weight:500;cursor:pointer;line-height:1;",
  secondary:
    "display:inline-flex;align-items:center;justify-content:center;padding:8px 16px;border-radius:6px;border:none;background:#f4f4f5;color:#18181b;font-size:14px;font-weight:500;cursor:pointer;line-height:1;",
  outline:
    "display:inline-flex;align-items:center;justify-content:center;padding:8px 16px;border-radius:6px;border:1px solid #e4e4e7;background:transparent;color:#18181b;font-size:14px;font-weight:500;cursor:pointer;line-height:1;",
  ghost:
    "display:inline-flex;align-items:center;justify-content:center;padding:8px 16px;border-radius:6px;border:none;background:transparent;color:#18181b;font-size:14px;font-weight:500;cursor:pointer;line-height:1;",
  destructive:
    "display:inline-flex;align-items:center;justify-content:center;padding:8px 16px;border-radius:6px;border:none;background:#ef4444;color:#fff;font-size:14px;font-weight:500;cursor:pointer;line-height:1;",
  link:
    "display:inline-flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;color:#18181b;font-size:14px;font-weight:500;cursor:pointer;text-decoration:underline;line-height:1;",
};

function renderElementHtml(el: UIElement, path: string, indent: string): string {
  const ii = indent + "  ";

  switch (el.type) {
    case "text":
      return `${indent}<p style="color:#6b7280;line-height:1.6;margin:0;">${escHtml(el.content)}</p>`;

    case "button": {
      const style = BUTTON_STYLES[el.variant ?? "default"] ?? BUTTON_STYLES.default;
      return `${indent}<button type="button" style="${style}">${escHtml(el.label)}</button>`;
    }

    case "link-button": {
      const style = BUTTON_STYLES[el.variant ?? "link"] ?? BUTTON_STYLES.link;
      const target = el.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `${indent}<a href="${escHtml(el.href)}"${target} style="${style}">${escHtml(el.label)}</a>`;
    }

    case "text-input": {
      const inputId = el.id ? escHtml(el.id) : `input-${path}`;
      const inputStyle =
        "width:100%;padding:8px 12px;border:1px solid #e4e4e7;border-radius:6px;font-size:14px;outline:none;box-sizing:border-box;";
      const parts: string[] = [`${indent}<div style="display:flex;flex-direction:column;gap:4px;">`];
      if (el.label) {
        parts.push(
          `${ii}<label for="${inputId}" style="font-size:14px;font-weight:500;">${escHtml(el.label)}</label>`
        );
      }
      const typeAttr = el.password ? 'type="password"' : 'type="text"';
      const placeholderAttr = el.placeholder ? ` placeholder="${escHtml(el.placeholder)}"` : "";
      const valueAttr = el.defaultValue ? ` value="${escHtml(el.defaultValue)}"` : "";
      parts.push(`${ii}<input id="${inputId}" ${typeAttr}${placeholderAttr}${valueAttr} style="${inputStyle}" />`);
      if (el.hint) {
        parts.push(`${ii}<span style="font-size:12px;color:#6b7280;">${escHtml(el.hint)}</span>`);
      }
      parts.push(`${indent}</div>`);
      return parts.join("\n");
    }

    case "number-input": {
      const inputId = el.id ? escHtml(el.id) : `input-${path}`;
      const inputStyle =
        "width:100%;padding:8px 12px;border:1px solid #e4e4e7;border-radius:6px;font-size:14px;outline:none;box-sizing:border-box;";
      const parts: string[] = [`${indent}<div style="display:flex;flex-direction:column;gap:4px;">`];
      if (el.label) {
        parts.push(
          `${ii}<label for="${inputId}" style="font-size:14px;font-weight:500;">${escHtml(el.label)}</label>`
        );
      }
      const placeholderAttr = el.placeholder ? ` placeholder="${escHtml(el.placeholder)}"` : "";
      const minAttr = el.min !== undefined ? ` min="${el.min}"` : "";
      const maxAttr = el.max !== undefined ? ` max="${el.max}"` : "";
      parts.push(
        `${ii}<input id="${inputId}" type="number"${placeholderAttr}${minAttr}${maxAttr} style="${inputStyle}" />`
      );
      if (el.hint) {
        parts.push(`${ii}<span style="font-size:12px;color:#6b7280;">${escHtml(el.hint)}</span>`);
      }
      parts.push(`${indent}</div>`);
      return parts.join("\n");
    }

    case "switch": {
      const inputId = el.id ? escHtml(el.id) : `switch-${path}`;
      const checkedAttr = el.defaultChecked ? " checked" : "";
      const disabledAttr = el.disabled ? " disabled" : "";
      const parts: string[] = [`${indent}<div style="display:flex;align-items:center;gap:8px;">`];
      parts.push(
        `${ii}<input id="${inputId}" type="checkbox"${checkedAttr}${disabledAttr} style="width:16px;height:16px;cursor:pointer;" />`
      );
      if (el.label) {
        const labelStyle = el.disabled
          ? "font-size:14px;font-weight:500;opacity:0.5;"
          : "font-size:14px;font-weight:500;cursor:pointer;";
        parts.push(
          `${ii}<label for="${inputId}" style="${labelStyle}">${escHtml(el.label)}</label>`
        );
      }
      if (el.description) {
        parts.push(`${ii}<span style="font-size:12px;color:#6b7280;">${escHtml(el.description)}</span>`);
      }
      parts.push(`${indent}</div>`);
      return parts.join("\n");
    }

    case "select": {
      const selectId = el.id ? escHtml(el.id) : `select-${path}`;
      const selectStyle =
        "width:100%;padding:8px 40px 8px 12px;border:1px solid #52525b;border-radius:8px;font-size:14px;outline:none;box-sizing:border-box;background:#27272a;color:#ededed;cursor:pointer;";
      const disabledAttr = el.disabled ? " disabled" : "";
      const parts: string[] = [`${indent}<div style="display:flex;flex-direction:column;gap:4px;">`];
      if (el.label) {
        parts.push(
          `${ii}<label for="${selectId}" style="font-size:14px;font-weight:500;">${escHtml(el.label)}</label>`
        );
      }
      parts.push(`${ii}<select id="${selectId}"${disabledAttr} style="${selectStyle}">`);
      if (el.placeholder) {
        parts.push(`${ii}  <option value="" disabled selected style="background:#27272a;color:#a1a1aa;">${escHtml(el.placeholder)}</option>`);
      }
      for (const opt of el.options) {
        const selectedAttr = el.defaultValue === opt.value ? " selected" : "";
        parts.push(`${ii}  <option value="${escHtml(opt.value)}"${selectedAttr} style="background:#27272a;color:#ededed;">${escHtml(opt.label)}</option>`);
      }
      parts.push(`${ii}</select>`);
      if (el.hint) {
        parts.push(`${ii}<span style="font-size:12px;color:#6b7280;">${escHtml(el.hint)}</span>`);
      }
      parts.push(`${indent}</div>`);
      return parts.join("\n");
    }

    case "date-input": {
      const inputId = el.id ? escHtml(el.id) : `date-${path}`;
      const inputStyle =
        "width:100%;padding:8px 12px;border:1px solid #e4e4e7;border-radius:6px;font-size:14px;outline:none;box-sizing:border-box;";
      const parts: string[] = [`${indent}<div style="display:flex;flex-direction:column;gap:4px;">`];
      if (el.label) {
        parts.push(
          `${ii}<label for="${inputId}" style="font-size:14px;font-weight:500;">${escHtml(el.label)}</label>`
        );
      }
      const minAttr = el.min ? ` min="${escHtml(el.min)}"` : "";
      const maxAttr = el.max ? ` max="${escHtml(el.max)}"` : "";
      const valueAttr = el.defaultValue ? ` value="${escHtml(el.defaultValue)}"` : "";
      const disabledDateAttr = el.disabled ? " disabled" : "";
      parts.push(
        `${ii}<input id="${inputId}" type="date"${minAttr}${maxAttr}${valueAttr}${disabledDateAttr} style="${inputStyle}" />`
      );
      if (el.hint) {
        parts.push(`${ii}<span style="font-size:12px;color:#6b7280;">${escHtml(el.hint)}</span>`);
      }
      parts.push(`${indent}</div>`);
      return parts.join("\n");
    }

    case "section": {
      const gap = el.gap ?? 12;
      const columnGap = el.columnGap ?? gap;
      const parts: string[] = [
        `${indent}<section style="display:flex;flex-direction:column;gap:8px;width:100%;">`,
      ];
      if (el.heading) {
        parts.push(
          `${ii}<h3 style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#6b7280;margin:0;">${escHtml(el.heading)}</h3>`
        );
      }
      if (el.layout === "row") {
        parts.push(
          `${ii}<div style="display:grid;grid-template-columns:repeat(${el.children.length},1fr);row-gap:${gap}px;column-gap:${columnGap}px;">`
        );
      } else {
        parts.push(`${ii}<div style="display:flex;flex-direction:column;gap:${gap}px;width:100%;">`);
      }
      el.children.forEach((child, i) => {
        parts.push(renderElementHtml(child, `${path}-${i}`, indent + "    "));
      });
      parts.push(`${ii}</div>`);
      parts.push(`${indent}</section>`);
      return parts.join("\n");
    }

    default:
      return "";
  }
}

export function renderUiSchemaToHtml(schema: UISchema): string {
  const gap = schema.gap ?? 8;
  const lines: string[] = [
    `<div style="min-height:100vh;background:#3d3d3d;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;">`,
    `  <div style="width:100%;max-width:500px;display:flex;flex-direction:column;gap:${gap}px;font-family:system-ui,-apple-system,sans-serif;border:1px solid rgba(255,255,255,0.1);border-radius:12px;overflow:hidden;padding:16px;">`,
  ];
  schema.elements.forEach((el, i) => {
    lines.push(renderElementHtml(el, String(i), "    "));
  });
  lines.push("  </div>");
  lines.push("</div>");
  return lines.join("\n");
}
