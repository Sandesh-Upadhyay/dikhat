"use client";

import { useState } from "react";
import type { Effect, Tone } from "@/lib/engine/types";
import { OCCASIONS, type Occasion } from "@/lib/occasions";
import { greetingFor, type Languages } from "@/lib/settings";
import { LINK_DAYS } from "@/lib/shared-gift";
import { CropPreview } from "./crop-preview";
import { LinkPanel } from "./link-panel";
import { MusicPicker } from "./music-picker";
import { Stage } from "./stage";
import { Button, buttonBase, Chips, Field, fieldClass, Section, type Choice } from "./ui";
import { FINISHED, FIRST_LINE, SECOND_LINE, useStudio } from "./use-studio";

const OCCASION_CHOICES = (Object.keys(OCCASIONS) as Occasion[]).map((value) => ({
  value,
  label: OCCASIONS[value].name,
}));

const TONES: Choice<Tone>[] = [
  { value: "gold", label: "Candlelight", swatch: "#ffd9a0" },
  { value: "rose", label: "Rose", swatch: "#ff9db4" },
  { value: "moon", label: "Moonlight", swatch: "#bcd4ff" },
  {
    value: "col",
    label: "True colours",
    swatch: "linear-gradient(135deg,#ff7d6b,#ffd257,#4fa3e0)",
  },
];

const EFFECTS: Choice<Effect>[] = [
  { value: "petals", label: "Rose petals" },
  { value: "hearts", label: "Hearts" },
  { value: "sparks", label: "Fireflies" },
  { value: "fireworks", label: "Fireworks" },
  { value: "confetti", label: "Confetti" },
  { value: "stars", label: "Twinkling stars" },
  { value: "none", label: "Nothing" },
];

const pairs = "grid gap-x-[18px] gap-y-4 min-[481px]:grid-cols-2";

export function Studio() {
  const studio = useStudio();
  const { settings: s, update, busy } = studio;
  const [pictureColours, setPictureColours] = useState<"mood" | "photo">("mood");

  const whose = studio.hasOwnPhoto ? "Your photo" : "Sample picture";
  const caption = studio.wordCount
    ? `${whose}, written with ${studio.wordCount.toLocaleString("en-IN")} words. Press and hold it.`
    : `${whose}. Press and hold it.`;

  return (
    <div className="grid split:grid-cols-2">
      <Stage
        canvasRef={studio.stageRef}
        caption={caption}
        dimmed={studio.rebuilding}
        musicOn={studio.musicOn}
        canPlayMusic={studio.canPlayMusic}
        onReplay={studio.replay}
        onToggleMusic={studio.toggleMusic}
        onResize={studio.fitStage}
      />

      <main className="grid max-w-[760px] content-start gap-10 px-[clamp(16px,4vw,60px)] pt-[clamp(22px,4vw,54px)] pb-[60px]">
        <section className="grid gap-[18px]">
          <div className="font-display text-[27px] leading-none">Dilkhat</div>
          <h1 className="text-[clamp(34px,4.3vw,52px)]">
            {OCCASIONS[s.occasion].whose ?? "Their"} photo, written in “
            <span lang={/^[\u0900-\u097f]/.test(greetingFor(s.occasion)) ? "hi" : undefined}>
              {greetingFor(s.occasion)}
            </span>
            ”
          </h1>
          <div className="flex flex-wrap items-center gap-3.5">
            <label className="relative cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="peer sr-only"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void studio.pickPhoto(file);
                }}
              />
              <span className={`${buttonBase} bg-accent text-on-accent peer-disabled:opacity-50`}>
                {studio.hasOwnPhoto ? "Pick another photo" : "Pick a photo"}
              </span>
            </label>
            <p className="flex-[1_1_220px] text-[15px] leading-[1.4]">
              The photo stays in your browser. It is only uploaded if you make a gift link.
            </p>
          </div>
          <p role="status" className="font-semibold empty:hidden">
            {studio.photoMessage}
          </p>
          <Chips
            legend="What is it for?"
            name="occasion"
            choices={OCCASION_CHOICES}
            value={s.occasion}
            onChange={studio.changeOccasion}
          />
        </section>

        <Section title="Frame the photo">
          <div className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-3.5 min-[481px]:grid-cols-[150px_minmax(0,1fr)] min-[481px]:gap-5">
            <CropPreview
              canvasRef={studio.cropRef}
              panX={s.panX}
              panY={s.panY}
              onDrag={studio.panFrom}
              onDragEnd={() => studio.scheduleBuild({ from: FINISHED, delay: 60 })}
              onNudge={(pan) => update(pan, { from: FINISHED })}
            />
            <div className="grid gap-3.5">
              <Field label="Shape">
                <select
                  className={fieldClass}
                  value={s.shape}
                  onChange={(e) => update({ shape: Number(e.target.value) }, { from: FINISHED })}
                >
                  <option value={0.8}>Portrait 4:5</option>
                  <option value={0.5625}>Story 9:16</option>
                  <option value={1}>Square</option>
                  <option value={0}>Whole photo</option>
                </select>
              </Field>
              <Field label="Zoom" hint="Drag the small photo so the face sits in the middle.">
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.02}
                  value={s.zoom}
                  onChange={(e) => update({ zoom: Number(e.target.value) }, { from: FINISHED })}
                />
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Write to them">
          <div className={pairs}>
            <Field label="Their name">
              <input
                type="text"
                className={fieldClass}
                maxLength={30}
                placeholder="On the envelope"
                autoComplete="off"
                value={s.recipient}
                onChange={(e) => update({ recipient: e.target.value })}
              />
            </Field>
            <Field label="Your own words in the picture">
              <input
                type="text"
                className={fieldClass}
                maxLength={120}
                placeholder="Nicknames, places"
                autoComplete="off"
                value={s.ownWords}
                onChange={(e) => update({ ownWords: e.target.value }, { from: FINISHED })}
              />
            </Field>
            <Field label="First line">
              <input
                type="text"
                className={fieldClass}
                maxLength={60}
                autoComplete="off"
                value={s.line1}
                onChange={(e) =>
                  update({ line1: e.target.value }, { from: FIRST_LINE, delay: 700 })
                }
              />
            </Field>
            <Field label="Second line">
              <input
                type="text"
                className={fieldClass}
                maxLength={60}
                autoComplete="off"
                value={s.line2}
                onChange={(e) =>
                  update({ line2: e.target.value }, { from: SECOND_LINE, delay: 700 })
                }
              />
            </Field>
            <Field label="Hidden message" className="col-span-full">
              <textarea
                className={`${fieldClass} min-h-[84px] resize-y`}
                maxLength={160}
                placeholder="Appears once they have held the photo long enough for all its colour to return"
                value={s.note}
                onChange={(e) => update({ note: e.target.value }, { from: FINISHED, delay: 700 })}
              />
            </Field>
          </div>
        </Section>

        <Section title="Set the mood">
          <Chips
            legend="Colour of the words"
            name="tone"
            choices={TONES}
            value={s.tone}
            onChange={(tone) => update({ tone }, { from: FINISHED })}
          />
          <Chips
            legend="In the air"
            name="effect"
            choices={EFFECTS}
            value={s.effect}
            onChange={(effect) => update({ effect }, { from: FINISHED })}
          />
          <div className={pairs}>
            <Field label="Languages">
              <select
                className={fieldClass}
                value={s.languages}
                onChange={(e) =>
                  update({ languages: e.target.value as Languages }, { from: FINISHED })
                }
              >
                <option value="all">All languages</option>
                <option value="in">Indian languages and English</option>
                <option value="own">Only my own words</option>
              </select>
            </Field>
            <Field label="Word size" hint="Smaller words show more of the face.">
              <input
                type="range"
                min={9}
                max={22}
                value={s.wordSize}
                onChange={(e) => update({ wordSize: Number(e.target.value) }, { from: FINISHED })}
              />
            </Field>
            <Field label="Photo behind the words" hint="Higher makes the face easier to recognise.">
              <input
                type="range"
                min={0}
                max={80}
                value={s.clarity}
                onChange={(e) => update({ clarity: Number(e.target.value) }, { from: FINISHED })}
              />
            </Field>
          </div>
        </Section>

        <Section title="Add music">
          <MusicPicker
            choice={s.music}
            onChoose={studio.chooseMusic}
            song={studio.songInfo}
            songStart={s.songStart}
            songMessage={studio.songMessage}
            onPickSong={(file) => void studio.pickSong(file)}
            onSongStart={studio.changeSongStart}
            spotifyLink={s.spotifyLink}
            onSpotifyLink={(spotifyLink) => update({ spotifyLink })}
          />
        </Section>

        <div className="rounded-2xl bg-panel p-[clamp(18px,3vw,30px)]">
          <Section title="Send it">
            <p>
              A gift link opens in any browser: a sealed envelope, then your photo with its music.
              Making one uploads the photo, words and song. Anyone with the link can open it, and it
              disappears after {LINK_DAYS} days.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                primary
                className="col-span-full min-h-[58px] text-[19px]"
                disabled={busy}
                onClick={studio.createLink}
              >
                {studio.links.length ? "Make a new link" : "Make a gift link"}
              </Button>
            </div>
            <p role="status" className="font-semibold empty:hidden">
              {studio.saveMessage}
            </p>
            {studio.links.length > 0 && (
              <LinkPanel links={studio.links} onDelete={studio.deleteLink} />
            )}
            <p>Or save it as a file. Nothing is uploaded.</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button className="col-span-full" disabled={busy} onClick={studio.saveGiftPage}>
                Save gift page as a file
              </Button>
              <Button disabled={busy} onClick={studio.saveVideo}>
                Save video
              </Button>
              <Button disabled={busy} onClick={() => studio.savePicture(pictureColours)}>
                Save picture
              </Button>
            </div>
            <Field label="Picture to save">
              <select
                className={fieldClass}
                value={pictureColours}
                onChange={(e) => setPictureColours(e.target.value as "mood" | "photo")}
              >
                <option value="mood">In the mood colour</option>
                <option value="photo">In the photo’s own colours</option>
              </select>
            </Field>
          </Section>
        </div>
      </main>
    </div>
  );
}
