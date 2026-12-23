// TikTok posts by JS_TRIMS, newest first.
//
// A post is published only when `approved` is true. Set it after JS_TRIMS
// confirms the client (and a parent, if the client is under 18) agrees.
// Unapproved posts appear in local development only, with a visible notice.
// Titles and tags were written from the footage. JS_TRIMS should check them.
export const tags = ["Fade", "Taper", "Textured", "Curls"] as const;
export type Tag = (typeof tags)[number];
export type Video = {
  id: string;
  title: string;
  tags: Tag[];
  /** Shown in the reel as well as the full list. */
  featured: boolean;
  approved: boolean;
};

const all: Video[] = [
  {
    id: "7715374648627596564",
    title: "Textured top, length left at the back",
    tags: ["Taper", "Textured"],
    featured: false,
    approved: false,
  },
  {
    id: "7712048104777862452",
    title: "Short textured top, faded sides",
    tags: ["Fade", "Textured"],
    featured: true,
    approved: false,
  },
  {
    id: "7712012772413934869",
    title: "Tight curls, tapered temple",
    tags: ["Taper", "Curls"],
    featured: true,
    approved: false,
  },
  {
    id: "7712012357743955220",
    title: "Textured layers, tapered sides",
    tags: ["Taper", "Textured"],
    featured: true,
    approved: false,
  },
  {
    id: "7709042149706288392",
    title: "Skin fade in progress",
    tags: ["Fade"],
    featured: true,
    approved: false,
  },
  {
    id: "7707855084494818568",
    title: "Faded sides, textured fringe",
    tags: ["Fade", "Textured"],
    featured: true,
    approved: false,
  },
  {
    id: "7695009562570657032",
    title: "How it started, how it ended",
    tags: ["Fade"],
    featured: false,
    approved: false,
  },
  {
    id: "7675116710155865351",
    title: "Loose curls, tapered sides",
    tags: ["Taper", "Curls"],
    featured: false,
    approved: false,
  },
  {
    id: "7671629600698420488",
    title: "Textured top, low taper",
    tags: ["Taper", "Textured"],
    featured: false,
    approved: false,
  },
  {
    id: "7665648613388799240",
    title: "Full curls, clean neckline",
    tags: ["Taper", "Curls"],
    featured: false,
    approved: false,
  },
  {
    id: "7659411195589381394",
    title: "Short textured cut",
    tags: ["Textured"],
    featured: false,
    approved: false,
  },
  {
    id: "7650397882490703122",
    title: "Early cut at the first setup",
    tags: ["Textured"],
    featured: false,
    approved: false,
  },
  {
    id: "7623718324483935506",
    title: "Behind the cut",
    tags: [],
    featured: false,
    approved: false,
  },
];

const preview = process.env.NODE_ENV === "development";

export const videos = all.filter((v) => v.approved || preview);
export const hasUnapproved = videos.some((v) => !v.approved);

export const postUrl = (id: string) =>
  "https://www.tiktok.com/@js_trims7/video/" + id;

/** TikTok ids carry their creation time in the upper 32 bits. */
export const postedAt = (id: string) =>
  new Date(Number(BigInt(id) >> 32n) * 1000);
export const postedLabel = (id: string) =>
  postedAt(id).toLocaleDateString("en-AU", {
    month: "short",
    year: "numeric",
    timeZone: "Australia/Brisbane",
  });
