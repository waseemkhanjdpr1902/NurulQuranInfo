import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { createRoot } from "react-dom/client";

const dom = new JSDOM('<div id="root"></div>', { url: "https://example.test" });
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  HTMLElement: dom.window.HTMLElement,
  React,
  IS_REACT_ACT_ENVIRONMENT: true,
});
Object.defineProperty(globalThis, "localStorage", {
  value: dom.window.localStorage,
  configurable: true,
});
Object.defineProperty(globalThis, "navigator", {
  value: dom.window.navigator,
  configurable: true,
});
const mediaHandlers = {};
dom.window.navigator.mediaSession = {
  metadata: null,
  playbackState: "none",
  setActionHandler(action, handler) { mediaHandlers[action] = handler; },
};
globalThis.MediaMetadata = class MediaMetadata {
  constructor(data) { Object.assign(this, data); }
};
let playCalls = [];
let pauseDuringPlay = false;
let playbackStates = [];
Object.defineProperty(dom.window.HTMLMediaElement.prototype, "paused", {
  get() {
    return this._paused !== false;
  },
});
dom.window.HTMLMediaElement.prototype.play = function () {
  if (pauseDuringPlay) this.dispatchEvent(new dom.window.Event("pause"));
  this._paused = false;
  playCalls.push(this.getAttribute("src"));
  this.dispatchEvent(new dom.window.Event("play"));
  this.dispatchEvent(new dom.window.Event("playing"));
  return Promise.resolve();
};
dom.window.HTMLMediaElement.prototype.pause = function () {
  this._paused = true;
  this.dispatchEvent(new dom.window.Event("pause"));
};
const mod = await import("../src/components/AudioPlayer/AudioPlayer.tsx");
const Player = mod.default.default || mod.default;
const languageModule = await import("../src/components/UILanguageProvider.tsx");
const { UILanguageProvider } = languageModule.default || languageModule;
const root = createRoot(document.getElementById("root"));
let next = 0;
let props = {
  audioUrl: "https://test/arabic1.mp3",
  translationAudioUrl: "https://test/urdu1.mp3",
  title: "Fatiha",
  subtitle: "Ayah 1",
  onNext: () => next++,
  onPlayStateChange: value => playbackStates.push(value),
};
const render = async () =>
  act(async () =>
    root.render(
      React.createElement(
        UILanguageProvider,
        null,
        React.createElement(Player, props),
      ),
    ),
  );
const click = async (label) =>
  act(async () => document.querySelector(`[aria-label="${label}"]`).click());
const end = async () =>
  act(async () =>
    document
      .querySelector("audio")
      .dispatchEvent(new dom.window.Event("ended")),
  );
const src = () => document.querySelector("audio").getAttribute("src");
await render();
assert.match(src(), /arabic1/);
assert.equal(navigator.mediaSession.metadata.title, "Fatiha");
assert.equal(navigator.mediaSession.playbackState, "playing");
// A stalled network download can occur while buffered audio is still playing.
// It must not start the buffering timeout that pauses the recitation.
await act(async () => document.querySelector("audio").dispatchEvent(new dom.window.Event("stalled")));
assert.equal(document.body.textContent.includes("Loading audio…"), false);
assert.equal(document.querySelector("audio").paused, false);
// A slow connection must not pause an in-flight clip; the browser can recover.
const realSetTimeout = globalThis.setTimeout;
const realClearTimeout = globalThis.clearTimeout;
let bufferingTimeout;
const fakeTimer = {};
globalThis.setTimeout = (callback, delay, ...args) => {
  if (delay === 20000) { bufferingTimeout = callback; return fakeTimer; }
  return realSetTimeout(callback, delay, ...args);
};
globalThis.clearTimeout = timer => { if (timer !== fakeTimer) realClearTimeout(timer); };
await act(async () => document.querySelector("audio").dispatchEvent(new dom.window.Event("waiting")));
assert.equal(typeof bufferingTimeout, "function");
await act(async () => bufferingTimeout());
assert.equal(document.querySelector("audio").paused, false, "slow loading must not pause playback");
assert.ok(document.querySelector('[role="alert"]'));
await act(async () => document.querySelector("audio").dispatchEvent(new dom.window.Event("playing")));
assert.equal(document.querySelector('[role="alert"]'), null, "recovery clears the warning");
globalThis.setTimeout = realSetTimeout;
globalThis.clearTimeout = realClearTimeout;
await act(async () => mediaHandlers.pause());
assert.equal(document.querySelector("audio").paused, true);
assert.equal(navigator.mediaSession.playbackState, "paused");
await act(async () => mediaHandlers.play());
assert.equal(document.querySelector("audio").paused, false);
// The Arabic-to-Urdu handover must initiate playback within the ended event,
// before React effects run, so backgrounded pages do not depend on that delay.
const callsBeforeHandover = playCalls.length;
playbackStates = [];
pauseDuringPlay = true;
const sourceChanges = [];
const sourceObserver = new dom.window.MutationObserver(records => sourceChanges.push(...records));
sourceObserver.observe(document.querySelector("audio"), { attributes: true, attributeFilter: ["src"] });
await act(async () => {
  document.querySelector("audio").dispatchEvent(new dom.window.Event("ended"));
  assert.equal(playCalls.length, callsBeforeHandover + 1);
  assert.match(playCalls.at(-1), /urdu1/);
});
pauseDuringPlay = false;
assert.equal(playbackStates.includes(false), false, "source handover must not report a user pause");
assert.match(src(), /urdu1/);
assert.equal(sourceChanges.length, 1, "React must not reset the source after playback starts");
assert.equal(document.querySelector("audio").paused, false);
assert.equal(navigator.mediaSession.playbackState, "playing");
sourceObserver.disconnect();
assert.equal(next, 0);
await click("Pause recitation");
assert.equal(document.querySelector("audio").paused, true);
await click("Play recitation");
assert.match(src(), /urdu1/);
await click("Replay ayah from Arabic");
assert.match(src(), /arabic1/);
await end();
await end();
assert.equal(next, 1);
await click("Recitation options");
await act(async () =>
  [...document.querySelectorAll("button")]
    .find((x) => x.textContent.includes("Repeat ayah"))
    .click(),
);
await click("Replay ayah from Arabic");
await end();
assert.match(src(), /urdu1/);
await end();
assert.match(src(), /arabic1/);
assert.equal(next, 1);
await end();
props = {
  ...props,
  audioUrl: "https://test/arabic2.mp3",
  translationAudioUrl: "https://test/urdu2.mp3",
};
await render();
assert.match(src(), /arabic2/);
await end();
assert.match(src(), /urdu2/);
props = { ...props, translationAudioUrl: null };
await render();
assert.match(src(), /arabic2/);
await act(async () =>
  document.querySelector("audio").dispatchEvent(new dom.window.Event("error")),
);
assert.ok(document.querySelector('[role="alert"]'));
assert.equal(next, 1);
await act(async () => [...document.querySelectorAll("button")].find(button => button.textContent === "Retry audio").click());
assert.equal(document.querySelector("[role=alert]"), null);
assert.match(src(), /arabic2/);
assert.equal(next, 1);
props = { ...props, audioUrl: null };
await render();
assert.equal(src(), null);
// Advancing to the next ayah starts its Arabic clip in the ended callback.
await act(async () => [...document.querySelectorAll("button")].find(x => x.textContent.includes("Repeat ayah")).click());
props = {...props, audioUrl:"https://test/arabic3.mp3", translationAudioUrl:"https://test/urdu3.mp3", nextAudioUrl:"https://test/arabic4.mp3"};
await render();
await end();
const beforeNextClip = playCalls.length;
const nextSourceChanges = [];
const nextSourceObserver = new dom.window.MutationObserver(records => nextSourceChanges.push(...records));
nextSourceObserver.observe(document.querySelector("audio"), { attributes: true, attributeFilter: ["src"] });
await act(async () => {
  document.querySelector("audio").dispatchEvent(new dom.window.Event("ended"));
  assert.equal(playCalls.length, beforeNextClip + 1);
  assert.match(playCalls.at(-1), /arabic4/);
  props = {...props, audioUrl:"https://test/arabic4.mp3", translationAudioUrl:"https://test/urdu4.mp3", nextAudioUrl:null};
  root.render(React.createElement(UILanguageProvider, null, React.createElement(Player, props)));
});
assert.match(src(), /arabic4/);
assert.equal(nextSourceChanges.length, 1, "Advancing must not reload the already-started ayah");
assert.equal(navigator.mediaSession.playbackState, "playing");
nextSourceObserver.disconnect();
assert.equal(playCalls.length, beforeNextClip + 1, "React must not restart the clip already playing");
// Practice repeats are finite even when the ordinary repeat toggle was enabled.
props = {...props, audioUrl:"https://test/practice.mp3", translationAudioUrl:null, practiceMode:true, repetitions:3, practicePause:0};
await render();
const before=next;
await end(); assert.equal(next,before);
await end(); assert.equal(next,before);
await end(); assert.equal(next,before+1);
// Cancelling a practice pause must not trigger a delayed next ayah.
props={...props,audioUrl:"https://test/gap.mp3",repetitions:1,practicePause:0.05};
await render();
await end();
assert.ok(document.body.textContent.includes("Pause to practise"));
await click("Pause recitation");
await act(async()=>new Promise(resolve=>setTimeout(resolve,80)));
assert.equal(next,before+1);
await act(async () => root.unmount());
assert.equal(navigator.mediaSession.playbackState, "none");
assert.equal(mediaHandlers.play, null);
console.log(
  "PASS: actual player component sequence, pause/resume, replay, repeat pair, changing ayah during Urdu, Arabic-only, errors and stop.",
);
