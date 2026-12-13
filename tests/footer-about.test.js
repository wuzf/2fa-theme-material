import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { mount } from "../src/theme.js";
import { createSyntheticSdk } from "../dev/synthetic-sdk.js";

function fixture(t, setup = () => {}) {
  const window = new Window({ url: "https://template.test/" });
  const root = window.document.createElement("div");
  window.document.body.append(root);
  const mock = createSyntheticSdk();
  setup(mock);
  mock.emit();
  const app = mount({ root, sdk: mock.sdk, appearance: { settings: {} } });
  t.after(async () => {
    app.unmount();
    await window.happyDOM.abort();
  });
  const extension = () =>
    mock.sdk.host
      .listActions()
      .find((action) => action.actionId === "extension");
  return { root, mock, extension, footer: root.querySelector(".mat-footer") };
}
const visible = (nodes) => [...nodes].filter((node) => !node.hidden);

// The theme replaces the official footer, so it carries what that showed.
test("the footer shows the 2FA version and the project links", (t) => {
  const { footer } = fixture(t);
  assert.equal(footer.hidden, false);
  assert.equal(footer.querySelector(".mat-version").textContent, "2FA v1.13.1");
  assert.equal(footer.querySelector(".mat-update").hidden, true);
  const links = visible(footer.querySelectorAll("a.mat-link"));
  assert.deepEqual(
    links.map((link) => [link.textContent, link.getAttribute("href")]),
    [
      ["Documentation", "https://github.com/wuzf/2fa/blob/main/README.md"],
      ["Report an issue", "https://github.com/wuzf/2fa/issues"],
      ["Source code", "https://github.com/wuzf/2fa"],
    ],
  );
  for (const link of links) {
    assert.equal(link.target, "_blank");
    assert.equal(link.rel, "noopener noreferrer");
  }
});

test("the browser extension opens the host's page and focus comes back to it", (t) => {
  const { footer, mock } = fixture(t);
  const button = footer.querySelector('button[data-value="extension"]');
  assert.equal(button.textContent, "Browser extension");
  button.click();
  const opened = mock.calls
    .filter((call) => call.method === "host.open")
    .at(-1);
  assert.deepEqual(opened.value.request, { kind: "extension" });
  assert.ok(opened.value.options.returnFocus === button);
});

// Signed out, the host blocks its extension page. Hiding the entry would leave
// three links, one of them alone on a phone's last line, so it stays, disabled.
test("while the host blocks the extension page the entry stays, disabled", (t) => {
  const { footer, mock, extension } = fixture(t);
  const button = footer.querySelector('button[data-value="extension"]');
  Object.assign(extension(), {
    enabled: false,
    reason: "authentication-required",
  });
  mock.emit();
  assert.equal(button.hidden, false);
  assert.equal(button.disabled, true);
  assert.equal(button.title, "Sign in");
  assert.equal(
    visible(footer.querySelector(".mat-footer-links").children).length,
    4,
  );
  Object.assign(extension(), { enabled: true, reason: null });
  mock.emit();
  assert.equal(button.disabled, false);
  assert.equal(button.title, "Browser extension");
});

test("a newer release shows a link to it, and goes when there is none", (t) => {
  const { footer, mock } = fixture(t);
  mock.state.host.about = {
    ...mock.state.host.about,
    latestVersion: "1.14.0",
    upToDate: false,
  };
  mock.emit();
  const update = footer.querySelector(".mat-update");
  assert.equal(update.hidden, false);
  assert.equal(update.textContent, "🆕 New version available: v1.14.0");
  assert.equal(
    update.getAttribute("href"),
    "https://github.com/wuzf/2fa/releases/latest",
  );
  mock.state.host.about = { ...mock.state.host.about, latestVersion: null };
  mock.emit();
  assert.equal(update.hidden, true);
});

test("a link the host does not provide is left out", (t) => {
  const { footer, mock } = fixture(t);
  const { source: _source, ...links } = mock.state.host.about.links;
  mock.state.host.about = { ...mock.state.host.about, links };
  mock.emit();
  const shown = visible(footer.querySelectorAll("a.mat-link")).map(
    (link) => link.textContent,
  );
  assert.deepEqual(shown, ["Documentation", "Report an issue"]);
});

test("a host without version data shows no footer", (t) => {
  const { footer } = fixture(t, (mock) => {
    mock.state.host.about = null;
  });
  assert.equal(footer.hidden, true);
});

// CSS rules with their bodies and the at-rules around them, from plain text.
test("project controls keep localized names and accessible graphics", (t) => {
  const { footer } = fixture(t);
  const links = footer.querySelectorAll(".mat-footer-links .mat-link");
  assert.equal(links.length, 4);
  for (const node of links) {
    assert.equal(node.getAttribute("aria-label"), node.textContent);
    assert.equal(node.title, node.textContent);
    assert.equal(node.querySelector("svg").getAttribute("aria-hidden"), "true");
  }
});

test("the information tiles live in the thumb bar and survive navigation", (t) => {
  const { root, footer } = fixture(t);
  const dock = root.querySelector(".mat-dock");
  assert.ok(dock.contains(footer));
  assert.equal(
    footer.querySelectorAll(".mat-sheet .mat-footer-links .mat-link").length,
    4,
  );
  const info = footer.querySelector("details");
  info.open = true;
  const route = root.querySelector('[data-action="route"]');
  route.click();
  assert.ok(!dock.contains(footer) && !info.open);
  route.click();
  assert.ok(dock.contains(footer));
});
