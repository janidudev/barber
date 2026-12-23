"use client";
import { useEffect, useRef, useState } from "react";
import { openVideo, PlayerFrame, usePlayer } from "./tiktok-player";

export type Clip = { id: string; title: string; date: string; url: string };
export type ReelClip = Clip & { style: string };

export function VideoReel({ clips }: { clips: ReelClip[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const current = near ? clips[active].id : null;
  const { frame, playing, started, muted, failed, send } = usePlayer(current);

  // No TikTok request until the reel is about to be seen.
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          seen.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    if (list.current) seen.observe(list.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const pause = () => send("pause");
    addEventListener("video:open", pause);
    return () => removeEventListener("video:open", pause);
  });

  // One player at a time: it follows the card that has been swiped to.
  const settle = useRef(0);
  const onScroll = () => {
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const el = list.current;
      if (!el) return;
      const room = el.scrollWidth - el.clientWidth;
      const next = room
        ? Math.round((el.scrollLeft / room) * (clips.length - 1))
        : active;
      if (next !== active) {
        setAutoplay(false);
        setActive(next);
      }
    }, 140);
  };
  const step = (by: number) => {
    const card = list.current?.children[0] as HTMLElement | undefined;
    if (card) list.current?.scrollBy({ left: by * (card.offsetWidth + 16) });
  };
  // TikTok ignores commands until a video has started once, so the first play
  // reloads the player with autoplay. After that, messages control it.
  const toggle = (i: number) => {
    if (i !== active || !started) {
      setNear(true);
      setAutoplay(true);
      setActive(i);
    } else send(playing ? "pause" : "play");
  };

  return (
    <>
      <div className="reel-nav">
        <button type="button" onClick={() => step(-1)}>
          Previous
        </button>
        <button type="button" onClick={() => step(1)}>
          Next
        </button>
      </div>
      <ul ref={list} className="reel" onScroll={onScroll}>
        {clips.map((clip, i) => {
          const on = i === active;
          return (
            <li key={clip.id}>
              <div className="reel-frame">
                {on && current ? (
                  <PlayerFrame
                    key={String(autoplay)}
                    ref={frame}
                    id={clip.id}
                    title={clip.title}
                    autoplay={autoplay}
                    controls={false}
                  />
                ) : (
                  <button
                    type="button"
                    className="reel-poster"
                    onClick={() => toggle(i)}
                    aria-label={"Play: " + clip.title}
                  >
                    {/* The style, cut down line by line like the headline. */}
                    <span
                      className="poster-fade"
                      style={
                        { "--n": clip.style.length } as React.CSSProperties
                      }
                      aria-hidden
                    >
                      {[900, 450, 100].map((weight) => (
                        <span key={weight} style={{ fontWeight: weight }}>
                          {[...clip.style].map((letter, at) => (
                            <span key={at}>{letter}</span>
                          ))}
                        </span>
                      ))}
                    </span>
                    <span className="poster-title">{clip.title}</span>
                    <span className="reel-play">Play</span>
                  </button>
                )}
              </div>
              <div className="reel-meta">
                <p>
                  {on && current && <>{clip.title} </>}
                  <span>{clip.date}</span>
                </p>
                <div className="reel-controls">
                  {on && current && (
                    <button type="button" onClick={() => toggle(i)}>
                      {playing ? "Pause" : "Play"}
                    </button>
                  )}
                  {on && started && (
                    <button
                      type="button"
                      onClick={() => send(muted ? "unMute" : "mute")}
                    >
                      {muted ? "Sound on" : "Sound off"}
                    </button>
                  )}
                  <button type="button" onClick={() => openVideo(clip.id)}>
                    Expand
                  </button>
                  <a href={clip.url} target="_blank" rel="noopener">
                    TikTok
                  </a>
                </div>
                {on && failed && (
                  <p role="status">
                    This video will not load here. Watch it on TikTok instead.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
