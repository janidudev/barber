"use client";
import { useEffect, useRef, useState } from "react";
import { fades, guards, strokes, zone } from "@/lib/fade";

const weights = [0.9, 1.4, 1.9, 2.5, 3.1, 3.8];

export function FadeGuide({ booking }: { booking: string }) {
  const [stop, setStop] = useState(2);
  const [level, setLevel] = useState(2);
  const shown = useRef(2);

  // Glide to the chosen stop so the blend visibly moves up or down the head.
  useEffect(() => {
    const from = shown.current;
    if (from === stop) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = still ? 1 : Math.min(1, Math.max(0, (now - start) / 380));
      shown.current = from + (stop - from) * (1 - (1 - t) ** 3);
      setLevel(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [stop]);

  const fade = fades[stop];
  const { skin, full } = zone(level);
  // Spread over the blend, but never so tight that the numbers touch.
  const gap = Math.max(25, (skin - full) / (guards.length - 1));
  return (
    <section id="styles" className="guide" aria-labelledby="guide-title">
      <div className="guide-head">
        <h2 id="guide-title">Where does your fade start?</h2>
        <p>
          Drag to compare, then ask for it by name. This is a drawing, not a
          client photo.
        </p>
      </div>

      <svg
        className="guide-figure"
        viewBox="90 10 580 610"
        role="img"
        aria-label={"Diagram of a " + fade.name.toLowerCase()}
      >
        <defs>
          <clipPath id="hairline">
            <path d="M158 178L112 150C120 60 200 0 330 0 490 0 590 110 574 240 566 326 526 392 486 436L418 440C410 420 404 402 400 384 408 350 404 292 372 284 344 278 326 296 322 326L316 372 288 368C290 330 286 296 270 268 262 250 250 246 238 240 226 216 200 196 158 178Z" />
          </clipPath>
        </defs>
        <path
          className="guide-outline"
          d="M158 178C150 206 150 232 146 254 142 268 146 280 142 292 132 316 112 336 108 350 108 362 126 364 134 368 136 380 128 386 126 396 128 404 136 406 138 410 132 416 128 424 134 434 142 444 136 456 138 470 144 498 172 508 204 502 240 494 272 476 296 452M288 480C292 530 284 590 262 640M486 436C486 500 500 560 540 610"
        />
        <path
          className="guide-outline"
          d="M330 366C322 330 336 298 364 300 394 304 398 344 382 368 372 384 368 404 350 404 338 404 334 386 330 366M342 344C344 322 366 316 374 332 378 346 362 354 358 372"
        />
        <g clipPath="url(#hairline)" className="guide-hair">
          {strokes(level).map((d, i) => (
            <path key={i} d={d} strokeWidth={weights[i]} />
          ))}
        </g>
        <g className="guide-guards" aria-hidden>
          {guards.map((g, i) => {
            const y = (skin + full) / 2 + 56 + gap * (2.5 - i);
            return (
              <g key={g} transform={`translate(0 ${y.toFixed(1)})`}>
                <path d="M572 0H606" />
                <text x="616" y="7">
                  {g}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      <div className="guide-panel">
        <p className="guide-name" aria-live="polite">
          {fade.name}
        </p>
        <p className="guide-text">{fade.text}</p>
        <label className="sr-only" htmlFor="fade-height">
          Fade height
        </label>
        <input
          id="fade-height"
          className="cut-range"
          type="range"
          min={0}
          max={fades.length - 1}
          value={stop}
          aria-valuetext={fade.name}
          onChange={(e) => setStop(Number(e.target.value))}
        />
        <div className="guide-stops" aria-hidden>
          {fades.map((f, i) => (
            <button
              key={f.slug}
              type="button"
              tabIndex={-1}
              data-on={i === stop || undefined}
              onClick={() => setStop(i)}
            >
              {f.name.replace(" fade", "")}
            </button>
          ))}
        </div>
        <a className="book" href={booking} data-style={fade.slug}>
          Book a {fade.name.toLowerCase()}
        </a>
        <p className="guide-note">
          Numbers show clipper guard sizes, from 0 at the skin. Textured, curly
          or classic on top? Add it to your request.
        </p>
      </div>
    </section>
  );
}
