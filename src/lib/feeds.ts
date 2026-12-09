/**
 * feeds.ts — datos externos que la portada lee en build: artículos (local + dev.to) y vídeos de YouTube.
 * Si una fuente falla, devuelve lo que tenga; la portada nunca rompe el build por una API caída.
 */
import { getCollection } from "astro:content";
import { XMLParser } from "fast-xml-parser";

export interface Article {
  title: string;
  description: string;
  url: string;
  date: Date;
  cover: string | null;
  source: "local" | "devto";
}

export interface Video {
  title: string;
  url: string;
  date: Date;
  thumb: string;
}

const PLAYLIST_ID = "PLlgeLnJGwhJHCo99dHeQsQoIWi4Elj_W8";

export async function getArticles(limit = 3, devtoPerPage = 6): Promise<Article[]> {
  const local = (await getCollection("blog", ({ data }) => !data.draft)).map((post) => ({
    title: post.data.title,
    description: post.data.description,
    url: `/blog/${post.id.replace(/\.(md|mdx)$/, "")}`,
    date: post.data.publishDate,
    // miniatura de 800px en /assets/blog/thumbs (las portadas originales pesan hasta 1,9 MB)
    cover: post.data.coverImage
      ? post.data.coverImage.replace(/^\/assets\/blog\/([^/]+)\.\w+$/, "/assets/blog/thumbs/$1.webp")
      : null,
    source: "local" as const,
  }));

  let devto: Article[] = [];
  try {
    const res = await fetch(`https://dev.to/api/articles?username=altaskur&per_page=${devtoPerPage}`);
    if (res.ok) {
      const data = await res.json();
      devto = data.map((a: any) => ({
        title: a.title,
        description: a.description,
        url: a.url,
        date: new Date(a.published_at),
        cover: a.cover_image || a.social_image || null,
        source: "devto" as const,
      }));
    }
  } catch {
    console.warn("[feeds] dev.to no disponible en build");
  }

  return [...local, ...devto]
    .sort((a, b) => b.date.valueOf() - a.date.valueOf())
    .slice(0, limit);
}

export async function getVideos(limit = 3): Promise<Video[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_ID}`);
    const feed = new XMLParser({ ignoreAttributes: false }).parse(await res.text()).feed;
    const entries = feed?.entry ? (Array.isArray(feed.entry) ? feed.entry : [feed.entry]) : [];
    return entries.slice(0, limit).map((e: any) => ({
      title: e.title,
      url: e.link?.["@_href"] ?? `https://www.youtube.com/watch?v=${e["yt:videoId"]}`,
      date: new Date(e.published),
      thumb: `https://i.ytimg.com/vi/${e["yt:videoId"]}/maxresdefault.jpg`,
    }));
  } catch {
    console.warn("[feeds] YouTube no disponible en build");
    return [];
  }
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });

// srcset de una portada: las miniaturas propias (400/600/800) y las de dev.to, que se piden al tamaño justo
export function coverSrcset(c: string | null): string | undefined {
  if (!c) return undefined;
  if (c.includes("/thumbs/")) return `${c.replace(".webp", "-400.webp")} 400w, ${c.replace(".webp", "-600.webp")} 600w, ${c} 800w`;
  const m = c.match(/width=1000,height=(\d+)/);
  if (!m) return undefined;
  const h = Number(m[1]);
  return [400, 600, 1000].map((w) => `${c.replace(m[0], `width=${w},height=${Math.round((h * w) / 1000)}`)} ${w}w`).join(", ");
}
