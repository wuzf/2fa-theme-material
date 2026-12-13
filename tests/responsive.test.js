import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { mount } from "../src/theme.js";
import { createSyntheticSdk } from "../dev/synthetic-sdk.js";

function setup(t, width = 1280) {
  const window = new Window({ url: "https://theme.test/", width });
  const root = window.document.createElement("div");
  window.document.body.append(root);
  const mock = createSyntheticSdk();
  mock.sdk.clock.now = () => 41000;
  const app = mount({ root, sdk: mock.sdk });
  t.after(async () => {
    app.unmount();
    await window.happyDOM.abort();
  });
  return { window, mock, $: (selector) => root.querySelector(selector) };
}

test("manual entry stays in Manage when the account list is populated", (t) => {
  const { $, mock, window } = setup(t, 390);
  const add = '[data-value="account-add"]';
  assert.equal($("header " + add), null);
  assert.equal($(".mat-groups").closest(".mat-page").querySelector(add), null);
  assert.equal(window.document.querySelectorAll(add).length, 1);
  const manage = $('[data-action="route"]');
  const entry = $(".mat-menu " + add);
  assert.ok(entry.closest(".mat-page").hidden);
  window.scrollTo(0, 580);
  manage.click();
  assert.ok(!entry.closest(".mat-page").hidden);
  assert.equal(window.scrollY, 0);
  entry.click();
  const opened = mock.calls.at(-1).value;
  assert.equal(opened.request.kind, "account-add");
  assert.ok(opened.options.returnFocus === entry);
  manage.click();
  assert.equal(window.scrollY, 580);
});

test("rollovers replay animations without synchronous layout reads", (t) => {
  const { $, mock, window } = setup(t);
  const node = $('[data-account="google"] .mat-code-value');
  const current = mock.state.library.accounts[0].otp.current;
  let reads = 0;
  Object.defineProperty(node, "offsetWidth", {
    get() {
      reads++;
      return 120;
    },
  });

  mock.state.preferences.otpAnimation = "flow";
  for (const [event, value] of [
    ["animationend", "023456"],
    ["animationcancel", "987654"],
  ]) {
    current.value = value;
    mock.emit();
    assert.equal(node.textContent, value);
    assert.ok(node.classList.contains("is-new"));
    node.dispatchEvent(new window.Event(event, { bubbles: true }));
    assert.ok(!node.classList.contains("is-new"));
  }
  mock.state.preferences.reducedMotion = true;
  current.value = "002211";
  mock.emit();
  assert.equal(node.textContent, current.value);
  assert.ok(!node.classList.contains("is-new"));
  mock.state.preferences.reducedMotion = false;
  mock.state.preferences.otpAnimation = "none";
  current.value = "005533";
  mock.emit();
  assert.equal(node.textContent, current.value);
  assert.ok(!node.classList.contains("is-new"));
  assert.equal(reads, 0);
});

test("the digit gap is presentational and preserves leading zeroes", (t) => {
  const { $, mock } = setup(t);
  for (const [id, expected] of [
    ["google", "008421"],
    ["long", "00123456"],
  ]) {
    const card = $('[data-account="' + id + '"]');
    const value = card.querySelector(".mat-code-value");
    assert.equal(value.textContent, expected);
    assert.equal(
      value.querySelector(".mat-tail").textContent,
      expected.slice(expected.length / 2),
    );
    card.querySelector('[data-action="copy"]').click();
    assert.deepEqual(mock.calls.at(-1).value, {
      accountId: id,
      slot: "current",
      value: expected,
    });
  }
});

test("local fallback icons distinguish services sharing an initial", (t) => {
  const { $ } = setup(t);
  const path = (id) =>
    $('[data-account="' + id + '"] .mat-avatar svg path').getAttribute("d");
  assert.notEqual(path("github"), path("google"));
  assert.equal($('[data-account="unicode"] .mat-avatar').textContent, "示");
});

test("the thumb bar offers scanning and follows the session", (t) => {
  const { $, mock } = setup(t);
  $(".mat-fab").click();
  assert.equal(mock.calls.at(-1).value.request.kind, "scan-import");
  mock.state.session.state = "logged-out";
  mock.emit();
  assert.equal($(".mat-dock").hidden, true);
});
