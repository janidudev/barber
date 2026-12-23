"use client";
import { useState } from "react";
import { openVideo } from "./tiktok-player";
import type { Clip } from "./video-reel";

export function VideoIndex({
  clips,
  tags,
}: {
  clips: (Clip & { tags: string[] })[];
  tags: string[];
}) {
  const [tag, setTag] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const shown = tag ? clips.filter((c) => c.tags.includes(tag)) : clips;
  return (
    <div>
      <div className="index-filter" role="group" aria-label="Filter by style">
        {[null, ...tags].map((t) => (
          <button
            key={t ?? "all"}
            type="button"
            aria-pressed={t === tag}
            onClick={() => setTag(t)}
          >
            {t ?? "All"}
            <sup>
              {t
                ? clips.filter((c) => c.tags.includes(t)).length
                : clips.length}
            </sup>
          </button>
        ))}
      </div>
      <ul className="index-list">
        {shown.map((clip, i) => (
          <li key={clip.id} hidden={!all && i >= 5}>
            {/* Without JavaScript this is a plain link to the original post. */}
            <a
              href={clip.url}
              target="_blank"
              rel="noopener"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                openVideo(clip.id);
              }}
            >
              <span className="index-title">{clip.title}</span>
              <span className="index-tags">{clip.tags.join(", ")}</span>
              <time>{clip.date}</time>
              <span className="index-play">Play</span>
            </a>
          </li>
        ))}
      </ul>
      {shown.length > 5 && (
        <button
          type="button"
          className="index-more"
          aria-expanded={all}
          onClick={() => setAll(!all)}
        >
          {all ? "Show fewer" : `Show all ${shown.length}`}
        </button>
      )}
    </div>
  );
}
