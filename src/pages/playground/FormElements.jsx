import React, { useEffect, useState } from "react";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

const COUNTRIES = {
  Asia: [
    { value: "vn", label: "Vietnam", cities: ["Hanoi", "Ho Chi Minh City", "Da Nang"] },
    { value: "jp", label: "Japan", cities: ["Tokyo", "Osaka", "Kyoto"] },
    { value: "sg", label: "Singapore", cities: ["Singapore"] },
  ],
  Europe: [
    { value: "fr", label: "France", cities: ["Paris", "Lyon", "Nice"] },
    { value: "de", label: "Germany", cities: ["Berlin", "Munich", "Hamburg"] },
  ],
  Americas: [
    { value: "us", label: "United States", cities: ["New York", "San Francisco", "Chicago"] },
    { value: "br", label: "Brazil", cities: ["Sao Paulo", "Rio de Janeiro"] },
  ],
};
const ALL_COUNTRIES = Object.values(COUNTRIES).flat();
const GENDERS = ["Male", "Female", "Other"];
const HOBBIES = ["Reading", "Sports", "Music", "Travel"];
const SKILLS = ["Manual Testing", "Katalon Studio", "TrueTest", "Selenium", "API Testing", "SQL", "Groovy"];
const BIO_MAX = 200;

const INITIAL = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  age: "",
  bio: "",
  gender: "",
  hobbies: [],
  country: "",
  city: "",
  skills: [],
  dob: "",
  meetingTime: "",
  favColor: "#0d6efd",
  experience: 3,
  avatar: "",
  documents: [],
  newsletter: false,
  terms: false,
};

const RESULT_FIELDS = [
  ["fullName", "Full name"],
  ["email", "Email"],
  ["password", "Password"],
  ["phone", "Phone"],
  ["age", "Age"],
  ["bio", "Bio"],
  ["gender", "Gender"],
  ["hobbies", "Hobbies"],
  ["country", "Country"],
  ["city", "City"],
  ["skills", "Skills"],
  ["dob", "Date of birth"],
  ["meetingTime", "Meeting time"],
  ["favColor", "Favorite color"],
  ["experience", "Experience"],
  ["avatar", "Avatar"],
  ["documents", "Documents"],
  ["newsletter", "Newsletter"],
];

const validate = (f) => {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Full name must be at least 2 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Please enter a valid email address.";
  if (f.password.length < 8 || !/\d/.test(f.password))
    e.password = "Password must be at least 8 characters and contain a number.";
  if (f.phone && f.phone.length !== 10) e.phone = "Phone number must have exactly 10 digits.";
  const age = Number(f.age);
  if (!f.age || age < 18 || age > 99) e.age = "Age must be between 18 and 99.";
  if (!f.gender) e.gender = "Please select a gender.";
  if (!f.country) e.country = "Please select a country.";
  if (!f.city) e.city = "Please select a city.";
  if (!f.terms) e.terms = "You must accept the terms and conditions.";
  return e;
};

const displayValue = (key, value) => {
  if (key === "password") return "*".repeat(value.length);
  if (key === "country") return ALL_COUNTRIES.find((c) => c.value === value)?.label || "-";
  if (key === "experience") return `${value} years`;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "-";
  return value === "" ? "-" : String(value);
};

const FormElements = () => {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [promo, setPromo] = useState("");
  const [promoResult, setPromoResult] = useState(null);

  // The city list depends on the country and arrives after a short "network" delay.
  useEffect(() => {
    if (!form.country) {
      setCities([]);
      return undefined;
    }
    setCitiesLoading(true);
    const timer = setTimeout(() => {
      setCities(ALL_COUNTRIES.find((c) => c.value === form.country)?.cities || []);
      setCitiesLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [form.country]);

  const update = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const { [name]: removed, ...rest } = prev;
      return rest;
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    update(name, type === "checkbox" ? checked : value);
  };

  const toggleHobby = (hobby) =>
    update(
      "hobbies",
      form.hobbies.includes(hobby) ? form.hobbies.filter((h) => h !== hobby) : [...form.hobbies, hobby]
    );

  const handleCountry = (e) => {
    update("country", e.target.value);
    update("city", "");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setSubmitted(Object.keys(found).length ? null : { ...form });
  };

  const handleReset = () => {
    setForm(INITIAL);
    setErrors({});
    setSubmitted(null);
    setShowPassword(false);
    setFormKey((k) => k + 1); // remount so file inputs are cleared too
  };

  const inputClass = (name, base = "form-control") => base + (errors[name] ? " is-invalid" : "");
  const renderError = (name) =>
    errors[name] ? (
      <div className="invalid-feedback d-block" id={`${name}-error`}>
        {errors[name]}
      </div>
    ) : null;

  const errorCount = Object.keys(errors).length;

  return (
    <PlaygroundLayout slug="forms">
      <Section
        id="registration-section"
        title="1. Practice Registration Form"
        practice="Submit the empty form and verify every error message. Then fill all fields, submit, and verify each value in the result table. Try boundary values: age 17, 18, 99, 100 and a 9-digit phone."
      >
        <form id="practice-form" key={formKey} noValidate onSubmit={handleSubmit}>
          <fieldset className="mb-4">
            <legend className="h6 text-uppercase text-muted">Personal information</legend>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="fullName" className="form-label">
                  Full name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  className={inputClass("fullName")}
                  placeholder="e.g. Nguyen Van A"
                  value={form.fullName}
                  onChange={handleChange}
                />
                {renderError("fullName")}
              </div>
              <div className="col-md-6">
                <label htmlFor="email" className="form-label">
                  Email <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className={inputClass("email")}
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {renderError("email")}
              </div>
              <div className="col-md-6">
                <label htmlFor="password" className="form-label">
                  Password <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    autoComplete="new-password"
                    className={inputClass("password")}
                    value={form.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    id="toggle-password"
                    className="btn btn-outline-secondary"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    <i className={`fa ${showPassword ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true"></i>
                  </button>
                </div>
                {renderError("password")}
                <div className="form-text">At least 8 characters, including a number.</div>
              </div>
              <div className="col-md-3">
                <label htmlFor="phone" className="form-label">
                  Phone
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  inputMode="numeric"
                  placeholder="0912345678"
                  className={inputClass("phone")}
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                />
                {renderError("phone")}
                <div className="form-text">Digits only. Letters are ignored.</div>
              </div>
              <div className="col-md-3">
                <label htmlFor="age" className="form-label">
                  Age <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  min={18}
                  max={99}
                  className={inputClass("age")}
                  value={form.age}
                  onChange={handleChange}
                />
                {renderError("age")}
              </div>
              <div className="col-12">
                <label htmlFor="bio" className="form-label">
                  Short bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  maxLength={BIO_MAX}
                  className="form-control"
                  placeholder="Tell us about yourself"
                  value={form.bio}
                  onChange={handleChange}
                ></textarea>
                <small id="bio-counter" className="text-muted">
                  {form.bio.length}/{BIO_MAX}
                </small>
              </div>
            </div>
          </fieldset>

          <fieldset className="mb-4">
            <legend className="h6 text-uppercase text-muted">Preferences</legend>
            <div className="row g-3">
              <div className="col-md-6">
                <span className="form-label d-block" id="gender-label">
                  Gender <span className="text-danger">*</span>
                </span>
                <div role="radiogroup" aria-labelledby="gender-label">
                  {GENDERS.map((g) => (
                    <div className="form-check form-check-inline" key={g}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="gender"
                        id={`gender-${g.toLowerCase()}`}
                        value={g}
                        checked={form.gender === g}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor={`gender-${g.toLowerCase()}`}>
                        {g}
                      </label>
                    </div>
                  ))}
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="gender"
                      id="gender-unknown"
                      value="Prefer not to say"
                      disabled
                    />
                    <label className="form-check-label text-muted" htmlFor="gender-unknown">
                      Prefer not to say (disabled)
                    </label>
                  </div>
                </div>
                {renderError("gender")}
              </div>
              <div className="col-md-6">
                <span className="form-label d-block" id="hobbies-label">
                  Hobbies
                </span>
                <div role="group" aria-labelledby="hobbies-label">
                  {HOBBIES.map((h) => (
                    <div className="form-check form-check-inline" key={h}>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="hobbies"
                        id={`hobby-${h.toLowerCase()}`}
                        value={h}
                        checked={form.hobbies.includes(h)}
                        onChange={() => toggleHobby(h)}
                      />
                      <label className="form-check-label" htmlFor={`hobby-${h.toLowerCase()}`}>
                        {h}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <label htmlFor="country" className="form-label">
                  Country <span className="text-danger">*</span>
                </label>
                <select
                  id="country"
                  name="country"
                  className={inputClass("country", "form-select")}
                  value={form.country}
                  onChange={handleCountry}
                >
                  <option value="">-- Select a country --</option>
                  {Object.entries(COUNTRIES).map(([region, list]) => (
                    <optgroup label={region} key={region}>
                      {list.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {renderError("country")}
              </div>
              <div className="col-md-6">
                <label htmlFor="city" className="form-label">
                  City <span className="text-danger">*</span>
                </label>
                <select
                  id="city"
                  name="city"
                  className={inputClass("city", "form-select")}
                  value={form.city}
                  onChange={handleChange}
                  disabled={!form.country || citiesLoading}
                >
                  <option value="">
                    {citiesLoading ? "Loading cities..." : form.country ? "-- Select a city --" : "Select a country first"}
                  </option>
                  {!citiesLoading &&
                    cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
                {renderError("city")}
                <div className="form-text">Depends on the country and loads after a short delay.</div>
              </div>
              <div className="col-md-6">
                <label htmlFor="skills" className="form-label">
                  Skills (multi-select)
                </label>
                <select
                  id="skills"
                  name="skills"
                  className="form-select"
                  multiple
                  size={5}
                  value={form.skills}
                  onChange={(e) => update("skills", Array.from(e.target.selectedOptions, (o) => o.value))}
                >
                  {SKILLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <div className="form-text">Hold Ctrl (Windows) or Cmd (Mac) to select several.</div>
              </div>
              <div className="col-md-6">
                <div className="row g-3">
                  <div className="col-6">
                    <label htmlFor="dob" className="form-label">
                      Date of birth
                    </label>
                    <input
                      type="date"
                      id="dob"
                      name="dob"
                      className="form-control"
                      value={form.dob}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-6">
                    <label htmlFor="meetingTime" className="form-label">
                      Meeting time
                    </label>
                    <input
                      type="time"
                      id="meetingTime"
                      name="meetingTime"
                      className="form-control"
                      value={form.meetingTime}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-6">
                    <label htmlFor="favColor" className="form-label">
                      Favorite color
                    </label>
                    <div className="d-flex align-items-center gap-2">
                      <input
                        type="color"
                        id="favColor"
                        name="favColor"
                        className="form-control form-control-color"
                        value={form.favColor}
                        onChange={handleChange}
                      />
                      <code id="favColor-value">{form.favColor}</code>
                    </div>
                  </div>
                  <div className="col-6">
                    <label htmlFor="experience" className="form-label">
                      Experience
                    </label>
                    <input
                      type="range"
                      id="experience"
                      name="experience"
                      className="form-range"
                      min={0}
                      max={20}
                      value={form.experience}
                      onChange={(e) => update("experience", Number(e.target.value))}
                    />
                    <output id="experience-value" htmlFor="experience">
                      {form.experience} years
                    </output>
                  </div>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="mb-4">
            <legend className="h6 text-uppercase text-muted">Uploads</legend>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="avatar" className="form-label">
                  Avatar (one image)
                </label>
                <input
                  type="file"
                  id="avatar"
                  name="avatar"
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => update("avatar", e.target.files[0]?.name || "")}
                />
                <div className="form-text" id="avatar-name">
                  {form.avatar ? `Selected: ${form.avatar}` : "No file selected"}
                </div>
              </div>
              <div className="col-md-6">
                <label htmlFor="documents" className="form-label">
                  Documents (multiple files)
                </label>
                <input
                  type="file"
                  id="documents"
                  name="documents"
                  multiple
                  className="form-control"
                  onChange={(e) => update("documents", Array.from(e.target.files, (f) => f.name))}
                />
                <ul id="documents-list" className="small mb-0 mt-1">
                  {form.documents.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="col-12">
                <span className="small text-muted">
                  Need a file to upload? Download{" "}
                  <a href="/practice-files/sample-image.jpg" download>
                    sample-image.jpg
                  </a>
                  ,{" "}
                  <a href="/practice-files/sample.txt" download>
                    sample.txt
                  </a>{" "}
                  or{" "}
                  <a href="/practice-files/sample.csv" download>
                    sample.csv
                  </a>
                  .
                </span>
              </div>
            </div>
          </fieldset>

          <fieldset className="mb-4">
            <legend className="h6 text-uppercase text-muted">Agreement</legend>
            <div className="form-check form-switch mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="newsletter"
                name="newsletter"
                checked={form.newsletter}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="newsletter">
                Subscribe to the newsletter
              </label>
            </div>
            <div className="form-check">
              <input
                className={inputClass("terms", "form-check-input")}
                type="checkbox"
                id="terms"
                name="terms"
                checked={form.terms}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="terms">
                I agree to the terms and conditions <span className="text-danger">*</span>
              </label>
              {renderError("terms")}
            </div>
          </fieldset>

          <div className="d-flex gap-2">
            <button type="submit" id="submit-btn" className="btn btn-dark">
              Submit
            </button>
            <button type="button" id="reset-btn" className="btn btn-outline-secondary" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>

        {errorCount > 0 && (
          <div className="alert alert-danger mt-3 mb-0" id="form-error-summary" role="alert">
            Please fix {errorCount} error{errorCount > 1 ? "s" : ""} before submitting.
          </div>
        )}

        {submitted && (
          <div className="mt-4" id="form-result">
            <div className="alert alert-success" id="form-success" role="alert">
              Thanks {submitted.fullName.trim()}! Your form was submitted successfully.
            </div>
            <table className="table table-sm table-bordered mb-0" id="result-table">
              <tbody>
                {RESULT_FIELDS.map(([key, label]) => (
                  <tr key={key}>
                    <th scope="row" className="w-25">
                      {label}
                    </th>
                    <td id={`result-${key}`}>{displayValue(key, submitted[key])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section
        id="input-states"
        title="2. Input States"
        practice="Verify which inputs are editable. Read the hidden token with Get Attribute. Clear the prefilled input before typing. Locate the promo input without id or name (use its placeholder)."
      >
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="readonly-input" className="form-label">
              Read-only
            </label>
            <input id="readonly-input" className="form-control" value="ORDER-2026-0001" readOnly />
          </div>
          <div className="col-md-6">
            <label htmlFor="disabled-input" className="form-label">
              Disabled
            </label>
            <input id="disabled-input" className="form-control" value="You cannot edit me" disabled />
          </div>
          <div className="col-md-6">
            <label htmlFor="prefilled-input" className="form-label">
              Prefilled (clear it first)
            </label>
            <input id="prefilled-input" className="form-control" defaultValue="Clear me first" />
          </div>
          <div className="col-md-6">
            <span className="form-label d-block">Promo code (no id, no name)</span>
            <div className="input-group">
              <input
                className="form-control"
                placeholder="Enter promo code"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-outline-dark"
                onClick={() => setPromoResult(promo.trim().toUpperCase() === "SAVE10")}
              >
                Apply
              </button>
            </div>
            {promoResult !== null && (
              <Result id="promo-result" tone={promoResult ? "success" : "danger"}>
                {promoResult ? "Promo code SAVE10 applied: 10% off" : "Invalid promo code"}
              </Result>
            )}
          </div>
          <input type="hidden" id="csrf-token" name="csrf_token" value="pg-7f3a9c" />
        </div>
      </Section>
    </PlaygroundLayout>
  );
};

export default FormElements;
