"use client";
import { useEffect, useRef, useState } from "react";

// Desktop draws the art much larger, so it gets sharper files.
const large = "(min-width: 64rem)";
const still = "(prefers-reduced-motion: reduce)";

/**
 * The still picture arrives with the page. The video is fetched afterwards,
 * plays once, and pauses whenever it is off screen. It stays invisible until it
 * has a moving frame, so phones never show their own video placeholder.
 */
export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [src, setSrc] = useState<string>();
  const [moving, setMoving] = useState(false);
  const [state, setState] = useState<
    "waiting" | "playing" | "paused" | "ended"
  >("waiting");

  useEffect(() => {
    const saving = (navigator as { connection?: { saveData?: boolean } })
      .connection?.saveData;
    if (saving || matchMedia(still).matches) return;
    const start = () =>
      setSrc(matchMedia(large).matches ? "/hero/cut-lg.mp4" : "/hero/cut.mp4");
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => removeEventListener("load", start);
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) el.pause();
      else if (!stopped.current && !el.ended)
        el.play().catch(() => setState("paused"));
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [src]);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    stopped.current = state === "playing";
    if (stopped.current) el.pause();
    else el.play().catch(() => setState("paused"));
  };

  return (
    <div className="hero-art">
      <div className="hero-frame">
        <picture>
          <source media={`${large} and ${still}`} srcSet="/hero/end-lg.webp" />
          <source media={still} srcSet="/hero/end.webp" />
          <source media={large} srcSet="/hero/start-lg.webp" />
          <img
            src="/hero/start.webp"
            alt="Drawing of a barber’s clippers cutting a skin fade"
            width={600}
            height={720}
            fetchPriority="high"
          />
        </picture>
        {src && (
          <video
            ref={video}
            src={src}
            width={600}
            height={720}
            muted
            playsInline
            preload="auto"
            aria-hidden
            data-moving={moving || undefined}
            onTimeUpdate={(e) => {
              if (e.currentTarget.currentTime > 0) setMoving(true);
            }}
            onPlaying={() => setState("playing")}
            onPause={(e) =>
              setState(e.currentTarget.ended ? "ended" : "paused")
            }
            onEnded={() => setState("ended")}
          />
        )}
      </div>
      {state !== "waiting" && (
        <button type="button" onClick={toggle}>
          {state === "playing"
            ? "Pause"
            : state === "ended"
              ? "Replay"
              : "Play"}
        </button>
      )}
    </div>
  );
}
