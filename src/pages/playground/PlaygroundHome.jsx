import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar, Footer } from "../../components";
import { MODULES, LEVEL_CLASS } from "./modules";
import { usePageTitle } from "./PlaygroundLayout";
import "./playground.css";

const STEPS = [
  { icon: "fa-list-check", title: "1. Write test cases", text: "Pick a module and write manual test cases: steps, test data and expected results." },
  { icon: "fa-code", title: "2. Automate in Katalon Studio", text: "Record or script the cases. Practice the keywords and locators listed on each page." },
  { icon: "fa-route", title: "3. Generate traffic for TrueTest", text: "Use the deployed site like a real user. TrueTest turns recorded journeys into test cases." },
  { icon: "fa-scale-balanced", title: "4. Compare & improve", text: "Compare TrueTest's generated cases with yours. Fix weak locators and missing assertions." },
];

const PlaygroundHome = () => {
  usePageTitle("Test Playground | React Ecommerce");
  const [resetMsg, setResetMsg] = useState("");

  const resetPlayground = () => {
    document.cookie = "pg_session=; path=/; max-age=0";
    window.localStorage.removeItem("pg_theme");
    window.sessionStorage.removeItem("pg_visit");
    setResetMsg("Playground cookies and storage were cleared");
  };

  return (
    <>
      <Navbar />
      <div className="container my-4">
        <div className="p-4 p-md-5 mb-4 bg-dark text-white rounded-3" id="playground-hero">
          <h1 className="display-6 fw-bold">Test Automation Playground</h1>
          <p className="lead mb-0" style={{ maxWidth: 760 }}>
            Practice pages with the web elements you meet in real projects. Each module lists the Katalon Studio keywords it trains and
            ends every block with a small exercise.
          </p>
        </div>

        <div className="row g-3 mb-5" id="how-to-use">
          {STEPS.map((s) => (
            <div className="col-md-6 col-lg-3" key={s.title}>
              <div className="h-100 border rounded p-3">
                <i className={`fa ${s.icon} fs-4 mb-2 d-block`} aria-hidden="true"></i>
                <h2 className="h6 fw-bold">{s.title}</h2>
                <p className="small text-muted mb-0">{s.text}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="h4 mb-3">Modules</h2>
        <div className="row g-4" id="module-list">
          {MODULES.map((m, i) => (
            <div className="col-md-6 col-lg-4" key={m.slug}>
              <div className="card h-100 pg-module-card" data-module={m.slug}>
                <div className="card-body d-flex flex-column">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="pg-module-icon">
                      <i className={`fa ${m.icon}`} aria-hidden="true"></i>
                    </span>
                    <div>
                      <small className="text-muted">Module {i + 1}</small>
                      <h3 className="h5 mb-0">{m.title}</h3>
                    </div>
                  </div>
                  <p className="small text-muted flex-grow-1">{m.summary}</p>
                  <div className="d-flex flex-wrap gap-1 mb-3">
                    <span className={`badge ${LEVEL_CLASS[m.level]}`}>{m.level}</span>
                    {m.keywords.slice(0, 3).map((k) => (
                      <span key={k} className="badge bg-light text-dark border">
                        {k}
                      </span>
                    ))}
                  </div>
                  <Link to={`/playground/${m.slug}`} className="btn btn-dark" id={`open-${m.slug}`}>
                    Start practicing
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border rounded p-3 mt-5 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="small text-muted">
            The practice guide with test cases and Katalon scripts is in <span className="pg-code">docs/TEST-PLAYGROUND-GUIDE.md</span>.
          </span>
          <div className="d-flex align-items-center gap-2">
            {resetMsg && (
              <span id="reset-result" className="small text-success">
                {resetMsg}
              </span>
            )}
            <button type="button" id="btn-reset-playground" className="btn btn-sm btn-outline-danger" onClick={resetPlayground}>
              Reset playground data
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PlaygroundHome;
