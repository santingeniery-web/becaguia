"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ExternalLink, ShieldCheck } from "lucide-react";

export function isOfficialUrl(href: string): boolean {
  try {
    const host = new URL(href).hostname;
    return /(^|\.)gob\.pe$/.test(host) || /(^|\.)edu\.pe$/.test(host);
  } catch {
    return false;
  }
}

export function Markdown({ text }: { text: string }) {
  return (
    <div className="prose-chat break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={["img", "iframe", "script", "style"]}
        components={{
          a: ({ href, children }) => {
            const url = href ?? "";
            const internal = url.startsWith("/");
            const official = !internal && isOfficialUrl(url);
            return (
              <a
                href={url}
                {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer nofollow" })}
                className="inline-flex items-baseline gap-1"
              >
                {children}
                {official && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-accent-soft px-1 text-[10px] font-semibold uppercase text-accent-strong no-underline">
                    <ShieldCheck size={10} aria-hidden /> oficial
                  </span>
                )}
                {!internal && !official && <ExternalLink size={11} aria-label="(enlace externo)" />}
              </a>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
