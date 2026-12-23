"use client";
import { useEffect, useRef, useState } from "react";
import { PlayerFrame } from "./tiktok-player";
import type { Clip } from "./video-reel";

export function VideoDialog({ clips }: { clips: Clip[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [id, setId] = useState<string | null>(null);
  const clip = clips.find((c) => c.id === id);

  useEffect(() => {
    const open = (e: Event) => {
      setId((e as CustomEvent<string>).detail);
      dialog.current?.showModal();
    };
    addEventListener("video:open", open);
    return () => removeEventListener("video:open", open);
  }, []);

  return (
    <dialog
      ref={dialog}
      className="player"
      aria-label={clip?.title ?? "Video"}
      onClose={() => setId(null)}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      {clip && (
        <div>
          <div className="player-bar">
            <p>{clip.title}</p>
            <button type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
          <PlayerFrame id={clip.id} title={clip.title} autoplay controls />
          <a
            className="cut-link"
            href={clip.url}
            target="_blank"
            rel="noopener"
          >
            Open on TikTok
          </a>
        </div>
      )}
    </dialog>
  );
}
