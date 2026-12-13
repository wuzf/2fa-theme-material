import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { mount } from "../src/theme.js";
import { hostAppearance } from "../src/hostAppearance.js";
import { createSyntheticSdk } from "../dev/synthetic-sdk.js";

function fixture(t, settings = {}, setup = () => {}) {
  const window = new Window({ url: "https://material.theme.test/" });
  const root = window.document.createElement("div");
  window.document.body.append(root);
  const mock = createSyntheticSdk();
  setup(mock.state, mock);
  mock.emit();
  const app = mount({
    root,
    sdk: mock.sdk,
    appearance: { settings },
  });
  t.after(async () => {
    app.unmount();
    await window.happyDOM.abort();
  });
  const $ = (selector) => root.querySelector(selector);
  return { window, root, mock, app, $ };
}

test("palette setting transforms tonal surfaces across sage, ocean, clay and oat in light and dark modes", async (t) => {
  const { $, app, mock } = fixture(t, {
    palette: "sage",
    density: "comfortable",
  });
  const surface = $(".mat-theme");
  assert.equal(surface.dataset.palette, "sage");
  assert.equal(surface.dataset.density, "comfortable");
  assert.equal(mock.appearances.at(-1).shadow, null);
  assert.equal(mock.appearances.at(-1).radius, 24);
  assert.equal(mock.appearances.at(-1).accent, "#2d6a4f");

  for (const [palette, lightAccent, lightSurface] of [
    ["ocean", "#265ea8", "#fafcff"],
    ["clay", "#984052", "#fffbfa"],
    ["oat", "#825518", "#fffcf7"],
  ]) {
    app.update({ settings: { palette, density: "compact" } });
    assert.equal(surface.dataset.palette, palette);
    assert.equal(surface.dataset.density, "compact");
    assert.deepEqual(
      mock.appearances.at(-1),
      hostAppearance({ palette }, false),
    );
    assert.equal(mock.appearances.at(-1).accent, lightAccent);
    assert.equal(mock.appearances.at(-1).surface, lightSurface);
  }

  await mock.sdk.preferences.set({ theme: "dark" });
  assert.equal(mock.appearances.at(-1).accent, "#f2bd6e");
  assert.equal(mock.appearances.at(-1).surface, "#241f18");

  app.update({ settings: { palette: "invalid-seed" } });
  assert.equal(surface.dataset.palette, "sage");
});

test("Scan FAB shows on accounts page while signed in, opens scan-import, and hides on Manage or signed-out", (t) => {
  const { $, mock, window } = fixture(t);
  const fab = $("button.mat-fab");
  assert.ok(fab);
  assert.equal(fab.hidden, false);
  assert.equal(fab.dataset.action, "host");
  assert.equal(fab.dataset.value, "scan-import");

  fab.click();
  const opened = mock.calls
    .filter((call) => call.method === "host.open")
    .at(-1);
  assert.deepEqual(opened.value.request, { kind: "scan-import" });
  assert.ok(opened.value.options.returnFocus === fab);

  // Navigating to Manage hides the Scan FAB cleanly.
  $('[data-action="route"]').click();
  assert.equal(fab.hidden, true);
  $('[data-action="route"]').click();
  assert.equal(fab.hidden, false);

  // Signing out while FAB is focused moves focus safely to Manage and hides FAB.
  fab.focus();
  mock.state.session.state = "logged-out";
  mock.emit();
  assert.equal(fab.hidden, true);
  assert.ok(window.document.activeElement === $('[data-action="route"]'));
});

test("tonal pie countdown updates --mat-turn for TOTP and hides for HOTP; tonal filter chips filter services", (t) => {
  const { $, root, mock } = fixture(t);
  const totpPie = $('[data-account="google"] .mat-pie');
  const hotpPie = $('[data-account="hotp"] .mat-pie');
  assert.equal(totpPie.hidden, false);
  assert.match(totpPie.style.getPropertyValue("--mat-turn"), /deg$/);
  assert.equal(hotpPie.hidden, true);

  const chips = [...root.querySelectorAll(".mat-chip")];
  assert.equal(chips.length, 7);
  const googleChip = chips.find((node) => node.dataset.value === "Google");
  googleChip.click();
  assert.equal(mock.sdk.getSnapshot().library.view.serviceFilter, "Google");
  assert.equal(googleChip.getAttribute("aria-pressed"), "true");
});
