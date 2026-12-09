import React, { useEffect, useRef, useState } from "react";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

const HOVER_USERS = [
  { name: "user1", color: "#0d6efd" },
  { name: "user2", color: "#6f42c1" },
  { name: "user3", color: "#d63384" },
];
const INITIAL_BOARD = {
  todo: ["Write test cases", "Record a session with TrueTest", "Review locators"],
  done: ["Install Katalon Studio"],
};
const SCROLL_TARGET = 42;

// Converts a mouse x position on the custom slider track to a value from 0 to 100.
const valueFromX = (track, clientX) => {
  const r = track.getBoundingClientRect();
  return Math.round(Math.min(Math.max((clientX - r.left) / r.width, 0), 1) * 100);
};

const describeKey = (e) => {
  const key = e.key === " " ? "Space" : e.key;
  if (["Control", "Shift", "Alt", "Meta"].includes(key)) return key;
  const mods = [e.ctrlKey && "Control", e.altKey && "Alt", e.shiftKey && key.length > 1 && "Shift", e.metaKey && "Meta"].filter(Boolean);
  return [...mods, key.length === 1 ? key.toUpperCase() : key].join(" + ");
};

const MouseKeyboard = () => {
  // Hover
  const [menuOpen, setMenuOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [menuMsg, setMenuMsg] = useState("");
  const [tooltip, setTooltip] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  // Mouse drag & drop
  const zoneRef = useRef(null);
  const dragStart = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dropped, setDropped] = useState(false);

  // HTML5 drag & drop
  const [board, setBoard] = useState(INITIAL_BOARD);
  const dragCard = useRef(null);
  const [overColumn, setOverColumn] = useState(null);

  // Sliders
  const [nativeValue, setNativeValue] = useState(50);
  const [customValue, setCustomValue] = useState(20);
  const trackRef = useRef(null);
  const [sliding, setSliding] = useState(false);

  // Keyboard
  const [lastKey, setLastKey] = useState("");
  const [shortcutOpen, setShortcutOpen] = useState(false);
  const [pasteValue, setPasteValue] = useState("");
  const [pasteCheck, setPasteCheck] = useState(null);

  // Scroll
  const [claimMsg, setClaimMsg] = useState("");
  const [showTop, setShowTop] = useState(false);
  const sentinelRef = useRef(null);
  const [lazyState, setLazyState] = useState("waiting");

  /* ---------- mouse-event drag and drop (works with Katalon Drag And Drop To Object) ---------- */
  const onBoxMouseDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => setOffset({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
    const up = (e) => {
      setDragging(false);
      const r = zoneRef.current.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      setDropped(inside);
      if (!inside) setOffset({ x: 0, y: 0 });
    };
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
    };
  }, [dragging]);

  /* ---------- HTML5 drag and drop (Kanban) ---------- */
  const onCardDragStart = (e, card, from) => {
    dragCard.current = { card, from };
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", card);
  };
  const onColumnDrop = (e, column) => {
    e.preventDefault();
    const drag = dragCard.current;
    setOverColumn(null);
    dragCard.current = null;
    if (!drag || drag.from === column) return;
    setBoard((b) => ({
      ...b,
      [drag.from]: b[drag.from].filter((c) => c !== drag.card),
      [column]: [...b[column], drag.card],
    }));
  };

  /* ---------- custom slider ---------- */
  useEffect(() => {
    if (!sliding) return undefined;
    const move = (e) => setCustomValue(valueFromX(trackRef.current, e.clientX));
    const up = () => setSliding(false);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
    };
  }, [sliding]);
  const onSliderKey = (e) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (e.key === "Home") setCustomValue(0);
    else if (e.key === "End") setCustomValue(100);
    else if (step) setCustomValue((v) => Math.min(Math.max(v + step, 0), 100));
    else return;
    e.preventDefault();
  };

  /* ---------- keyboard shortcut: Ctrl/Cmd + K ---------- */
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShortcutOpen(true);
      } else if (e.key === "Escape") {
        setShortcutOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- scrolling ---------- */
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !("IntersectionObserver" in window)) return undefined;
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLazyState("loading");
        timer = setTimeout(() => setLazyState("loaded"), 1000);
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const pickMenu = (item) => {
    setMenuMsg(`You selected: ${item}`);
    setMenuOpen(false);
    setSubOpen(false);
  };

  return (
    <PlaygroundLayout slug="mouse-keyboard">
      <Section
        id="hover-section"
        title="1. Hover: Menus, Cards & Tooltips"
        practice="Mouse Over “Categories”, then “Electronics”, then click “Phones”. Hover each avatar card and verify its caption. Hover the tooltip button and verify the tooltip text; read the native tooltip with Get Attribute (title)."
      >
        <div className="d-flex flex-wrap gap-4 align-items-start mb-4">
          <div
            className="pg-hover-menu"
            onMouseEnter={() => setMenuOpen(true)}
            onMouseLeave={() => {
              setMenuOpen(false);
              setSubOpen(false);
            }}
          >
            <button type="button" id="hover-menu-trigger" className="btn btn-dark" aria-haspopup="true" aria-expanded={menuOpen}>
              Categories <i className="fa fa-caret-down ms-1" aria-hidden="true"></i>
            </button>
            {menuOpen && (
              <ul id="hover-menu" className="pg-menu" role="menu">
                <li role="none">
                  <button type="button" role="menuitem" onClick={() => pickMenu("Men's Clothing")}>
                    Men's Clothing
                  </button>
                </li>
                <li role="none">
                  <button type="button" role="menuitem" onClick={() => pickMenu("Women's Clothing")}>
                    Women's Clothing
                  </button>
                </li>
                <li role="none" className="pg-has-sub" onMouseEnter={() => setSubOpen(true)} onMouseLeave={() => setSubOpen(false)}>
                  <button type="button" role="menuitem" id="hover-electronics" aria-haspopup="true" aria-expanded={subOpen}>
                    Electronics <i className="fa fa-caret-right float-end mt-1" aria-hidden="true"></i>
                  </button>
                  {subOpen && (
                    <ul id="hover-submenu" className="pg-menu" role="menu">
                      {["Laptops", "Phones", "Headphones"].map((item) => (
                        <li role="none" key={item}>
                          <button type="button" role="menuitem" onClick={() => pickMenu(`Electronics > ${item}`)}>
                            {item}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              </ul>
            )}
          </div>

          <div className="position-relative">
            <button
              type="button"
              id="tooltip-btn"
              className="btn btn-outline-dark"
              aria-describedby={tooltip ? "tooltip-text" : undefined}
              onMouseEnter={() => setTooltip(true)}
              onMouseLeave={() => setTooltip(false)}
              onFocus={() => setTooltip(true)}
              onBlur={() => setTooltip(false)}
            >
              Hover for tooltip
            </button>
            {tooltip && (
              <div role="tooltip" id="tooltip-text" className="pg-tooltip">
                You hovered over the button!
              </div>
            )}
          </div>

          <span id="native-tooltip" title="This is a native browser tooltip" className="text-decoration-underline mt-2" style={{ cursor: "help" }}>
            Native title tooltip
          </span>
        </div>
        <Result id="hover-menu-result">{menuMsg}</Result>

        <div className="d-flex flex-wrap gap-3 mt-3" id="hover-cards">
          {HOVER_USERS.map((u) => (
            <figure className="pg-hover-card mb-0" key={u.name} data-user={u.name}>
              <div className="pg-avatar" style={{ background: u.color }} aria-hidden="true">
                <i className="fa fa-user"></i>
              </div>
              <figcaption>
                <div className="fw-bold">name: {u.name}</div>
                <button type="button" className="btn btn-link btn-sm text-white p-0" onClick={() => setProfileMsg(`Viewing profile of ${u.name}`)}>
                  View profile
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
        <Result id="profile-result">{profileMsg}</Result>
      </Section>

      <Section
        id="drag-section"
        title="2. Drag & Drop (mouse events)"
        practice="Use Drag And Drop To Object from “Drag me” to the drop zone and verify the text “Dropped!”. Then try Drag And Drop By Offset."
      >
        <div className="pg-dnd-area">
          <div
            id="draggable"
            className={`pg-draggable${dragging ? " dragging" : ""}`}
            style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
            onMouseDown={onBoxMouseDown}
          >
            Drag me
          </div>
          <div id="droppable" ref={zoneRef} className={`pg-dropzone${dropped ? " dropped" : ""}`}>
            <p className="mb-0">{dropped ? "Dropped!" : "Drop here"}</p>
          </div>
        </div>
        <button
          type="button"
          id="btn-reset-drag"
          className="btn btn-link btn-sm px-0"
          onClick={() => {
            setOffset({ x: 0, y: 0 });
            setDropped(false);
          }}
        >
          Reset
        </button>
      </Section>

      <Section
        id="kanban-section"
        title="3. Drag & Drop (HTML5 draggable)"
        practice="Move “Write test cases” to Done. Note: Selenium-based Drag And Drop To Object often does nothing on HTML5 draggable elements. See the guide for the Execute JavaScript workaround."
      >
        <div className="pg-kanban">
          {[
            ["todo", "To Do"],
            ["done", "Done"],
          ].map(([column, label]) => (
            <div
              key={column}
              id={`kanban-${column}`}
              data-column={column}
              className={`pg-kanban-col${overColumn === column ? " over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setOverColumn(column);
              }}
              onDragLeave={() => setOverColumn(null)}
              onDrop={(e) => onColumnDrop(e, column)}
            >
              <h3 className="h6">
                {label} (<span className="kanban-count">{board[column].length}</span>)
              </h3>
              {board[column].map((card) => (
                <div
                  key={card}
                  className="pg-kanban-card"
                  draggable="true"
                  data-card={card}
                  onDragStart={(e) => onCardDragStart(e, card, column)}
                  onDragEnd={() => setOverColumn(null)}
                >
                  {card}
                </div>
              ))}
            </div>
          ))}
        </div>
        <button type="button" id="btn-reset-board" className="btn btn-link btn-sm px-0 mt-2" onClick={() => setBoard(INITIAL_BOARD)}>
          Reset board
        </button>
      </Section>

      <Section
        id="slider-section"
        title="4. Sliders"
        practice="Move the native slider with Send Keys (Arrow Right) and with Drag And Drop By Offset. For the custom slider, drag the handle and verify aria-valuenow; also try Home / End keys."
      >
        <label htmlFor="native-slider" className="form-label">
          Native range slider: <strong id="native-slider-value">{nativeValue}</strong>
        </label>
        <input
          type="range"
          id="native-slider"
          className="form-range"
          style={{ maxWidth: 300 }}
          min={0}
          max={100}
          value={nativeValue}
          onChange={(e) => setNativeValue(Number(e.target.value))}
        />

        <p className="mt-3 mb-0">
          Custom slider (div-based): <strong id="custom-slider-value">{customValue}</strong>
        </p>
        <div
          ref={trackRef}
          id="custom-slider"
          className="pg-slider-track"
          onMouseDown={(e) => {
            e.preventDefault();
            setCustomValue(valueFromX(trackRef.current, e.clientX));
            setSliding(true);
          }}
        >
          <div className="pg-slider-fill" style={{ width: `${customValue}%` }}></div>
          <div
            id="custom-slider-handle"
            className="pg-slider-handle"
            role="slider"
            tabIndex={0}
            aria-label="Volume"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={customValue}
            style={{ left: `${customValue}%` }}
            onKeyDown={onSliderKey}
          ></div>
        </div>
      </Section>

      <Section
        id="keyboard-section"
        title="5. Keyboard"
        practice="Send Keys ENTER, TAB, ESCAPE and Keys.chord(CONTROL, 'a') to the input and verify the text. Press Ctrl+K (Cmd+K on Mac) to open the panel, Escape to close it. Copy the source text with Ctrl+A / Ctrl+C and paste it into the target."
      >
        <label htmlFor="key-input" className="form-label">
          Key press detector
        </label>
        <input
          id="key-input"
          className="form-control"
          style={{ maxWidth: 360 }}
          placeholder="Click here and press any key"
          onKeyDown={(e) => setLastKey(describeKey(e))}
        />
        <Result id="key-result">{lastKey && `You pressed: ${lastKey}`}</Result>

        <p className="mt-3 mb-1">
          Shortcut: press <kbd>Ctrl</kbd> + <kbd>K</kbd> (or <kbd>⌘</kbd> + <kbd>K</kbd>) anywhere on this page.
        </p>
        {shortcutOpen && (
          <div id="shortcut-panel" className="pg-shortcut-panel card shadow" role="dialog" aria-label="Shortcut panel">
            <div className="card-body">
              <h3 className="h5">Shortcut detected!</h3>
              <p className="mb-2">You opened the quick panel with Ctrl / Cmd + K.</p>
              <button type="button" id="btn-close-shortcut" className="btn btn-sm btn-dark" onClick={() => setShortcutOpen(false)}>
                Close (Esc)
              </button>
            </div>
          </div>
        )}

        <div className="row g-2 mt-2" style={{ maxWidth: 640 }}>
          <div className="col-sm-5">
            <label htmlFor="copy-source" className="form-label small">
              Source
            </label>
            <input id="copy-source" className="form-control" defaultValue="Katalon TrueTest 2026" />
          </div>
          <div className="col-sm-5">
            <label htmlFor="paste-target" className="form-label small">
              Target (paste here)
            </label>
            <input id="paste-target" className="form-control" value={pasteValue} onChange={(e) => setPasteValue(e.target.value)} />
          </div>
          <div className="col-sm-2 d-flex align-items-end">
            <button
              type="button"
              id="btn-check-paste"
              className="btn btn-outline-dark w-100"
              onClick={() => setPasteCheck(pasteValue === document.getElementById("copy-source").value)}
            >
              Check
            </button>
          </div>
        </div>
        {pasteCheck !== null && (
          <Result id="paste-result" tone={pasteCheck ? "success" : "danger"}>
            {pasteCheck ? "Match! The text was copied correctly" : "Not matching yet"}
          </Result>
        )}
      </Section>

      <Section
        id="scroll-section"
        title="6. Scrolling & Lazy Loading"
        practice={`Scroll To Element on item ${SCROLL_TARGET} inside the box and click “Claim”. Scroll to the bottom of the page and wait for the lazy content. Click “Back to top” when it appears.`}
      >
        <div className="pg-scroll-box" id="scroll-box">
          <ul className="list-group list-group-flush">
            {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => (
              <li
                key={n}
                id={`scroll-item-${n}`}
                className={`list-group-item d-flex justify-content-between align-items-center${n === SCROLL_TARGET ? " list-group-item-warning" : ""}`}
              >
                {n === SCROLL_TARGET ? `Item ${n} - you found me!` : `Item ${n}`}
                {n === SCROLL_TARGET && (
                  <button type="button" id="btn-claim" className="btn btn-sm btn-dark" onClick={() => setClaimMsg(`You claimed item ${SCROLL_TARGET}`)}>
                    Claim
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
        <Result id="scroll-result">{claimMsg}</Result>

        <div style={{ height: 600 }} className="d-flex align-items-center justify-content-center text-muted border rounded my-3">
          <span>Keep scrolling down...</span>
        </div>
        <div ref={sentinelRef} id="lazy-sentinel">
          {lazyState === "waiting" && <p className="text-muted mb-0">Lazy content loads when this area is visible.</p>}
          {lazyState === "loading" && <p className="text-muted mb-0">Loading lazy content...</p>}
          {lazyState === "loaded" && (
            <div id="lazy-content" className="alert alert-info mb-0">
              Lazy content loaded. You reached the bottom!
            </div>
          )}
        </div>
      </Section>

      {showTop && (
        <button
          type="button"
          id="back-to-top"
          className="btn btn-dark pg-back-to-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <i className="fa fa-arrow-up" aria-hidden="true"></i>
        </button>
      )}
    </PlaygroundLayout>
  );
};

export default MouseKeyboard;
