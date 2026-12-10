const BLOCKED_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
  "svg",
  "math",
  "meta",
  "link",
  "base",
]);

const URL_ATTRS = new Set(["href", "src", "xlink:href", "action", "poster"]);

function isSafeUrl(rawUrl: string, allowDataImage: boolean): boolean {
  const normalized = [...rawUrl.trim()]
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code > 32 && code !== 127;
    })
    .join("");
  if (!normalized) return true;

  if (
    normalized.startsWith("/") ||
    normalized.startsWith("#") ||
    normalized.startsWith("./") ||
    normalized.startsWith("../")
  ) {
    return !normalized.startsWith("//");
  }

  const lower = normalized.toLowerCase();
  if (
    lower.startsWith("https:") ||
    lower.startsWith("http:") ||
    lower.startsWith("mailto:")
  ) {
    return true;
  }

  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp|avif);/i.test(lower)) {
    return true;
  }

  // Allow relative paths without a scheme (no colon before first slash/query/hash)
  return !/^[a-z][a-z0-9+.-]*:/i.test(lower);
}

/**
 * Sanitizes editorial rich-text HTML before rendering with dangerouslySetInnerHTML
 * or loading into the rich-text editor.
 */
export function sanitizeEditorialHtml(html: string): string {
  if (!html) return "";
  if (typeof DOMParser === "undefined") {
    return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const elements = Array.from(doc.body.querySelectorAll("*"));
    for (const el of elements) {
      const tag = el.tagName.toLowerCase();
      if (BLOCKED_TAGS.has(tag)) {
        el.remove();
        continue;
      }

      const attrs = Array.from(el.attributes);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (name.startsWith("on") || name === "srcdoc" || name === "formaction") {
          el.removeAttribute(attr.name);
          continue;
        }

        if (URL_ATTRS.has(name)) {
          const allowDataImage = tag === "img" && name === "src";
          if (!isSafeUrl(attr.value, allowDataImage)) {
            el.removeAttribute(attr.name);
          }
        }
      }

      if (tag === "a" && el.getAttribute("target") === "_blank") {
        el.setAttribute("rel", "noopener noreferrer");
      }
    }

    return doc.body.innerHTML;
  } catch {
    return "";
  }
}
