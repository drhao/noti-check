// 側邊欄：「查定義」與「比對病例」兩個分頁
import { mountApp } from "../shared/app.js";
import { mountScreen } from "./screen.js";

const TABS = [
  { id: "lookup", label: "查定義" },
  { id: "screen", label: "比對病例" },
];

const root = document.getElementById("app");
const nav = document.createElement("nav");
nav.className = "tabs";
nav.setAttribute("role", "tablist");
root.appendChild(nav);

const tabs = {};
for (const { id, label } of TABS) {
  const button = document.createElement("button");
  button.id = `tab-${id}`;
  button.className = "tab";
  button.textContent = label;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", `pane-${id}`);
  button.addEventListener("click", () => show(id));
  nav.appendChild(button);

  const pane = document.createElement("div");
  pane.id = `pane-${id}`;
  pane.className = "pane";
  pane.setAttribute("role", "tabpanel");
  pane.setAttribute("aria-labelledby", button.id);
  root.appendChild(pane);
  tabs[id] = { button, pane };
}

function show(id) {
  for (const [key, { button, pane }] of Object.entries(tabs)) {
    button.setAttribute("aria-selected", String(key === id));
    pane.hidden = key !== id;
  }
}
show("lookup");

const screen = mountScreen(tabs.screen.pane);
const lookup = mountApp(tabs.lookup.pane, {
  onData: (data) => screen.setDiseases(data),
  onScreen: (name) => {
    screen.setTarget(name);
    show("screen");
  },
});

// 右鍵選單或 popup 帶進來的內容：取出後立刻清掉
async function takePending() {
  const { pending } = await chrome.storage.session.get("pending");
  if (!pending) return;
  await chrome.storage.session.remove("pending");
  if (pending.kind === "lookup") {
    show("lookup");
    lookup.search(pending.text);
  } else if (pending.kind === "case") {
    screen.setCase(pending.text);
    show("screen");
  } else if (pending.kind === "target") {
    screen.setTarget(pending.text);
    show("screen");
  }
}

// 側邊欄可能已經開著，也可能正在開啟，兩種情況都要接到
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "session" && changes.pending?.newValue) takePending();
});
takePending();
