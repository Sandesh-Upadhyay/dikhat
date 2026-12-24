import { spotifyEmbedUrl, type SpotifyItem } from "@/lib/music";

/** Spotify's own player. Full songs play for people who are signed in to Spotify. */
export function SpotifyPlayer({ item, height }: { item: SpotifyItem; height: number }) {
  return (
    <iframe
      title="Spotify player"
      src={spotifyEmbedUrl(item)}
      height={height}
      className="block w-full rounded-xl"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  );
}
