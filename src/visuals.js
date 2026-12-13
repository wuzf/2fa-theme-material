import { glyphs, services } from "./glyphs.js";

const namespace = "http://www.w3.org/2000/svg";

function element(document, tag, attributes) {
  const node = document.createElementNS(namespace, tag);
  for (const [name, value] of Object.entries(attributes))
    node.setAttribute(name, value);
  return node;
}

function svg(document, attributes) {
  return element(document, "svg", {
    "aria-hidden": "true",
    focusable: "false",
    viewBox: "0 0 24 24",
    width: "20",
    height: "20",
    ...attributes,
  });
}

export function iconFor(document, name) {
  const node = svg(document, {
    class: "mat-glyph",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.8",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });
  for (const [tag, attrs] of glyphs[name])
    node.append(element(document, tag, attrs));
  return node;
}

export function labelButton(node, name, title) {
  if (node.dataset.glyph === name && node.title === title) return;
  const label = node.ownerDocument.createElement("span");
  label.textContent = title;
  label.className = "mat-command-text";
  node.replaceChildren(iconFor(node.ownerDocument, name), label);
  node.dataset.glyph = name;
  node.setAttribute("aria-label", title);
  node.title = title;
}

// The gap is visual only. Screen readers and the host still get the original string.
export function setCode(node, value) {
  if (node.textContent === value) return;
  if (!/^(?:\d{6}|\d{8})$/.test(value)) {
    node.textContent = value;
    return;
  }
  const half = value.length / 2;
  const tail = node.ownerDocument.createElement("span");
  tail.className = "mat-tail";
  tail.textContent = value.slice(half);
  node.replaceChildren(value.slice(0, half), tail);
}

const aliases = new Map([
  ["yubikey", "yubico"],
  ["apple id", "apple"],
  ["proton mail", "proton"],
]);
const colors = new Map([
  ["google", "#3872c1"],
  ["gmail", "#c2352c"],
  ["cloudflare", "#cc5800"],
  ["stripe", "#6650c0"],
  ["gitlab", "#d24b25"],
  ["docker", "#0076b5"],
  ["discord", "#5760ce"],
  ["dropbox", "#1561d7"],
  ["figma", "#8049c7"],
  ["bitwarden", "#1e5fc3"],
  ["proton", "#6846c5"],
  ["telegram", "#137fbd"],
  ["yubico", "#477c16"],
  ["digitalocean", "#1672d8"],
]);

export function setAvatar(node, { label, iconURL = "" }) {
  const key = label.trim().toLowerCase();
  const brand = aliases.get(key) || key;
  if (node.dataset.service === key && node.dataset.icon === iconURL) return;
  Object.assign(node.dataset, { service: key, icon: iconURL });
  if (Object.hasOwn(services, brand)) {
    const mark = svg(node.ownerDocument, { fill: "currentColor" });
    mark.append(element(node.ownerDocument, "path", { d: services[brand] }));
    node.style.setProperty("--mat-ink", colors.get(brand) || "var(--mat-text)");
    node.replaceChildren(mark);
  } else {
    let hash = 0;
    for (const c of key) hash = (hash * 31 + c.codePointAt(0)) >>> 0;
    node.style.setProperty("--mat-ink", "hsl(" + (hash % 360) + " 50% 39%)");
    node.textContent = Array.from(label.trim())[0]?.toUpperCase() || "•";
  }
  if (!iconURL) return;
  const image = node.ownerDocument.createElement("img");
  image.alt = "";
  image.crossOrigin = "anonymous";
  image.onload = () => {
    if (node.dataset.icon === iconURL && node.dataset.service === key)
      node.replaceChildren(image);
  };
  image.src = iconURL;
}
