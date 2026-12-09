import React, { useEffect, useState } from "react";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

/* ------------------------------------------------------------------ */
/* Shadow DOM custom elements                                           */
/* ------------------------------------------------------------------ */
const SHADOW_STYLE = `
  <style>
    :host { display: block; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
    .box { border: 2px solid #6f42c1; border-radius: 8px; padding: 12px; background: #f8f5ff; }
    input { padding: 6px 10px; border: 1px solid #ced4da; border-radius: 4px; }
    button { padding: 6px 12px; border: 0; border-radius: 4px; background: #6f42c1; color: #fff; cursor: pointer; }
    p { margin: 8px 0 0; font-weight: 600; color: #198754; min-height: 1.2em; }
    h4 { margin: 0 0 8px; font-size: 1rem; }
  </style>`;

const defineShadowElements = () => {
  const registry = window.customElements;
  if (!registry || registry.get("pg-shadow-card")) return;

  class PgShadowInner extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `${SHADOW_STYLE}
        <div class="box" style="margin-top:12px;background:#fff">
          <h4 id="nested-title">Nested shadow root</h4>
          <label><input type="checkbox" id="nested-shadow-checkbox" /> Accept nested terms</label>
          <p id="nested-shadow-status">Unchecked</p>
        </div>`;
      root.getElementById("nested-shadow-checkbox").addEventListener("change", (e) => {
        root.getElementById("nested-shadow-status").textContent = e.target.checked ? "Checked" : "Unchecked";
      });
    }
  }

  class PgShadowCard extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `${SHADOW_STYLE}
        <div class="box">
          <h4 id="shadow-title">Inside an open shadow root</h4>
          <input id="shadow-input" type="text" placeholder="Type inside the shadow DOM" />
          <button id="shadow-button" type="button">Submit</button>
          <p id="shadow-result"></p>
          <pg-shadow-inner id="shadow-inner-host"></pg-shadow-inner>
        </div>`;
      root.getElementById("shadow-button").addEventListener("click", () => {
        const value = root.getElementById("shadow-input").value.trim();
        root.getElementById("shadow-result").textContent = value ? `Shadow says: ${value}` : "Please type something";
      });
    }
  }

  class PgClosedShadow extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: "closed" });
      root.innerHTML = `${SHADOW_STYLE}
        <div class="box" style="border-color:#dc3545;background:#fff5f5">
          <h4>Closed shadow root</h4>
          <button id="closed-button" type="button" style="background:#dc3545">Click me (closed)</button>
          <p id="closed-result"></p>
        </div>`;
      root.getElementById("closed-button").addEventListener("click", () => {
        root.getElementById("closed-result").textContent = "You clicked inside a closed shadow root";
      });
    }
  }

  registry.define("pg-shadow-inner", PgShadowInner);
  registry.define("pg-shadow-card", PgShadowCard);
  registry.define("pg-closed-shadow", PgClosedShadow);
};
defineShadowElements();

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */
const randomToken = () => Math.random().toString(36).slice(2, 8);
const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const makeDynamicButtons = () =>
  shuffle(["Save", "Edit", "Delete"]).map((label) => ({ label, token: randomToken() }));

const MINI_PRODUCTS = [
  { name: "Blue Backpack", price: 49 },
  { name: "Red Sneakers", price: 79 },
  { name: "Green Hoodie", price: 59 },
  { name: "Black Watch", price: 129 },
];

const STOCKS = ["KTL", "TRT", "QAS", "SEL", "API"];
const randomPrice = () => (50 + Math.random() * 100).toFixed(2);

const readCookie = (name) =>
  document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${name}=`))
    ?.split("=")[1] || "";

const readStorage = () => ({
  cookie: readCookie("pg_session"),
  local: window.localStorage.getItem("pg_theme") || "",
  session: window.sessionStorage.getItem("pg_visit") || "",
});

const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */
const TrickyLocators = () => {
  const [dynamicButtons, setDynamicButtons] = useState(makeDynamicButtons);
  const [dynamicMsg, setDynamicMsg] = useState("");

  const [cartMsg, setCartMsg] = useState("");
  const [zooMsg, setZooMsg] = useState("");

  const [showHidden, setShowHidden] = useState(false);
  const [overlay, setOverlay] = useState(true);
  const [coveredMsg, setCoveredMsg] = useState("");

  const [svgMsg, setSvgMsg] = useState("");

  const [version, setVersion] = useState(1);
  const [prices, setPrices] = useState(() => STOCKS.map(randomPrice));
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [staleMsg, setStaleMsg] = useState("");

  const [storage, setStorage] = useState(readStorage);

  const [wordCount, setWordCount] = useState(countWords("Edit this text. Make some words bold."));

  const refreshPrices = () => {
    setVersion((v) => v + 1);
    setPrices(STOCKS.map(randomPrice));
  };

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = setInterval(() => {
      setVersion((v) => v + 1);
      setPrices(STOCKS.map(randomPrice));
    }, 3000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  const storageAction = (action) => {
    if (action === "cookie") document.cookie = "pg_session=katalon-truetest; path=/; max-age=3600";
    if (action === "local") window.localStorage.setItem("pg_theme", "dark");
    if (action === "session") window.sessionStorage.setItem("pg_visit", String(Date.now()));
    if (action === "clear") {
      document.cookie = "pg_session=; path=/; max-age=0";
      window.localStorage.removeItem("pg_theme");
      window.sessionStorage.removeItem("pg_visit");
    }
    setStorage(readStorage());
  };

  const format = (command) => document.execCommand(command, false);

  return (
    <PlaygroundLayout slug="tricky-locators">
      <Section
        id="dynamic-ids-section"
        title="1. Dynamic IDs, Classes & Order"
        practice="Every load and every click of “Regenerate” changes the ids, classes and the order. Click “Delete” using its text, e.g. //button[normalize-space()='Delete'] or //button[starts-with(@id,'action-')][.='Delete']."
      >
        <div className="d-flex flex-wrap gap-2 align-items-center" id="dynamic-buttons">
          {dynamicButtons.map((b) => (
            <button
              key={b.token}
              type="button"
              id={`action-${b.token}`}
              className={`btn btn-outline-dark css-${b.token}`}
              onClick={() => setDynamicMsg(`You clicked: ${b.label}`)}
            >
              {b.label}
            </button>
          ))}
          <button type="button" id="btn-regenerate" className="btn btn-link" onClick={() => setDynamicButtons(makeDynamicButtons())}>
            Regenerate
          </button>
        </div>
        <Result id="dynamic-result">{dynamicMsg}</Result>
        <small className="text-muted">
          Current ids:{" "}
          {dynamicButtons.map((b) => (
            <span key={b.token} className="pg-code me-1">
              action-{b.token}
            </span>
          ))}
        </small>
      </Section>

      <Section
        id="duplicates-section"
        title="2. Duplicate Elements (relative locators)"
        practice="All four “Add to cart” buttons are identical. Click the one for “Green Hoodie” without an index: //h3[text()='Green Hoodie']/ancestor::div[contains(@class,'pg-mini-card')]//button."
      >
        <div className="row g-3">
          {MINI_PRODUCTS.map((p) => (
            <div className="col-6 col-md-3" key={p.name}>
              <div className="pg-mini-card">
                <h3 className="h6">{p.name}</h3>
                <p className="mb-2 text-muted">${p.price.toFixed(2)}</p>
                <button type="button" className="btn btn-sm btn-dark" onClick={() => setCartMsg(`Added ${p.name} ($${p.price.toFixed(2)})`)}>
                  Add to cart
                </button>
              </div>
            </div>
          ))}
        </div>
        <Result id="duplicate-result">{cartMsg}</Result>
      </Section>

      <Section
        id="zoo-section"
        title="3. Locator Strategy Zoo"
        practice="Each element can only be found by one kind of attribute or by its text. Write one locator per element and verify the result text. Pay attention to the extra spaces, the &nbsp; and the text split across tags."
      >
        <div className="pg-zoo d-flex flex-wrap align-items-center">
          <input name="search_query" className="form-control d-inline-block w-auto" placeholder="Only has a name" onChange={() => setZooMsg("Typed in: name=search_query")} />
          <input className="form-control d-inline-block w-auto" placeholder="Locate me by placeholder" onChange={() => setZooMsg("Typed in: placeholder")} />
          <button type="button" data-testid="submit-order" className="btn btn-dark" onClick={() => setZooMsg("Clicked: data-testid=submit-order")}>
            Submit order
          </button>
          <button type="button" aria-label="Delete item" className="btn btn-outline-danger" onClick={() => setZooMsg("Clicked: aria-label=Delete item")}>
            <i className="fa fa-trash" aria-hidden="true"></i>
          </button>
          <button type="button" title="Settings" className="btn btn-outline-secondary" onClick={() => setZooMsg("Clicked: title=Settings")}>
            <i className="fa fa-gear" aria-hidden="true"></i>
          </button>
          <button type="button" className="btn btn-sm btn-secondary action-primary" onClick={() => setZooMsg("Clicked: class=action-primary")}>
            Class only
          </button>
          <button type="button" className="btn btn-outline-dark" onClick={() => setZooMsg("Clicked: padded text")}>
            {"   Padded    text   "}
          </button>
          <button type="button" className="btn btn-outline-dark" onClick={() => setZooMsg("Clicked: split text")}>
            Total: <span className="fw-bold">$120</span>
          </button>
          <button type="button" className="btn btn-outline-dark" onClick={() => setZooMsg("Clicked: non-breaking space")}>
            {"Non breaking space"}
          </button>
          <span className="badge bg-info text-dark fs-6" onClick={() => setZooMsg("Clicked: CaSe SeNsItIvE")} style={{ cursor: "pointer" }}>
            CaSe SeNsItIvE
          </span>
        </div>
        <Result id="zoo-result">{zooMsg}</Result>
      </Section>

      <Section
        id="hidden-section"
        title="4. Hidden & Covered Elements"
        practice="With everything hidden, compare Verify Element Present vs Verify Element Visible on each line. Then click “Click me if you can” while the overlay is on: a normal Click fails (element click intercepted). Dismiss the overlay or use a JavaScript click."
      >
        <button type="button" id="btn-toggle-hidden" className="btn btn-sm btn-dark mb-3" onClick={() => setShowHidden((s) => !s)}>
          {showHidden ? "Hide all" : "Show all"}
        </button>
        <div className="position-relative border rounded p-3 mb-3" style={{ minHeight: 60 }}>
          <p id="hidden-display" style={{ display: showHidden ? "block" : "none" }}>
            1. display: none
          </p>
          <p id="hidden-visibility" style={{ visibility: showHidden ? "visible" : "hidden" }}>
            2. visibility: hidden
          </p>
          <p id="hidden-opacity" style={{ opacity: showHidden ? 1 : 0 }}>
            3. opacity: 0
          </p>
          <p id="hidden-offscreen" className={showHidden ? undefined : "pg-offscreen"}>
            4. Positioned off-screen
          </p>
          <p id="hidden-zero-size" style={showHidden ? undefined : { height: 0, overflow: "hidden", margin: 0 }}>
            5. Zero height
          </p>
          {showHidden && <p id="hidden-removed">6. Removed from the DOM when hidden</p>}
        </div>

        <div className="pg-covered-wrap border rounded">
          <button type="button" id="btn-covered" className="btn btn-success" onClick={() => setCoveredMsg("You clicked the covered button")}>
            Click me if you can
          </button>
          {overlay && (
            <div id="covering-overlay" className="pg-overlay text-white small">
              <i className="fa fa-lock me-1" aria-hidden="true"></i> Covered by an overlay
            </div>
          )}
        </div>
        <div>
          <button type="button" id="btn-toggle-overlay" className="btn btn-link btn-sm px-0" onClick={() => setOverlay((o) => !o)}>
            {overlay ? "Dismiss overlay" : "Restore overlay"}
          </button>
        </div>
        <Result id="covered-result">{coveredMsg}</Result>
      </Section>

      <Section
        id="shadow-section"
        title="5. Shadow DOM"
        practice="XPath cannot enter a shadow root. In Katalon, create a Test Object for the host (pg-shadow-card), then for the input set “Shadow Root Parent” to that host and use a CSS selector (#shadow-input). For the nested checkbox chain two parents. The closed shadow root cannot be reached by locators at all."
      >
        <pg-shadow-card id="shadow-host"></pg-shadow-card>
        <div className="mt-3">
          <pg-closed-shadow id="closed-shadow-host"></pg-closed-shadow>
        </div>
      </Section>

      <Section
        id="svg-section"
        title="6. SVG Elements"
        practice="Click each shape. SVG tags live in another namespace, so //svg/circle fails. Use //*[name()='svg']//*[name()='circle'] or the CSS selector #svg-circle."
      >
        <svg id="pg-svg" width="340" height="130" viewBox="0 0 340 130" role="img" aria-label="Clickable shapes">
          <circle id="svg-circle" cx="60" cy="65" r="45" fill="#0d6efd" style={{ cursor: "pointer" }} onClick={() => setSvgMsg("You clicked the circle")} />
          <rect id="svg-rect" x="130" y="20" width="90" height="90" rx="8" fill="#198754" style={{ cursor: "pointer" }} onClick={() => setSvgMsg("You clicked the square")} />
          <polygon id="svg-triangle" points="290,20 335,110 245,110" fill="#dc3545" style={{ cursor: "pointer" }} onClick={() => setSvgMsg("You clicked the triangle")} />
          <text x="60" y="125" textAnchor="middle" fontSize="12">
            circle
          </text>
          <text x="175" y="125" textAnchor="middle" fontSize="12">
            square
          </text>
        </svg>
        <Result id="svg-result">{svgMsg}</Result>
      </Section>

      <Section
        id="stale-section"
        title="7. Stale Elements"
        practice="Find the KTL row, click “Refresh prices”, then use the element you found before: Selenium throws StaleElementReferenceException because React replaced the DOM node. Find the element again after each refresh. Turn on auto refresh for extra pain."
      >
        <div className="d-flex gap-3 align-items-center mb-2">
          <button type="button" id="btn-refresh-prices" className="btn btn-sm btn-dark" onClick={refreshPrices}>
            Refresh prices
          </button>
          <div className="form-check form-switch mb-0">
            <input className="form-check-input" type="checkbox" role="switch" id="auto-refresh" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
            <label className="form-check-label" htmlFor="auto-refresh">
              Auto refresh every 3s
            </label>
          </div>
        </div>
        <ul className="list-group" id="price-list" data-version={version}>
          {STOCKS.map((s, i) => (
            <li key={`${s}-${version}`} className="list-group-item d-flex justify-content-between align-items-center" data-symbol={s}>
              <span>{s}</span>
              <span className="price">${prices[i]}</span>
              <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setStaleMsg(`You watched ${s} at $${prices[i]}`)}>
                Watch
              </button>
            </li>
          ))}
        </ul>
        <Result id="stale-result">{staleMsg}</Result>
      </Section>

      <Section
        id="storage-section"
        title="8. Cookies & Browser Storage"
        practice="Set each value and read it back in Katalon: the cookie with DriverFactory.getWebDriver().manage().getCookieNamed('pg_session'), storage with Execute JavaScript (return localStorage.getItem('pg_theme')). Use Delete All Cookies to reset."
      >
        <div className="d-flex flex-wrap gap-2 mb-3">
          <button type="button" id="btn-set-cookie" className="btn btn-sm btn-dark" onClick={() => storageAction("cookie")}>
            Set cookie
          </button>
          <button type="button" id="btn-set-local" className="btn btn-sm btn-dark" onClick={() => storageAction("local")}>
            Set localStorage
          </button>
          <button type="button" id="btn-set-session" className="btn btn-sm btn-dark" onClick={() => storageAction("session")}>
            Set sessionStorage
          </button>
          <button type="button" id="btn-refresh-storage" className="btn btn-sm btn-outline-dark" onClick={() => setStorage(readStorage())}>
            Re-read values
          </button>
          <button type="button" id="btn-clear-storage" className="btn btn-sm btn-outline-danger" onClick={() => storageAction("clear")}>
            Clear all
          </button>
        </div>
        <dl className="row mb-0" id="storage-values">
          <dt className="col-sm-4">Cookie pg_session</dt>
          <dd className="col-sm-8" id="cookie-value">
            {storage.cookie || "(not set)"}
          </dd>
          <dt className="col-sm-4">localStorage pg_theme</dt>
          <dd className="col-sm-8" id="local-value">
            {storage.local || "(not set)"}
          </dd>
          <dt className="col-sm-4">sessionStorage pg_visit</dt>
          <dd className="col-sm-8 mb-0" id="session-value">
            {storage.session || "(not set)"}
          </dd>
        </dl>
      </Section>

      <Section
        id="editor-section"
        title="9. Rich Text Editor (contenteditable)"
        practice="This is a <div contenteditable>, not an input. Click it, select all with Ctrl+A, type new text with Send Keys, make a word bold, then verify the word count."
      >
        <div className="btn-group btn-group-sm mb-2" role="toolbar" aria-label="Formatting">
          <button type="button" id="btn-bold" className="btn btn-outline-dark" aria-label="Bold" onMouseDown={(e) => e.preventDefault()} onClick={() => format("bold")}>
            <i className="fa fa-bold" aria-hidden="true"></i>
          </button>
          <button type="button" id="btn-italic" className="btn btn-outline-dark" aria-label="Italic" onMouseDown={(e) => e.preventDefault()} onClick={() => format("italic")}>
            <i className="fa fa-italic" aria-hidden="true"></i>
          </button>
          <button type="button" id="btn-underline" className="btn btn-outline-dark" aria-label="Underline" onMouseDown={(e) => e.preventDefault()} onClick={() => format("underline")}>
            <i className="fa fa-underline" aria-hidden="true"></i>
          </button>
        </div>
        <div
          id="rich-editor"
          className="form-control pg-editor"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Rich text editor"
          onInput={(e) => setWordCount(countWords(e.currentTarget.innerText))}
        >
          <p className="mb-0">Edit this text. Make some words bold.</p>
        </div>
        <small id="editor-word-count" className="text-muted">
          Words: {wordCount}
        </small>
      </Section>
    </PlaygroundLayout>
  );
};

export default TrickyLocators;
