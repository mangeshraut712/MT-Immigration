import fs from "node:fs";
import path from "node:path";

import { isLocaleTranslationComplete } from "@/i18n/locale-status";
import { routing } from "@/i18n/routing";

type Messages = { [key: string]: string | Messages };

const messagesDir = path.join(process.cwd(), "src/messages");

function load(locale: string): Messages {
  return JSON.parse(fs.readFileSync(path.join(messagesDir, locale + ".json"), "utf8"));
}

function flatten(messages: Messages, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(messages)) {
    if (typeof value === "string") out.set(prefix + key, value);
    else for (const [k, v] of flatten(value, prefix + key + ".")) out.set(k, v);
  }
  return out;
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{\s*([A-Za-z0-9_]+)/g)].map((m) => m[1]).sort();
}

const english = flatten(load("en"));
const otherLocales = routing.locales.filter((locale) => locale !== "en");

describe("message bundles", () => {
  it("has a bundle for every routed locale and no unrouted bundles", () => {
    const bundles = fs.readdirSync(messagesDir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
    expect([...bundles].sort()).toEqual([...routing.locales].sort());
  });

  it("only marks routed locales as fully translated", () => {
    for (const locale of routing.locales) expect(isLocaleTranslationComplete(locale)).toBe(true);
    expect(isLocaleTranslationComplete("fr")).toBe(false);
  });

  it.each(otherLocales)("%s has exactly the English keys, none of them blank", (locale) => {
    const messages = flatten(load(locale));
    const missing = [...english.keys()].filter((key) => !messages.has(key));
    const extra = [...messages.keys()].filter((key) => !english.has(key));
    const blank = [...messages].filter(([key, value]) => !value.trim() && english.get(key)?.trim()).map(([key]) => key);

    expect({ missing, extra, blank }).toEqual({ missing: [], extra: [], blank: [] });
  });

  it.each(otherLocales)("%s keeps the same ICU placeholders as English", (locale) => {
    const messages = flatten(load(locale));
    const mismatched = [...english]
      .filter(([key, text]) => messages.has(key) && placeholders(text).join() !== placeholders(messages.get(key)!).join())
      .map(([key]) => key);

    expect(mismatched).toEqual([]);
  });
});
