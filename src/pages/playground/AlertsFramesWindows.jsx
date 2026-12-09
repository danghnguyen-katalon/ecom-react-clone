import React, { useEffect, useRef, useState } from "react";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

const Modal = ({ id, title, onClose, children, footer }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div className="pg-backdrop" data-testid="modal-backdrop" onClick={onClose}></div>
      <div className="pg-modal" id={id} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
        <div className="pg-modal-header">
          <h3 className="h5 mb-0" id={`${id}-title`}>
            {title}
          </h3>
          <button type="button" className="btn-close" aria-label="Close" id={`${id}-close`} onClick={onClose}></button>
        </div>
        <div className="pg-modal-body">{children}</div>
        <div className="pg-modal-footer">{footer}</div>
      </div>
    </>
  );
};

const AlertsFramesWindows = () => {
  const [alertResult, setAlertResult] = useState("");
  const delayedTimer = useRef(null);
  useEffect(() => () => clearTimeout(delayedTimer.current), []);

  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [modalEmail, setModalEmail] = useState("");
  const [modalError, setModalError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [modalResult, setModalResult] = useState("");

  const [windowMsg, setWindowMsg] = useState("");

  const jsAlert = () => {
    window.alert("I am a JS Alert");
    setAlertResult("You successfully clicked an alert");
  };
  const jsConfirm = () => {
    const ok = window.confirm("Do you want to delete this item?");
    setAlertResult(`You clicked: ${ok ? "Ok" : "Cancel"}`);
  };
  const jsPrompt = () => {
    const value = window.prompt("Please enter your name", "");
    setAlertResult(value === null ? "You cancelled the prompt" : `You entered: ${value}`);
  };
  const delayedAlert = () => {
    setAlertResult("Wait for it... the alert appears in 3 seconds");
    clearTimeout(delayedTimer.current);
    delayedTimer.current = setTimeout(() => {
      window.alert("This alert appeared after 3 seconds");
      setAlertResult("You closed the delayed alert");
    }, 3000);
  };

  const closeSubscribe = () => {
    setSubscribeOpen(false);
    setModalEmail("");
    setModalError("");
  };
  const subscribe = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(modalEmail)) {
      setModalError("Please enter a valid email.");
      return;
    }
    setModalResult(`Subscribed with: ${modalEmail}`);
    closeSubscribe();
  };

  const openPopup = () => {
    const win = window.open("/playground/child-window?from=window", "pgChildWindow", "width=720,height=520");
    setWindowMsg(win ? "A new window was opened" : "The popup was blocked by the browser");
  };

  return (
    <PlaygroundLayout slug="alerts-frames-windows">
      <Section
        id="js-alerts"
        title="1. JavaScript Alerts"
        practice="Accept the alert, accept and dismiss the confirm, type your name into the prompt with Set Alert Text. For the delayed alert use Wait For Alert before Accept Alert."
      >
        <div className="d-flex flex-wrap gap-2">
          <button type="button" id="btn-alert" className="btn btn-dark" onClick={jsAlert}>
            JS Alert
          </button>
          <button type="button" id="btn-confirm" className="btn btn-dark" onClick={jsConfirm}>
            JS Confirm
          </button>
          <button type="button" id="btn-prompt" className="btn btn-dark" onClick={jsPrompt}>
            JS Prompt
          </button>
          <button type="button" id="btn-delayed-alert" className="btn btn-outline-dark" onClick={delayedAlert}>
            Delayed Alert (3s)
          </button>
        </div>
        <Result id="alert-result">{alertResult}</Result>
      </Section>

      <Section
        id="modal-dialogs"
        title="2. HTML Modal Dialogs"
        practice="These are HTML elements, not browser alerts, so Accept Alert does not work here. Open the modal, submit an invalid email, read the error, then subscribe with a valid one. Close a modal with the X, the backdrop and the Escape key."
      >
        <div className="d-flex flex-wrap gap-2">
          <button type="button" id="btn-open-modal" className="btn btn-dark" onClick={() => setSubscribeOpen(true)}>
            Open Subscribe Modal
          </button>
          <button type="button" id="btn-open-delete" className="btn btn-outline-danger" onClick={() => setDeleteOpen(true)}>
            Delete Account
          </button>
        </div>
        <Result id="modal-result">{modalResult}</Result>

        {subscribeOpen && (
          <Modal
            id="subscribe-modal"
            title="Subscribe to our newsletter"
            onClose={closeSubscribe}
            footer={
              <>
                <button type="button" id="modal-cancel" className="btn btn-outline-secondary" onClick={closeSubscribe}>
                  Cancel
                </button>
                <button type="button" id="modal-subscribe" className="btn btn-dark" onClick={subscribe}>
                  Subscribe
                </button>
              </>
            }
          >
            <label htmlFor="modal-email" className="form-label">
              Email address
            </label>
            <input
              id="modal-email"
              type="email"
              className={`form-control${modalError ? " is-invalid" : ""}`}
              placeholder="you@example.com"
              value={modalEmail}
              onChange={(e) => setModalEmail(e.target.value)}
            />
            {modalError && (
              <div className="invalid-feedback d-block" id="modal-email-error">
                {modalError}
              </div>
            )}
          </Modal>
        )}

        {deleteOpen && (
          <Modal
            id="delete-modal"
            title="Are you sure?"
            onClose={() => setDeleteOpen(false)}
            footer={
              <>
                <button
                  type="button"
                  id="btn-keep-account"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setModalResult("Your account is safe");
                    setDeleteOpen(false);
                  }}
                >
                  No, keep it
                </button>
                <button
                  type="button"
                  id="btn-confirm-delete"
                  className="btn btn-danger"
                  onClick={() => {
                    setModalResult("Your account was deleted (not really)");
                    setDeleteOpen(false);
                  }}
                >
                  Yes, delete
                </button>
              </>
            }
          >
            <p className="mb-0">This action cannot be undone. Do you really want to delete your account?</p>
          </Modal>
        )}
      </Section>

      <Section
        id="windows-section"
        title="3. New Tabs & Windows"
        practice="Open the new tab, switch to it with Switch To Window Index (1) or Switch To Window Title (“Child Window | Test Playground”), verify the heading, close it and switch back to index 0."
      >
        <div className="d-flex flex-wrap gap-2">
          <a
            href="/playground/child-window?from=tab"
            target="_blank"
            rel="noopener noreferrer"
            id="link-new-tab"
            className="btn btn-dark"
          >
            Open New Tab
          </a>
          <button type="button" id="btn-new-window" className="btn btn-dark" onClick={openPopup}>
            Open New Window (popup)
          </button>
        </div>
        <Result id="window-result">{windowMsg}</Result>
      </Section>

      <Section
        id="frames-section"
        title="4. iFrames"
        practice="Switch To Frame before touching anything inside. For the nested frame switch to the outer frame, then to the inner one. Always Switch To Default Content before using elements on the main page again."
      >
        <h3 className="h6">4.1 Simple frame with a form</h3>
        <iframe id="frame-simple" title="Simple form frame" src="/practice-frames/form.html" className="pg-frame mb-4" height="190"></iframe>

        <h3 className="h6">4.2 Nested frames (a frame inside a frame)</h3>
        <iframe id="frame-outer" name="outerFrame" title="Outer frame" src="/practice-frames/outer.html" className="pg-frame mb-4" height="270"></iframe>

        <h3 className="h6">4.3 Rich text editor inside a frame (no id on the iframe)</h3>
        <iframe title="Rich text editor" src="/practice-frames/editor.html" className="pg-frame" height="180"></iframe>
      </Section>
    </PlaygroundLayout>
  );
};

export default AlertsFramesWindows;
