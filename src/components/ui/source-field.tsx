"use client";

import { useEffect, useRef } from "react";

const KEY = "visit-source";

/** Remembers how this visit began: a campaign tag, the referring site, or direct. */
function visitSource(): string {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return saved;
    const campaign = new URLSearchParams(location.search).get("utm_source");
    const referrer = document.referrer ? new URL(document.referrer).hostname : "";
    const source =
      campaign || (referrer && referrer !== location.hostname ? referrer : "") || "Direct";
    sessionStorage.setItem(KEY, source);
    return source;
  } catch {
    return "Direct";
  }
}

export function SourceTracker() {
  useEffect(() => {
    visitSource();
  }, []);
  return null;
}

export function SourceField() {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current) input.current.value = visitSource();
  }, []);
  return <input ref={input} type="hidden" name="source" />;
}
