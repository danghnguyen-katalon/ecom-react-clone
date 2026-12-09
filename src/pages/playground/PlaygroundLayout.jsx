import React, { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { Navbar, Footer } from "../../components";
import { MODULES, LEVEL_CLASS } from "./modules";
import "./playground.css";

// One practice block on a page. `practice` is a short exercise shown under the content.
export const Section = ({ id, title, practice, children }) => (
  <section id={id} className="card pg-section mb-4">
    <div className="card-header bg-white">
      <h2 className="h5 mb-0">{title}</h2>
    </div>
    <div className="card-body">
      {children}
      {practice && (
        <div className="pg-practice mt-3">
          <i className="fa fa-bullseye me-2 mt-1" aria-hidden="true"></i>
          <span>
            <strong>Practice:</strong> {practice}
          </span>
        </div>
      )}
    </div>
  </section>
);

// A line that shows the outcome of an action, so tests have something to verify.
export const Result = ({ id, children, tone = "success" }) => (
  <p id={id} className={`pg-result text-${tone}`} role="status" aria-live="polite">
    {children}
  </p>
);

export const usePageTitle = (title) => {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
};

const PlaygroundLayout = ({ slug, children }) => {
  const current = MODULES.find((m) => m.slug === slug);
  usePageTitle(`${current.title} | Test Playground`);

  return (
    <>
      <Navbar />
      <div className="container my-4 pg-page" data-module={slug}>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb" id="pg-breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/playground">Test Playground</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {current.title}
            </li>
          </ol>
        </nav>
        <div className="row">
          <aside className="col-lg-3 mb-4">
            <div className="list-group pg-sidebar" id="playground-menu">
              {MODULES.map((m) => (
                <NavLink
                  key={m.slug}
                  to={`/playground/${m.slug}`}
                  className="list-group-item list-group-item-action"
                >
                  <i className={`fa ${m.icon} me-2`} aria-hidden="true"></i>
                  {m.title}
                </NavLink>
              ))}
            </div>
          </aside>
          <main className="col-lg-9">
            <header className="mb-4">
              <h1 className="h2" id="page-title">
                {current.title}
              </h1>
              <p className="text-muted mb-2">{current.summary}</p>
              <div className="d-flex flex-wrap gap-1" aria-label="Katalon keywords to practice">
                <span className={`badge ${LEVEL_CLASS[current.level]}`}>{current.level}</span>
                {current.keywords.map((k) => (
                  <span key={k} className="badge bg-light text-dark border">
                    {k}
                  </span>
                ))}
              </div>
            </header>
            {children}
          </main>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PlaygroundLayout;
