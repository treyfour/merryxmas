"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Engine, Frame } from "@/lib/journey/engine";
import { LAST_BOOK_STOP, MAP_STOP, STOPS, stepOf, stopAt } from "@/lib/journey/stops";

type View = { stop: number; moving: boolean; target: number; map: boolean; passing: string };

/** Stops that have a place on the map: not the cover, the zoom out or the last page. */
const PLACES = STOPS.map((s, i) => ({ ...s, i })).slice(1, MAP_STOP).filter((s) => s.pin !== "");
/** Where the dotted line goes after the last place. Its pin sits after all the stops. */
const ONWARD = STOPS.length;

export function Journey({ fonts }: { fonts: { display: string; cover: string } }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const suv = useRef<HTMLDivElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const [view, setView] = useState<View>({ stop: 0, moving: false, target: 0, map: false, passing: "" });
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [looked, setLooked] = useState(false);
  const { display, cover } = fonts;

  const onFrame = useCallback((f: Frame) => {
    suv.current?.style.setProperty("--at", `${(f.p / (STOPS.length - 1)) * 100}%`);
    if (f.pinned) {
      [...PLACES.map(({ i }) => i), ONWARD].forEach((i, k) => {
        const el = pins.current[k];
        if (el) el.style.transform = `translate(${f.pins[i].x.toFixed(1)}px, ${f.pins[i].y.toFixed(1)}px)`;
      });
    }
    const next = { stop: Math.round(f.p), moving: f.moving, target: f.target, map: f.map > 0.5, passing: f.moving ? f.passing : "" };
    setView((v) => (v.stop === next.stop && v.moving === next.moving && v.target === next.target && v.map === next.map && v.passing === next.passing ? v : next));
  }, []);

  // Build the world once the lettering is ready, since signs are drawn with it
  useEffect(() => {
    let gone = false;
    let built: Engine | null = null;
    (async () => {
      try {
        const [{ createEngine }] = await Promise.all([
          import("@/lib/journey/engine"),
          // A missing font (or missing local fallback) should never stop the card opening
          Promise.allSettled([document.fonts.load(`40px ${display}`), document.fonts.load(`600 40px ${cover}`)]),
        ]);
        if (gone || !canvas.current) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        built = createEngine(canvas.current, { display, cover }, onFrame, calm);
        engine.current = built;
        built.start();
        setState("ready");
      } catch (e) {
        console.error(e);
        if (!gone) setState("failed");
      }
    })();
    return () => {
      gone = true;
      built?.dispose();
      engine.current = null;
    };
  }, [display, cover, onFrame]);

  const advance = useCallback((step: 1 | -1) => {
    const e = engine.current;
    if (!e) return;
    if (step > 0) e.next();
    else e.back();
  }, []);
  const mapOpen = view.map;
  const onward = useCallback(() => {
    if (mapOpen) engine.current?.setMap(false);
    else advance(1);
  }, [advance, mapOpen]);

  // Tap for next, drag to look, scroll or swipe up and down to travel
  useEffect(() => {
    const el = canvas.current;
    if (!el || state !== "ready") return;
    let down: { x: number; y: number; px: number; py: number; t: number; moved: boolean; id: number } | null = null;
    let wheel = 0;
    let quiet = 0;
    const start = (e: PointerEvent) => {
      if (down) return;
      down = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: e.timeStamp, moved: false, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) return;
      if (!down.moved) {
        down.moved = true;
        el.classList.add("looking");
      }
      engine.current?.look(e.clientX - down.px, e.clientY - down.py);
      down.px = e.clientX;
      down.py = e.clientY;
    };
    const end = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return;
      const d = down;
      down = null;
      el.classList.remove("looking");
      if (e.type === "pointercancel") return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved) onward();
      else if (e.pointerType === "touch" && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.6 && e.timeStamp - d.t < 450) advance(dy < 0 ? 1 : -1);
      else setLooked(true);
    };
    const roll = (e: WheelEvent) => {
      e.preventDefault();
      // One stop per flick: wait for the wheel to go quiet before the next
      if (e.timeStamp < quiet) {
        quiet = Math.max(quiet, e.timeStamp + 160);
        return;
      }
      wheel += e.deltaY + e.deltaX;
      if (Math.abs(wheel) < 45) return;
      const step = wheel > 0 ? 1 : -1;
      wheel = 0;
      quiet = e.timeStamp + 700;
      if (mapOpen) engine.current?.setMap(false);
      else advance(step);
    };
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const onButton = (e.target as HTMLElement).closest?.("button");
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (!onButton && [" ", "Enter"].includes(e.key))) onward();
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) advance(-1);
      else if (e.key === "m") engine.current?.setMap(!mapOpen);
      else if (e.key === "Escape") engine.current?.setMap(false);
      else return;
      e.preventDefault();
    };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", roll, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      el.removeEventListener("wheel", roll);
      window.removeEventListener("keydown", key);
    };
  }, [state, advance, onward, mapOpen]);

  // Keep the words while the label fades out
  const [lastPassed, setLastPassed] = useState("");
  if (view.passing && view.passing !== lastPassed) setLastPassed(view.passing);

  const here = STOPS[view.stop];
  const part = stepOf(view.stop);
  const last = view.stop === STOPS.length - 1;
  const wide = view.stop === MAP_STOP && !view.moving;
  const forward = view.target >= view.stop;
  const prompt = view.map
    ? "Back to the story"
    : view.moving
      ? forward || view.target > LAST_BOOK_STOP ? STOPS[view.target].travelling : "Turning back a page"
      : last ? "Start again" : STOPS[view.stop + 1].invite;

  if (state === "failed") {
    return (
      <main className="journey">
        <div className="loading" style={{ pointerEvents: "auto" }}>
          <strong>Merry Christmas, Mom</strong>
          <p>This card needs 3D graphics (WebGL), and this browser has them turned off. Try it in another browser or on a phone.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="journey">
      <canvas ref={canvas} aria-label="A pop-up card that opens into a drive up the California coast" />

      <div className="slip" data-shown={state === "ready" && (view.map || (!view.moving && view.stop > 0))}>
        {!view.map && part.steps > 1 && <p className="part">{part.chapter} <b>{part.step} of {part.steps}</b></p>}
        <h1>{view.map ? "Our whole trip" : here.name}</h1>
        <p>{view.map ? "Pick a place to jump there." : here.line}</p>
      </div>
      <p className="passing" data-shown={view.passing !== "" && !view.map} aria-hidden="true">{view.passing || lastPassed}</p>
      <p className="sr" aria-live="polite">{view.moving ? "" : `${here.name}. ${here.line}`}</p>

      <div className="pins" data-shown={view.map || wide}>
        {PLACES.map(({ id, name, pin, i }, k) => (
          <button
            key={id}
            ref={(el) => { pins.current[k] = el; }}
            className="pin"
            data-south={i <= stopAt("tomales-bay")}
            data-left={["jenner", "ocean-beach"].includes(id)}
            data-inland={id === "little-saint"}
            aria-current={i === view.stop || undefined}
            onClick={() => engine.current?.goTo(i)}
          >
            <i aria-hidden="true" />
            <b>{pin ?? name}</b>
          </button>
        ))}
        <button ref={(el) => { pins.current[PLACES.length] = el; }} className="pin onward" hidden={!wide} onClick={onward}>
          <i aria-hidden="true" />
          <b>Next?</b>
        </button>
      </div>

      {state === "ready" && (
        <div className="dock">
          {!looked && !view.moving && !view.map && view.stop > LAST_BOOK_STOP && !last && !wide && <p className="hint">Drag to look around</p>}
          <button className="ticket" data-moving={view.moving && !view.map} onClick={onward}>
            {prompt}
            <svg width="26" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 9h21M16 2l7 7-7 7" />
            </svg>
          </button>
          {(view.stop > 0 || view.moving) && (
            <nav className="route" aria-label="Places along the way">
              <div className="road">
                {STOPS.map(({ id, name, chapter }, i) => (
                  <button key={id} className="stop" data-step={!chapter} data-passed={i <= view.stop} aria-label={name || chapter} aria-current={i === view.stop || undefined} onClick={() => engine.current?.goTo(i)}>
                    <span aria-hidden="true">{name || chapter}</span>
                  </button>
                ))}
                <div className="suv" ref={suv} aria-hidden="true">
                  <svg viewBox="0 0 38 22">
                    <path d="M2 16V10l5-2 4-6h14l6 6 5 1.500V16z" fill="#fff" stroke="#1b2a3c" strokeWidth="2" strokeLinejoin="round" />
                    <path d="M10 8l3-4h4v4zM19 4h5l4 4h-9z" fill="#35566b" />
                    <circle cx="10" cy="17" r="3.600" fill="#1b2a3c" />
                    <circle cx="28" cy="17" r="3.600" fill="#1b2a3c" />
                  </svg>
                </div>
              </div>
              <button className="mapkey" aria-pressed={view.map} onClick={() => engine.current?.setMap(!view.map)}>
                <svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1.500 3.500 7 1.500l6 2 5.500-2v13L13 16.500l-6-2-5.500 2zM7 1.500v13M13 3.500v13" />
                </svg>
                Map
              </button>
            </nav>
          )}
        </div>
      )}

      <div className="loading" data-done={state === "ready"} role="status">
        {state === "loading" && <strong>Folding the paper…</strong>}
      </div>
    </main>
  );
}
