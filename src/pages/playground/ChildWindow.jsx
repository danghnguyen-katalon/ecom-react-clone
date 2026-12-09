import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePageTitle } from "./PlaygroundLayout";

// Opened from the "Alerts, Frames & Windows" page in a new tab or popup window.
const ChildWindow = () => {
  usePageTitle("Child Window | Test Playground");
  const [params] = useSearchParams();
  const [text, setText] = useState("");
  const [echo, setEcho] = useState("");
  const from = params.get("from") || "direct";

  return (
    <div className="container py-5" style={{ maxWidth: 640 }}>
      <h1 id="child-heading" className="h3">
        This is a new window
      </h1>
      <p id="child-source" className="text-muted">
        Opened from: <strong>{from}</strong>
      </p>
      <div className="input-group mb-2">
        <input
          id="child-input"
          className="form-control"
          placeholder="Type something in the child window"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="button" id="child-echo" className="btn btn-dark" onClick={() => setEcho(text)}>
          Echo
        </button>
      </div>
      <p id="child-echo-result" className="pg-result text-success">
        {echo && `Child window says: ${echo}`}
      </p>
      <div className="d-flex gap-2">
        <button type="button" id="btn-close-window" className="btn btn-outline-danger" onClick={() => window.close()}>
          Close this window
        </button>
        <Link to="/playground/alerts-frames-windows" className="btn btn-link">
          Back to the playground
        </Link>
      </div>
      <p className="small text-muted mt-3 mb-0">
        “Close this window” only works for windows opened by script. A tab opened by a link may ignore it — use Close Window Index in
        Katalon instead.
      </p>
    </div>
  );
};

export default ChildWindow;
