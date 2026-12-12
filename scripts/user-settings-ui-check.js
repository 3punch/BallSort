import { JSDOM } from "jsdom";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const js = readFileSync(
  "dist/assets/" + readdirSync("dist/assets").find((n) => n.endsWith(".js")),
  "utf8",
);
const wait = () => new Promise((r) => setTimeout(r, 100));
let dom;
async function launch(storage = {}) {
  dom?.window.close();
  dom = new JSDOM('<!doctype html><div id="root"></div>', {
    url: "https://game.example",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  for (const [k, v] of Object.entries(storage))
    dom.window.localStorage.setItem(k, v);
  dom.window.eval(js);
  await wait();
  for (
    let i = 0;
    i < 10 && !dom.window.document.documentElement.dataset.theme;
    i++
  )
    await wait();
  return dom.window.document;
}
async function click(el) {
  assert.ok(el);
  el.click();
  await wait();
}
function input(el, value) {
  const proto =
    el.tagName === "TEXTAREA"
      ? dom.window.HTMLTextAreaElement.prototype
      : dom.window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
  el.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
}
try {
  let d = await launch();
  await click(d.querySelector(".avatar"));
  assert.ok(d.querySelector(".user-settings"));
  assert.equal(d.querySelectorAll('[role="tab"]').length, 4);
  input(d.querySelector('[aria-label="Display name"]'), "Mochi");
  input(d.querySelector('[aria-label="About you"]'), "Here for the cats.");
  await wait();
  await click(d.querySelector('[aria-label="Choose Ginger avatar"]'));
  const profile = JSON.parse(dom.window.localStorage.getItem("purr-profile"));
  assert.equal(profile.name, "Mochi");
  assert.equal(profile.avatar, 2);
  await click(d.querySelector("#user-tab-audio"));
  assert.equal(d.querySelectorAll(".track-library button").length, 11);
  assert.ok(
    d.querySelector(".audio-now b").textContent.includes("Your cozy corner"),
    "menus have their own automatic track",
  );
  await click(
    d.querySelector('[aria-label="Select soundtrack Behind the velvet moon"]'),
  );
  assert.ok(d.querySelector(".audio-now b").textContent.includes("velvet"));
  assert.equal(d.querySelector(".adaptive-switch input").checked, false);
  await click(d.querySelector(".adaptive-switch input"));
  assert.equal(d.querySelector(".adaptive-switch input").checked, true);
  await click(d.querySelectorAll(".adaptive-switch input")[1]);
  assert.equal(
    JSON.parse(dom.window.localStorage.getItem("purr-effects")),
    false,
  );
  await click(d.querySelector("#user-tab-appearance"));
  assert.ok(d.querySelector(".custom-preview"));
  await click(d.querySelector("#user-tab-progress"));
  assert.equal(d.querySelectorAll(".profile-progress-grid>span").length, 4);
  const saved = Object.fromEntries(
    Object.keys(dom.window.localStorage).map((k) => [
      k,
      dom.window.localStorage.getItem(k),
    ]),
  );
  d = await launch(saved);
  await click(d.querySelector(".avatar"));
  assert.equal(d.querySelector(".profile-card h3").textContent, "Mochi");
  assert.equal(d.querySelector('[aria-label="Display name"]').value, "Mochi");
  d.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await wait();
  assert.ok(
    d.querySelector(".music-info strong").textContent.includes("Moonlight"),
  );
  await click(d.querySelector(".mode-button"));
  await click(d.querySelectorAll(".mode-card")[1]);
  assert.ok(
    d
      .querySelector(".music-info strong")
      .textContent.includes("Paws on the run"),
  );
  await click(d.querySelector(".music-library-button"));
  assert.equal(
    d.querySelector('[role="tab"][aria-selected="true"]').id,
    "user-tab-audio",
  );
  console.log(
    "User settings checks passed: profile editing and persistence, avatar, four tabs, eleven tracks, automatic routing, manual override, meow toggle, sound-library shortcut.",
  );
} finally {
  dom?.window.close();
}
