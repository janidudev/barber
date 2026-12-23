import { site } from "@/lib/site";
import {
  hasUnapproved,
  postedLabel,
  postUrl,
  tags,
  videos,
} from "@/lib/videos";
import { VideoDialog } from "./video-dialog";
import { VideoIndex } from "./video-index";
import { VideoReel } from "./video-reel";

const clips = videos.map(({ id, title, tags }) => ({
  id,
  title,
  tags,
  date: postedLabel(id),
  url: postUrl(id),
}));
const featured = new Set(videos.filter((v) => v.featured).map((v) => v.id));
const reel = clips
  .filter((c) => featured.has(c.id))
  .map(({ tags, ...clip }) => ({ ...clip, style: tags[0] ?? "Cut" }));

/** The reel. Renders nothing until at least one post is approved. */
export function Reel() {
  if (!reel.length) return null;
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      {hasUnapproved && (
        <p className="sample-note">Preview: videos awaiting approval.</p>
      )}
      <h2 id="work-title">Fresh from the chair.</h2>
      <VideoReel clips={reel} />
      <a
        className="cut-link is-drawn"
        href={site.tiktok.url}
        target="_blank"
        rel="noopener"
      >
        Follow {site.tiktok.handle} on TikTok
      </a>
    </section>
  );
}

export function WorkIndex() {
  if (!clips.length) return null;
  return (
    <section className="index" aria-labelledby="index-title">
      <h2 id="index-title">Find a cut like yours</h2>
      <VideoIndex
        clips={clips}
        tags={tags.filter((t) => clips.some((c) => c.tags.includes(t)))}
      />
      <VideoDialog clips={clips.map(({ tags: _, ...clip }) => clip)} />
    </section>
  );
}
