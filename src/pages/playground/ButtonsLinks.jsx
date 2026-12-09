import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

const COUNTER_MAX = 10;
const randomId = () => Math.random().toString(36).slice(2, 8);

const ButtonsLinks = () => {
  const [clickMsg, setClickMsg] = useState("");
  const [doubleMsg, setDoubleMsg] = useState("");
  const [contextMenu, setContextMenu] = useState(null);
  const [contextMsg, setContextMsg] = useState("");

  const [count, setCount] = useState(0);

  const [agreed, setAgreed] = useState(false);
  const [continueMsg, setContinueMsg] = useState("");
  const [saveState, setSaveState] = useState("idle");
  const [liked, setLiked] = useState(false);
  const [fakeMsg, setFakeMsg] = useState("");

  const [dynamicId, setDynamicId] = useState(randomId);
  const [dynamicClicks, setDynamicClicks] = useState(0);

  const saveTimer = useRef(null);
  useEffect(() => () => clearTimeout(saveTimer.current), []);

  // Close the custom context menu on any click or Escape.
  useEffect(() => {
    if (!contextMenu) return undefined;
    const close = () => setContextMenu(null);
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [contextMenu]);

  const handleSave = () => {
    setSaveState("loading");
    saveTimer.current = setTimeout(() => setSaveState("done"), 2000);
  };

  return (
    <PlaygroundLayout slug="buttons">
      <Section
        id="click-types"
        title="1. Click, Double Click & Right Click"
        practice="Use Click, Double Click and Right Click on the right buttons and verify each message. Open the context menu and choose “Copy”."
      >
        <div className="d-flex flex-wrap gap-2">
          <button type="button" id="btn-click" className="btn btn-primary" onClick={() => setClickMsg("You have done a single click")}>
            Click Me
          </button>
          <button
            type="button"
            id="btn-double-click"
            className="btn btn-primary"
            onDoubleClick={() => setDoubleMsg("You have done a double click")}
          >
            Double Click Me
          </button>
          <button
            type="button"
            id="btn-right-click"
            className="btn btn-primary"
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu({ x: e.clientX, y: e.clientY });
            }}
          >
            Right Click Me
          </button>
        </div>
        <Result id="click-result">{clickMsg}</Result>
        <Result id="double-click-result">{doubleMsg}</Result>
        <Result id="right-click-result">{contextMsg}</Result>

        {contextMenu && (
          <ul
            id="context-menu"
            role="menu"
            className="pg-context-menu"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            {["Edit", "Copy", "Delete"].map((item) => (
              <li role="none" key={item}>
                <button type="button" role="menuitem" onClick={() => setContextMsg(`You selected: ${item}`)}>
                  {item}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        id="counter-section"
        title="2. Counter With Limits"
        practice={`Click Increase until ${COUNTER_MAX} and verify the button becomes disabled. Verify Decrease is disabled at 0. Read the value with Get Text.`}
      >
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            id="btn-decrease"
            className="btn btn-outline-dark"
            aria-label="Decrease"
            disabled={count === 0}
            onClick={() => setCount((c) => c - 1)}
          >
            <i className="fa fa-minus" aria-hidden="true"></i>
          </button>
          <span id="counter-value" className="fs-3 fw-bold" data-value={count}>
            {count}
          </span>
          <button
            type="button"
            id="btn-increase"
            className="btn btn-outline-dark"
            aria-label="Increase"
            disabled={count === COUNTER_MAX}
            onClick={() => setCount((c) => c + 1)}
          >
            <i className="fa fa-plus" aria-hidden="true"></i>
          </button>
          <button type="button" id="btn-counter-reset" className="btn btn-link" onClick={() => setCount(0)}>
            Reset
          </button>
        </div>
        {count === COUNTER_MAX && <Result id="counter-max-message" tone="warning">Maximum reached</Result>}
      </Section>

      <Section
        id="button-states"
        title="3. Button States"
        practice="Verify “Continue” is not clickable until the checkbox is checked. Click Save and wait until the button text is “Saved”. Check the aria-pressed value of the Like button before and after clicking."
      >
        <div className="row g-4">
          <div className="col-md-6">
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="enable-checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="enable-checkbox">
                I have read the instructions
              </label>
            </div>
            <button
              type="button"
              id="btn-continue"
              className="btn btn-dark"
              disabled={!agreed}
              onClick={() => setContinueMsg("Continue clicked")}
            >
              Continue
            </button>
            <Result id="continue-result">{continueMsg}</Result>
          </div>
          <div className="col-md-6">
            <button
              type="button"
              id="btn-save"
              data-state={saveState}
              className={`btn ${saveState === "done" ? "btn-success" : "btn-dark"}`}
              disabled={saveState === "loading"}
              onClick={handleSave}
            >
              {saveState === "loading" && (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              )}
              {saveState === "idle" ? "Save" : saveState === "loading" ? "Saving..." : "Saved"}
            </button>
            <button
              type="button"
              id="btn-like"
              className={`btn ms-2 ${liked ? "btn-danger" : "btn-outline-danger"}`}
              aria-pressed={liked}
              onClick={() => setLiked((l) => !l)}
            >
              <i className="fa fa-heart me-1" aria-hidden="true"></i>
              {liked ? "Liked" : "Like"}
            </button>
            <span id="like-count" className="ms-2 text-muted">
              {liked ? 1 : 0} like{liked ? "" : "s"}
            </span>
          </div>
          <div className="col-12">
            <p className="mb-2 small text-muted">Things that look like buttons but are not &lt;button&gt;:</p>
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <a
                href="#fake-buttons"
                id="link-as-button"
                role="button"
                className="btn btn-outline-dark"
                onClick={(e) => {
                  e.preventDefault();
                  setFakeMsg("You clicked: link styled as a button");
                }}
              >
                Link styled as button
              </a>
              <div
                role="button"
                tabIndex={0}
                className="pg-fake-btn"
                onClick={() => setFakeMsg("You clicked: div with role=button")}
                onKeyDown={(e) => e.key === "Enter" && setFakeMsg("You clicked: div with role=button")}
              >
                Div with role=button
              </div>
              <span className="pg-fake-btn" onClick={() => setFakeMsg("You clicked: plain span")}>
                Plain span (no role)
              </span>
            </div>
            <Result id="fake-button-result">{fakeMsg}</Result>
          </div>
        </div>
      </Section>

      <Section
        id="dynamic-button"
        title="4. Button With a Dynamic ID"
        practice="The id changes on every load and every click. Build a locator that does not use the id (text, class or a partial XPath)."
      >
        <button
          type="button"
          id={`btn-${dynamicId}`}
          className="btn btn-warning btn-dynamic"
          onClick={() => {
            setDynamicClicks((c) => c + 1);
            setDynamicId(randomId());
          }}
        >
          Dynamic ID Button
        </button>
        <Result id="dynamic-click-result">
          {dynamicClicks > 0 ? `Clicked ${dynamicClicks} time${dynamicClicks > 1 ? "s" : ""}` : ""}
        </Result>
        <small className="text-muted">
          Current id: <span className="pg-code">btn-{dynamicId}</span>
        </small>
      </Section>

      <Section
        id="links-section"
        title="5. Links & Downloads"
        practice="Click the internal link and verify the URL with Get Url. Click the broken link and verify the 404 text. Download the file and check it exists in your download folder."
      >
        <ul className="list-unstyled mb-0">
          <li className="mb-2">
            <Link to="/product" id="link-products">
              Internal link: go to the Products page
            </Link>
          </li>
          <li className="mb-2">
            <Link to="/playground/this-page-does-not-exist" id="link-broken">
              Broken link: leads to a 404 page
            </Link>
          </li>
          <li className="mb-2">
            <a href="#links-section" id="link-anchor">
              Anchor link: stays on this page and changes the URL hash
            </a>
          </li>
          <li className="mb-2">
            <a href="/practice-files/sample.txt" download id="link-download">
              <i className="fa fa-download me-1" aria-hidden="true"></i>Download sample.txt
            </a>
          </li>
          <li>
            <a href="/practice-files/sample.csv" download="orders-export.csv" id="link-download-renamed">
              <i className="fa fa-file-csv me-1" aria-hidden="true"></i>Download CSV (saved as orders-export.csv)
            </a>
          </li>
        </ul>
      </Section>
    </PlaygroundLayout>
  );
};

export default ButtonsLinks;
