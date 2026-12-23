"use client";
import { useEffect, useRef, useState } from "react";

const origin = "https://www.tiktok.com";
export const openVideo = (id: string) =>
  dispatchEvent(new CustomEvent("video:open", { detail: id }));

/** TikTok's official player, driven by its documented postMessage API. */
export function usePlayer(id: string | null) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setStarted(false);
    setMuted(false);
    setFailed(false);
    const listen = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== frame.current?.contentWindow)
        return;
      const { type, value } = e.data ?? {};
      if (type === "onStateChange") {
        setPlaying(value === 1 || value === 3);
        if (value === 1) setStarted(true);
      }
      if (type === "onMute") setMuted(Boolean(value));
      if (type === "onPlayerError") setFailed(true);
    };
    addEventListener("message", listen);
    return () => removeEventListener("message", listen);
  }, [id]);

  const send = (type: "play" | "pause" | "mute" | "unMute") =>
    frame.current?.contentWindow?.postMessage(
      { "x-tiktok-player": true, type },
      origin,
    );
  return { frame, playing, started, muted, failed, send };
}

export function PlayerFrame({
  id,
  title,
  autoplay,
  controls,
  ref,
}: {
  id: string;
  title: string;
  autoplay: boolean;
  controls: boolean;
  ref?: React.Ref<HTMLIFrameElement>;
}) {
  const query = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    controls: controls ? "1" : "0",
    play_button: controls ? "1" : "0",
    loop: "1",
    rel: "0",
  });
  return (
    <iframe
      ref={ref}
      src={`${origin}/player/v1/${id}?${query}`}
      title={"TikTok video: " + title}
      loading="lazy"
      allow="autoplay; fullscreen; encrypted-media"
    />
  );
}
