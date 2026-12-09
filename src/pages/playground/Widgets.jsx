import React, { useEffect, useRef, useState } from "react";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                       */
/* ------------------------------------------------------------------ */
const useOutsideClick = (ref, onOutside, active) => {
  useEffect(() => {
    if (!active) return undefined;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOutside();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, onOutside, active]);
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n) => String(n).padStart(2, "0");
const isoDate = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

/* ------------------------------------------------------------------ */
/* Tabs                                                                 */
/* ------------------------------------------------------------------ */
const TABS = [
  { id: "description", label: "Description", body: "A lightweight backpack made for daily commutes. Water resistant, 20L capacity." },
  { id: "reviews", label: "Reviews (3)", body: "★★★★★ Great quality! — ★★★★☆ Good value — ★★★☆☆ Zipper could be better" },
  { id: "shipping", label: "Shipping", body: "Free shipping for orders over $50. Delivery in 3–5 business days." },
];

const Tabs = () => {
  const [active, setActive] = useState("description");
  return (
    <>
      <div className="nav nav-tabs" role="tablist" aria-label="Product information" id="product-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`panel-${t.id}`}
            className={`nav-link${active === t.id ? " active" : ""}`}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
        <button type="button" role="tab" id="tab-qa" className="nav-link" aria-selected="false" disabled>
          Q&amp;A (coming soon)
        </button>
      </div>
      {TABS.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={active !== t.id}
          className="border border-top-0 rounded-bottom p-3"
        >
          {t.body}
        </div>
      ))}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Accordion                                                            */
/* ------------------------------------------------------------------ */
const FAQ = [
  { q: "How long does shipping take?", a: "Orders ship within 24 hours and arrive in 3–5 business days." },
  { q: "What is your return policy?", a: "You can return any item within 30 days for a full refund." },
  { q: "Do you ship internationally?", a: "Yes, we ship to more than 50 countries. Fees are shown at checkout." },
];

const Accordion = () => {
  const [open, setOpen] = useState(1);
  return (
    <div id="faq-accordion" className="border rounded">
      {FAQ.map((item, i) => {
        const n = i + 1;
        const expanded = open === n;
        return (
          <div key={item.q} className={i > 0 ? "border-top" : undefined}>
            <h3 className="h6 mb-0">
              <button
                type="button"
                id={`faq-btn-${n}`}
                className="btn w-100 text-start d-flex justify-content-between align-items-center py-3 px-3"
                aria-expanded={expanded}
                aria-controls={`faq-panel-${n}`}
                onClick={() => setOpen(expanded ? 0 : n)}
              >
                {item.q}
                <i className={`fa ${expanded ? "fa-chevron-up" : "fa-chevron-down"}`} aria-hidden="true"></i>
              </button>
            </h3>
            <div id={`faq-panel-${n}`} role="region" aria-labelledby={`faq-btn-${n}`} hidden={!expanded} className="px-3 pb-3">
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Custom dropdown (not a <select>)                                     */
/* ------------------------------------------------------------------ */
const SIZES = [
  { value: "XS" },
  { value: "S" },
  { value: "M" },
  { value: "L" },
  { value: "XL" },
  { value: "XXL", disabled: true, note: "out of stock" },
];

const CustomDropdown = () => {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState("");
  const ref = useRef(null);
  useOutsideClick(ref, () => setOpen(false), open);

  return (
    <>
      <div className="pg-dropdown" ref={ref} id="size-dropdown">
        <button
          type="button"
          id="size-dropdown-toggle"
          className="btn btn-outline-dark"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {size ? `Size: ${size}` : "Choose a size"} <i className="fa fa-caret-down ms-1" aria-hidden="true"></i>
        </button>
        {open && (
          <ul role="listbox" id="size-listbox" className="pg-listbox" aria-label="Sizes">
            {SIZES.map((s) => (
              <li
                key={s.value}
                role="option"
                data-value={s.value}
                aria-selected={size === s.value}
                aria-disabled={s.disabled || undefined}
                onClick={() => {
                  if (s.disabled) return;
                  setSize(s.value);
                  setOpen(false);
                }}
              >
                {s.value}
                {s.note && <small className="ms-2">({s.note})</small>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Result id="size-result">{size && `Selected size: ${size}`}</Result>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Autocomplete                                                         */
/* ------------------------------------------------------------------ */
const COUNTRY_NAMES = [
  "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Cambodia", "Canada", "Chile", "China", "Denmark",
  "Egypt", "Finland", "France", "Germany", "India", "Indonesia", "Italy", "Japan", "Laos", "Malaysia",
  "Mexico", "Netherlands", "New Zealand", "Norway", "Philippines", "Singapore", "South Korea", "Spain",
  "Sweden", "Thailand", "United Kingdom", "United States", "Vietnam",
];

const Highlight = ({ text, query }) => {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0 || !query) return text;
  return (
    <>
      {text.slice(0, i)}
      <strong>{text.slice(i, i + query.length)}</strong>
      {text.slice(i + query.length)}
    </>
  );
};

const Autocomplete = () => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [chosen, setChosen] = useState("");

  // Suggestions arrive after a 300ms debounce, like a real search API.
  useEffect(() => {
    if (!query.trim() || query === chosen) {
      setSuggestions([]);
      return undefined;
    }
    const t = setTimeout(() => {
      const q = query.trim().toLowerCase();
      setSuggestions(COUNTRY_NAMES.filter((c) => c.toLowerCase().includes(q)).slice(0, 8));
      setActiveIndex(-1);
    }, 300);
    return () => clearTimeout(t);
  }, [query, chosen]);

  const choose = (value) => {
    setChosen(value);
    setQuery(value);
    setSuggestions([]);
  };

  const onKeyDown = (e) => {
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      choose(suggestions[activeIndex]);
    } else if (e.key === "Escape") {
      setSuggestions([]);
    }
  };

  return (
    <>
      <div className="position-relative" style={{ maxWidth: 360 }}>
        <label htmlFor="autocomplete-input" className="form-label">
          Country
        </label>
        <input
          id="autocomplete-input"
          className="form-control"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={suggestions.length > 0}
          aria-controls="autocomplete-list"
          aria-activedescendant={activeIndex >= 0 ? `autocomplete-option-${activeIndex}` : undefined}
          placeholder="Start typing, e.g. “viet”"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setChosen("");
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setTimeout(() => setSuggestions([]), 150)}
        />
        {suggestions.length > 0 && (
          <ul id="autocomplete-list" role="listbox" className="pg-listbox">
            {suggestions.map((s, i) => (
              <li
                key={s}
                id={`autocomplete-option-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                className={i === activeIndex ? "active" : undefined}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(s);
                }}
              >
                <Highlight text={s} query={query.trim()} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <Result id="autocomplete-result">{chosen && `You selected: ${chosen}`}</Result>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Date picker                                                          */
/* ------------------------------------------------------------------ */
const DatePicker = () => {
  const today = new Date();
  const todayIso = isoDate(today.getFullYear(), today.getMonth(), today.getDate());
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [value, setValue] = useState("");
  const ref = useRef(null);
  useOutsideClick(ref, () => setOpen(false), open);

  const firstWeekday = new Date(view.y, view.m, 1).getDay();
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const shift = (delta) =>
    setView(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const pick = (iso) => {
    setValue(iso);
    setOpen(false);
  };

  return (
    <div className="position-relative" ref={ref} style={{ maxWidth: 300 }}>
      <label htmlFor="datepicker-input" className="form-label">
        Delivery date
      </label>
      <div className="input-group">
        <input
          id="datepicker-input"
          className="form-control"
          placeholder="YYYY-MM-DD"
          readOnly
          value={value}
          onClick={() => setOpen(true)}
        />
        <button type="button" id="datepicker-toggle" className="btn btn-outline-dark" aria-label="Open calendar" onClick={() => setOpen((o) => !o)}>
          <i className="fa fa-calendar" aria-hidden="true"></i>
        </button>
      </div>
      {open && (
        <div id="datepicker-calendar" className="pg-calendar" role="dialog" aria-label="Choose a date">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <button type="button" id="dp-prev" className="btn btn-sm btn-light" aria-label="Previous month" onClick={() => shift(-1)}>
              <i className="fa fa-chevron-left" aria-hidden="true"></i>
            </button>
            <strong id="dp-title">
              {MONTHS[view.m]} {view.y}
            </strong>
            <button type="button" id="dp-next" className="btn btn-sm btn-light" aria-label="Next month" onClick={() => shift(1)}>
              <i className="fa fa-chevron-right" aria-hidden="true"></i>
            </button>
          </div>
          <div className="pg-calendar-grid small text-muted mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="pg-calendar-grid">
            {Array.from({ length: firstWeekday }, (_, i) => (
              <span key={`blank-${i}`}></span>
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const iso = isoDate(view.y, view.m, day);
              return (
                <button
                  type="button"
                  key={iso}
                  data-date={iso}
                  aria-label={`${MONTHS[view.m]} ${day}, ${view.y}`}
                  className={`${iso === todayIso ? "today" : ""}${iso === value ? " selected" : ""}`}
                  onClick={() => pick(iso)}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <div className="d-flex justify-content-between mt-2">
            <button type="button" id="dp-today" className="btn btn-sm btn-link px-0" onClick={() => pick(todayIso)}>
              Today
            </button>
            <button type="button" id="dp-clear" className="btn btn-sm btn-link px-0 text-danger" onClick={() => pick("")}>
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Star rating + quantity stepper                                       */
/* ------------------------------------------------------------------ */
const StarRating = () => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  return (
    <>
      <div role="radiogroup" aria-label="Rate this product" id="star-rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            data-value={n}
            className={`pg-star${n <= (hover || rating) ? " filled" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => setRating(n)}
          >
            ★
          </button>
        ))}
      </div>
      <Result id="rating-result">{rating ? `You rated this product ${rating} out of 5` : ""}</Result>
    </>
  );
};

const UNIT_PRICE = 19.99;
const QuantityStepper = () => {
  const [qty, setQty] = useState(1);
  const clamp = (n) => Math.min(Math.max(n, 1), 10);
  return (
    <div className="d-flex align-items-center gap-3 flex-wrap">
      <div className="input-group" style={{ width: 150 }}>
        <button type="button" id="qty-decrease" className="btn btn-outline-dark" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty((q) => clamp(q - 1))}>
          −
        </button>
        <input
          id="qty-input"
          type="number"
          min={1}
          max={10}
          className="form-control text-center"
          aria-label="Quantity"
          value={qty}
          onChange={(e) => setQty(clamp(Number(e.target.value) || 1))}
        />
        <button type="button" id="qty-increase" className="btn btn-outline-dark" aria-label="Increase quantity" disabled={qty >= 10} onClick={() => setQty((q) => clamp(q + 1))}>
          +
        </button>
      </div>
      <span>
        × ${UNIT_PRICE} = <strong id="qty-total">${(qty * UNIT_PRICE).toFixed(2)}</strong>
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Carousel                                                             */
/* ------------------------------------------------------------------ */
const SLIDES = [
  { title: "Summer Sale", text: "Up to 50% off", color: "#0d6efd" },
  { title: "New Arrivals", text: "Fresh styles every week", color: "#6f42c1" },
  { title: "Free Shipping", text: "On orders over $50", color: "#198754" },
  { title: "Gift Cards", text: "The perfect present", color: "#d63384" },
];

const Carousel = () => {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const go = (i) => setIndex((i + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (!autoplay) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 3000);
    return () => clearInterval(id);
  }, [autoplay]);

  const slide = SLIDES[index];
  return (
    <div id="promo-carousel" data-active-index={index} aria-roledescription="carousel" aria-label="Promotions">
      <div className="pg-carousel-slide" style={{ background: slide.color }} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${SLIDES.length}`}>
        <h3 className="h4 mb-1" id="carousel-title">
          {slide.title}
        </h3>
        <p className="mb-0">{slide.text}</p>
      </div>
      <div className="d-flex justify-content-between align-items-center mt-2">
        <button type="button" id="carousel-prev" className="btn btn-sm btn-outline-dark" aria-label="Previous slide" onClick={() => go(index - 1)}>
          <i className="fa fa-chevron-left" aria-hidden="true"></i>
        </button>
        <div className="pg-carousel-dots">
          {SLIDES.map((s, i) => (
            <button key={s.title} type="button" aria-label={`Go to slide ${i + 1}`} aria-current={i === index} onClick={() => go(i)}></button>
          ))}
        </div>
        <button type="button" id="carousel-next" className="btn btn-sm btn-outline-dark" aria-label="Next slide" onClick={() => go(index + 1)}>
          <i className="fa fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
      <div className="d-flex justify-content-between align-items-center mt-2 small">
        <span id="carousel-status">
          Slide {index + 1} of {SLIDES.length}
        </span>
        <div className="form-check form-switch mb-0">
          <input className="form-check-input" type="checkbox" role="switch" id="carousel-autoplay" checked={autoplay} onChange={(e) => setAutoplay(e.target.checked)} />
          <label className="form-check-label" htmlFor="carousel-autoplay">
            Auto play (every 3s)
          </label>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Multi-step wizard                                                    */
/* ------------------------------------------------------------------ */
const STEPS = ["Account", "Shipping", "Review"];
const EMPTY_WIZARD = { username: "", email: "", address: "", method: "standard" };

const Wizard = () => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(EMPTY_WIZARD);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const set = (k) => (e) => setData({ ...data, [k]: e.target.value });

  const next = () => {
    if (step === 0) {
      if (data.username.trim().length < 3) return setError("Username must be at least 3 characters.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return setError("Please enter a valid email.");
    }
    if (step === 1 && data.address.trim().length < 5) return setError("Please enter a full address (5+ characters).");
    setError("");
    setStep((s) => s + 1);
    return undefined;
  };

  const finish = () => setOrderId(`WZ-${Date.now().toString().slice(-6)}`);
  const restart = () => {
    setStep(0);
    setData(EMPTY_WIZARD);
    setError("");
    setOrderId("");
  };

  if (orderId) {
    return (
      <div id="wizard-success" className="alert alert-success mb-0">
        <h3 className="h5">Order confirmed!</h3>
        <p className="mb-2">
          Thank you, <strong id="wizard-success-user">{data.username}</strong>. Your order number is{" "}
          <strong id="wizard-order-id">{orderId}</strong>.
        </p>
        <button type="button" id="wizard-restart" className="btn btn-sm btn-outline-success" onClick={restart}>
          Start over
        </button>
      </div>
    );
  }

  return (
    <div id="checkout-wizard">
      <ol className="pg-wizard-steps" id="wizard-steps">
        {STEPS.map((label, i) => (
          <li key={label} className={i === step ? "active" : i < step ? "complete" : undefined} aria-current={i === step ? "step" : undefined}>
            {i < step && <i className="fa fa-check me-1" aria-hidden="true"></i>}
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="row g-2">
          <div className="col-md-6">
            <label htmlFor="wizard-username" className="form-label">
              Username
            </label>
            <input id="wizard-username" className="form-control" value={data.username} onChange={set("username")} />
          </div>
          <div className="col-md-6">
            <label htmlFor="wizard-email" className="form-label">
              Email
            </label>
            <input id="wizard-email" type="email" className="form-control" value={data.email} onChange={set("email")} />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="row g-2">
          <div className="col-12">
            <label htmlFor="wizard-address" className="form-label">
              Address
            </label>
            <input id="wizard-address" className="form-control" value={data.address} onChange={set("address")} />
          </div>
          <div className="col-12">
            <span className="form-label d-block">Shipping method</span>
            {[
              ["standard", "Standard (free, 5 days)"],
              ["express", "Express ($9.99, 1 day)"],
            ].map(([value, label]) => (
              <div className="form-check form-check-inline" key={value}>
                <input
                  className="form-check-input"
                  type="radio"
                  name="wizard-method"
                  id={`wizard-method-${value}`}
                  value={value}
                  checked={data.method === value}
                  onChange={set("method")}
                />
                <label className="form-check-label" htmlFor={`wizard-method-${value}`}>
                  {label}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <dl className="row mb-0" id="wizard-review">
          <dt className="col-sm-3">Username</dt>
          <dd className="col-sm-9" id="review-username">
            {data.username}
          </dd>
          <dt className="col-sm-3">Email</dt>
          <dd className="col-sm-9" id="review-email">
            {data.email}
          </dd>
          <dt className="col-sm-3">Address</dt>
          <dd className="col-sm-9" id="review-address">
            {data.address}
          </dd>
          <dt className="col-sm-3">Shipping</dt>
          <dd className="col-sm-9" id="review-method">
            {data.method === "express" ? "Express" : "Standard"}
          </dd>
        </dl>
      )}

      {error && (
        <div id="wizard-error" className="alert alert-danger py-2 mt-3 mb-0" role="alert">
          {error}
        </div>
      )}

      <div className="d-flex justify-content-between mt-3">
        <button type="button" id="wizard-back" className="btn btn-outline-secondary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Back
        </button>
        {step < STEPS.length - 1 ? (
          <button type="button" id="wizard-next" className="btn btn-dark" onClick={next}>
            Next
          </button>
        ) : (
          <button type="button" id="wizard-submit" className="btn btn-success" onClick={finish}>
            Place order
          </button>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */
const Widgets = () => (
  <PlaygroundLayout slug="widgets">
    <Section id="tabs-section" title="1. Tabs" practice="Click each tab and verify aria-selected=true and that only its panel is visible. Verify the Q&A tab is disabled.">
      <Tabs />
    </Section>

    <Section id="accordion-section" title="2. Accordion" practice="Open the second question and verify aria-expanded. Opening one item closes the others — verify that the first panel is hidden.">
      <Accordion />
    </Section>

    <Section
      id="dropdown-section"
      title="3. Custom Dropdown (not a <select>)"
      practice="Select Option By Label does NOT work here. Click the toggle, then click the option “L” (e.g. //li[@role='option' and @data-value='L']). Try to pick the disabled XXL."
    >
      <CustomDropdown />
    </Section>

    <Section
      id="autocomplete-section"
      title="4. Autocomplete"
      practice="Type “an”, wait for the list, then choose “Japan” by click. Repeat with Arrow Down + Enter. Watch out: the matched letters are wrapped in <strong>, so text() based XPath may fail — use normalize-space(.) or contains(., '…')."
    >
      <Autocomplete />
    </Section>

    <Section
      id="datepicker-section"
      title="5. Date Picker"
      practice="Open the calendar, move 2 months forward and pick the 15th. Verify the input value (YYYY-MM-DD). The input is read-only, so Set Text will not work."
    >
      <DatePicker />
    </Section>

    <Section id="rating-section" title="6. Star Rating & Quantity" practice="Click the 4th star and verify the message. Increase quantity to 3 and verify the total is $59.97; type 15 directly and see it clamp to 10.">
      <StarRating />
      <hr />
      <QuantityStepper />
    </Section>

    <Section
      id="carousel-section"
      title="7. Carousel"
      practice="Navigate to slide 3 using Next and using the dots. Turn on Auto play and see why tests on moving content become flaky."
    >
      <Carousel />
    </Section>

    <Section
      id="wizard-section"
      title="8. Multi-step Wizard"
      practice="Complete all 3 steps with Express shipping and verify the review values. Test the validation on each step and that Back keeps the entered data. The order number is random — verify it with a regex (WZ-\d{6})."
    >
      <Wizard />
    </Section>
  </PlaygroundLayout>
);

export default Widgets;
