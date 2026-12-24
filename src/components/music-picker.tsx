"use client";

import type { TuneName } from "@/lib/engine/tune";
import { CLIP_SECONDS, parseSpotifyLink, TUNE_LABELS, type MusicChoice } from "@/lib/music";
import { SpotifyPlayer } from "./spotify-player";
import { buttonBase, Chips, Field, fieldClass, type Choice } from "./ui";

const CHOICES: Choice<MusicChoice>[] = [
  ...(Object.keys(TUNE_LABELS) as TuneName[]).map((value) => ({
    value,
    label: TUNE_LABELS[value],
  })),
  { value: "song", label: "My own song" },
  { value: "spotify", label: "Spotify" },
  { value: "none", label: "No music" },
];

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

interface MusicPickerProps {
  choice: MusicChoice;
  onChoose: (choice: MusicChoice) => void;
  song: { name: string; duration: number } | null;
  songStart: number;
  songMessage: string;
  onPickSong: (file: File) => void;
  onSongStart: (seconds: number) => void;
  spotifyLink: string;
  onSpotifyLink: (link: string) => void;
}

export function MusicPicker(props: MusicPickerProps) {
  const { choice, song, songStart } = props;
  const spotify = parseSpotifyLink(props.spotifyLink);
  const lastStart = song ? Math.max(0, Math.floor(song.duration - CLIP_SECONDS)) : 0;

  return (
    <>
      <Chips
        legend="Plays when they open the gift"
        name="music"
        choices={CHOICES}
        value={choice}
        onChange={props.onChoose}
      />

      {choice === "song" && (
        <div className="grid gap-3.5">
          <div className="flex flex-wrap items-center gap-3.5">
            <label className="relative cursor-pointer">
              <input
                type="file"
                accept="audio/*"
                className="peer sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) props.onPickSong(file);
                }}
              />
              <span className={`${buttonBase} text-accent`}>
                {song ? "Choose another song" : "Choose a song file"}
              </span>
            </label>
            <p className="flex-[1_1_220px] text-[15px] leading-[1.4] [overflow-wrap:anywhere]">
              {song ? song.name : "An MP3 or M4A from your phone or computer that you may share."}
            </p>
          </div>
          <p role="status" className="font-semibold empty:hidden">
            {props.songMessage}
          </p>
          {song && lastStart > 0 && (
            <Field
              label={`Start at ${clock(songStart)}`}
              hint={`The gift plays ${CLIP_SECONDS} seconds from here, on repeat.`}
            >
              <input
                type="range"
                min={0}
                max={lastStart}
                value={songStart}
                aria-valuetext={clock(songStart)}
                onChange={(e) => props.onSongStart(Number(e.target.value))}
              />
            </Field>
          )}
        </div>
      )}

      {choice === "spotify" && (
        <div className="grid gap-3.5">
          <Field
            label="Spotify link"
            hint="In Spotify, choose Share, then Copy link. A single song works best."
          >
            <input
              type="url"
              className={fieldClass}
              autoComplete="off"
              value={props.spotifyLink}
              onChange={(e) => props.onSpotifyLink(e.target.value)}
            />
          </Field>
          {spotify ? (
            <SpotifyPlayer key={spotify.id} item={spotify} height={152} />
          ) : (
            <p className="font-semibold">That is not a Spotify song, album or playlist link.</p>
          )}
          <p className="text-[15px] leading-[1.4]">
            The Spotify player appears in gift links, where they tap play. Spotify does not allow
            its songs inside files, so a saved page or video plays the soft music box.
          </p>
        </div>
      )}
    </>
  );
}
