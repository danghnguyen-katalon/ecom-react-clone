import React, { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

const randomBetween = (min, max) => Math.floor(min + Math.random() * (max - min + 1));
const PAGE = 5;
const MAX_ITEMS = 20;
const FAKE_USERS = [
  { name: "Linh Tran", email: "linh.tran@example.com", city: "Hanoi" },
  { name: "Minh Pham", email: "minh.pham@example.com", city: "Da Nang" },
  { name: "Thao Nguyen", email: "thao.nguyen@example.com", city: "Ho Chi Minh City" },
];

// setTimeout that is cleared automatically when the page unmounts.
const useLater = () => {
  const timers = useRef([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  return useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);
};

const Spinner = ({ id, label = "Loading..." }) => (
  <div id={id} className="d-flex align-items-center gap-2 text-muted my-2">
    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
    <span>{label}</span>
  </div>
);

const DynamicWaits = () => {
  const later = useLater();

  // 1. Appear after loading
  const [exA, setExA] = useState("idle");
  const [exB, setExB] = useState("idle");

  // 2. Add / remove
  const [checkboxPresent, setCheckboxPresent] = useState(true);
  const [checkboxBusy, setCheckboxBusy] = useState(false);
  const [checkboxMsg, setCheckboxMsg] = useState("");

  // 3. Enable / disable
  const [inputEnabled, setInputEnabled] = useState(false);
  const [inputBusy, setInputBusy] = useState(false);
  const [inputMsg, setInputMsg] = useState("");

  // 4. Countdown
  const [countdown, setCountdown] = useState(null);
  const [countdownMsg, setCountdownMsg] = useState("");

  // 5. Status text
  const [orderStatus, setOrderStatus] = useState("Pending");

  // 6. Progress
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);

  // 7. Load more
  const [items, setItems] = useState(PAGE);
  const [loadingMore, setLoadingMore] = useState(false);

  // 8. Flash message
  const [flash, setFlash] = useState(false);

  // 9. Fake API
  const [apiMode, setApiMode] = useState("random");
  const [api, setApi] = useState({ state: "idle" });

  const startA = () => {
    setExA("loading");
    later(() => setExA("done"), 3000);
  };
  const startB = () => {
    setExB("loading");
    later(() => setExB("done"), randomBetween(2000, 5000));
  };

  const toggleCheckbox = () => {
    const removing = checkboxPresent;
    setCheckboxBusy(true);
    setCheckboxMsg("");
    later(() => {
      setCheckboxPresent(!removing);
      setCheckboxMsg(removing ? "It's gone!" : "It's back!");
      setCheckboxBusy(false);
    }, 2000);
  };

  const toggleInput = () => {
    const enabling = !inputEnabled;
    setInputBusy(true);
    setInputMsg("");
    later(() => {
      setInputEnabled(enabling);
      setInputMsg(enabling ? "It's enabled!" : "It's disabled!");
      setInputBusy(false);
    }, 2000);
  };

  useEffect(() => {
    if (countdown === null || countdown === 0) return undefined;
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [countdown]);

  const processOrder = () => {
    setOrderStatus("Processing");
    later(() => setOrderStatus("Completed"), randomBetween(2000, 4000));
  };

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 100;
        return p + 1;
      });
    }, 100);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (progress >= 100) setRunning(false);
  }, [progress]);

  const loadMore = () => {
    setLoadingMore(true);
    later(() => {
      setItems((n) => Math.min(n + PAGE, MAX_ITEMS));
      setLoadingMore(false);
    }, 1500);
  };

  const showFlash = () => {
    setFlash(true);
    later(() => setFlash(false), 3000);
  };

  const fetchUser = () => {
    setApi({ state: "loading" });
    const fail = apiMode === "fail" || (apiMode === "random" && Math.random() < 0.3);
    later(() => {
      if (fail) setApi({ state: "error" });
      else setApi({ state: "success", user: FAKE_USERS[randomBetween(0, FAKE_USERS.length - 1)] });
    }, randomBetween(1000, 3000));
  };

  const statusClass = { Pending: "bg-secondary", Processing: "bg-warning text-dark", Completed: "bg-success" };

  return (
    <PlaygroundLayout slug="waits">
      <Section
        id="appear-section"
        title="1. Element Appears After Loading"
        practice="Example A: the text is already in the page but hidden — use Wait For Element Visible. Example B: the text does not exist until loading ends (2–5s, random) — Wait For Element Present/Visible. Never use a fixed Delay."
      >
        <div className="row">
          <div className="col-md-6">
            <h3 className="h6">Example A: hidden element becomes visible</h3>
            <button type="button" id="btn-start-a" className="btn btn-dark btn-sm" onClick={startA} disabled={exA === "loading"}>
              Start
            </button>
            {exA === "loading" && <Spinner id="loading-a" />}
            <h4 id="finish-a" className="h5 mt-2 text-success" style={{ display: exA === "done" ? "block" : "none" }}>
              Hello World!
            </h4>
          </div>
          <div className="col-md-6">
            <h3 className="h6">Example B: element is rendered after loading</h3>
            <button type="button" id="btn-start-b" className="btn btn-dark btn-sm" onClick={startB} disabled={exB === "loading"}>
              Start
            </button>
            {exB === "loading" && <Spinner id="loading-b" />}
            {exB === "done" && (
              <h4 id="finish-b" className="h5 mt-2 text-success">
                Hello World!
              </h4>
            )}
          </div>
        </div>
      </Section>

      <Section
        id="add-remove-section"
        title="2. Remove & Add an Element"
        practice="Click Remove, then Wait For Element Not Present on the checkbox and verify “It's gone!”. Click Add and wait for it to come back."
      >
        <div className="d-flex align-items-center gap-3" style={{ minHeight: 40 }}>
          {checkboxPresent && (
            <div className="form-check mb-0" id="dynamic-checkbox-wrap">
              <input className="form-check-input" type="checkbox" id="dynamic-checkbox" />
              <label className="form-check-label" htmlFor="dynamic-checkbox">
                A checkbox
              </label>
            </div>
          )}
          <button type="button" id="btn-remove-add" className="btn btn-outline-dark btn-sm" disabled={checkboxBusy} onClick={toggleCheckbox}>
            {checkboxPresent ? "Remove" : "Add"}
          </button>
        </div>
        {checkboxBusy && <Spinner id="loading-checkbox" label="Wait for it..." />}
        <Result id="checkbox-message">{checkboxMsg}</Result>
      </Section>

      <Section
        id="enable-section"
        title="3. Enable & Disable an Input"
        practice="Click Enable, Wait For Element Clickable (or Verify Element Has Attribute 'disabled' = false), then type into the input."
      >
        <div className="input-group" style={{ maxWidth: 420 }}>
          <input id="dynamic-input" className="form-control" placeholder="Type here when enabled" disabled={!inputEnabled} />
          <button type="button" id="btn-enable-disable" className="btn btn-outline-dark" disabled={inputBusy} onClick={toggleInput}>
            {inputEnabled ? "Disable" : "Enable"}
          </button>
        </div>
        {inputBusy && <Spinner id="loading-input" label="Wait for it..." />}
        <Result id="input-message">{inputMsg}</Result>
      </Section>

      <Section
        id="countdown-section"
        title="4. Button Enabled After a Countdown"
        practice="Start the countdown and use Wait For Element Clickable (timeout > 5s) on the second button before clicking it."
      >
        <div className="d-flex gap-2">
          <button
            type="button"
            id="btn-countdown-start"
            className="btn btn-outline-dark"
            onClick={() => {
              setCountdown(5);
              setCountdownMsg("");
            }}
          >
            Start countdown
          </button>
          <button
            type="button"
            id="btn-wait"
            className="btn btn-dark"
            disabled={countdown !== 0}
            onClick={() => setCountdownMsg("Great! You waited for the button")}
          >
            {countdown === null ? "Disabled" : countdown > 0 ? `Wait ${countdown}s...` : "Click me now!"}
          </button>
        </div>
        <Result id="countdown-result">{countdownMsg}</Result>
      </Section>

      <Section
        id="status-section"
        title="5. Text That Changes"
        practice="Click Process order and wait until the status text is “Completed” (2–4s, random). Also try Wait For Element Attribute Value on data-status."
      >
        <p className="mb-2">
          Status:{" "}
          <span id="order-status" data-status={orderStatus.toLowerCase()} className={`badge ${statusClass[orderStatus]}`}>
            {orderStatus}
          </span>
        </p>
        <div className="d-flex gap-2">
          <button type="button" id="btn-process" className="btn btn-dark btn-sm" disabled={orderStatus === "Processing"} onClick={processOrder}>
            Process order
          </button>
          <button type="button" id="btn-status-reset" className="btn btn-link btn-sm" onClick={() => setOrderStatus("Pending")}>
            Reset
          </button>
        </div>
      </Section>

      <Section
        id="progress-section"
        title="6. Progress Bar"
        practice="Start the download and Wait For Element Attribute Value (aria-valuenow = 100). Challenge: stop the bar as close to 75% as you can."
      >
        <div className="progress mb-2" style={{ height: 24 }}>
          <div
            id="progress-bar"
            className={`progress-bar ${progress === 100 ? "bg-success" : "bg-dark"}`}
            role="progressbar"
            aria-label="Download progress"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{ width: `${progress}%` }}
          >
            {progress}%
          </div>
        </div>
        <div className="d-flex gap-2">
          <button type="button" id="btn-progress-start" className="btn btn-dark btn-sm" disabled={running || progress === 100} onClick={() => setRunning(true)}>
            {progress > 0 && progress < 100 ? "Resume" : "Start download"}
          </button>
          <button type="button" id="btn-progress-stop" className="btn btn-outline-dark btn-sm" disabled={!running} onClick={() => setRunning(false)}>
            Stop
          </button>
          <button
            type="button"
            id="btn-progress-reset"
            className="btn btn-link btn-sm"
            onClick={() => {
              setRunning(false);
              setProgress(0);
            }}
          >
            Reset
          </button>
        </div>
        {progress === 100 && <Result id="progress-message">Download complete!</Result>}
      </Section>

      <Section
        id="load-more-section"
        title="7. Load More"
        practice={`Click Load more until the button disappears. Count the items with Find Web Elements (expect ${MAX_ITEMS}) and verify the end message.`}
      >
        <ul id="item-list" className="list-group mb-2">
          {Array.from({ length: items }, (_, i) => (
            <li key={i} className="list-group-item" data-index={i + 1}>
              Item {i + 1}
            </li>
          ))}
        </ul>
        {loadingMore && <Spinner id="loading-more" />}
        {items < MAX_ITEMS ? (
          <button type="button" id="btn-load-more" className="btn btn-outline-dark btn-sm" disabled={loadingMore} onClick={loadMore}>
            Load more
          </button>
        ) : (
          <p id="no-more-items" className="text-muted mb-0">
            You have reached the end of the list
          </p>
        )}
      </Section>

      <Section
        id="flash-section"
        title="8. Messages That Disappear"
        practice="The message stays only 3 seconds: verify its text right away, then Wait For Element Not Present. Also verify the toast from the second button."
      >
        <div className="d-flex gap-2">
          <button type="button" id="btn-show-flash" className="btn btn-dark btn-sm" onClick={showFlash}>
            Save changes
          </button>
          <button type="button" id="btn-show-toast" className="btn btn-outline-dark btn-sm" onClick={() => toast.success("Toast: item added to wishlist")}>
            Show toast
          </button>
        </div>
        {flash && (
          <div id="flash-message" className="alert alert-success mt-3 mb-0" role="alert">
            Your changes have been saved
          </div>
        )}
      </Section>

      <Section
        id="api-section"
        title="9. Simulated API Request"
        practice="Set mode to “Always succeed” for a stable test, “Always fail” to test the error path. In Random mode, write a test that handles both outcomes."
      >
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <label htmlFor="api-mode" className="form-label mb-0">
            Mode
          </label>
          <select id="api-mode" className="form-select form-select-sm w-auto" value={apiMode} onChange={(e) => setApiMode(e.target.value)}>
            <option value="random">Random (30% fail)</option>
            <option value="success">Always succeed</option>
            <option value="fail">Always fail</option>
          </select>
          <button type="button" id="btn-fetch-user" className="btn btn-dark btn-sm" disabled={api.state === "loading"} onClick={fetchUser}>
            Fetch user
          </button>
        </div>
        {api.state === "loading" && <Spinner id="api-loading" label="Loading user..." />}
        {api.state === "success" && (
          <div id="user-card" className="card mt-3" style={{ maxWidth: 360 }}>
            <div className="card-body">
              <h4 className="h6 mb-1" id="user-name">
                {api.user.name}
              </h4>
              <p className="mb-0 small" id="user-email">
                {api.user.email}
              </p>
              <p className="mb-0 small text-muted" id="user-city">
                {api.user.city}
              </p>
            </div>
          </div>
        )}
        {api.state === "error" && (
          <div id="api-error" className="alert alert-danger mt-3 mb-0 d-flex justify-content-between align-items-center" role="alert">
            Request failed (500). Please retry.
            <button type="button" id="btn-retry" className="btn btn-sm btn-outline-danger" onClick={fetchUser}>
              Retry
            </button>
          </div>
        )}
      </Section>
    </PlaygroundLayout>
  );
};

export default DynamicWaits;
