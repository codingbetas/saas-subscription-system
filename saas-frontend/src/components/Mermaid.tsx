"use client";
import { useEffect, useRef } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  securityLevel: "loose",
});

export default function MermaidDiagram({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && chart) {
      ref.current.innerHTML = "";
      const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
      
      mermaid.render(id, chart).then(({ svg }) => {
        if (ref.current) {
          ref.current.innerHTML = svg;
        }
      }).catch((err) => {
        console.error("Mermaid rendering failed:", err);
        if (ref.current) {
          ref.current.innerHTML = `<pre class="text-red-400">${chart}</pre>`;
        }
      });
    }
  }, [chart]);

  return <div ref={ref} className="flex justify-center overflow-x-auto my-4 w-full" />;
}