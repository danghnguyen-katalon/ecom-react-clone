import React, { useMemo, useState } from "react";
import PlaygroundLayout, { Section, Result } from "./PlaygroundLayout";

const EMPLOYEES = [
  { first: "Anh", last: "Nguyen", email: "anh.nguyen@example.com", dept: "QA", salary: 1800 },
  { first: "Binh", last: "Tran", email: "binh.tran@example.com", dept: "Engineering", salary: 2500 },
  { first: "Chi", last: "Le", email: "chi.le@example.com", dept: "QA", salary: 2100 },
  { first: "Dung", last: "Pham", email: "dung.pham@example.com", dept: "Design", salary: 1950 },
  { first: "Giang", last: "Vo", email: "giang.vo@example.com", dept: "Engineering", salary: 2700 },
];

const CUSTOMERS = ["Alice Nguyen", "Bob Tran", "Carol Le", "David Pham", "Emma Hoang", "Frank Vo", "Grace Dang", "Henry Bui", "Ivy Do", "Jack Ngo"];
const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const STATUS_CLASS = {
  Pending: "bg-secondary",
  Processing: "bg-warning text-dark",
  Shipped: "bg-info text-dark",
  Delivered: "bg-success",
  Cancelled: "bg-danger",
};
const pad = (n) => String(n).padStart(2, "0");

// Deterministic data: the same 42 orders on every load, so tests can rely on them.
const makeOrders = () =>
  Array.from({ length: 42 }, (_, i) => {
    const n = i + 1;
    return {
      id: `ORD-${1000 + n}`,
      customer: CUSTOMERS[(n * 7) % CUSTOMERS.length],
      date: `2026-${pad(9 + (n % 3))}-${pad(((n * 7) % 28) + 1)}`,
      status: STATUSES[(n * 3) % STATUSES.length],
      total: Math.round((((n * 37.5) % 480) + 20) * 100) / 100,
    };
  });

const COLUMNS = [
  { key: "id", label: "Order ID" },
  { key: "customer", label: "Customer" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "total", label: "Total" },
];
const money = (v) => `$${v.toFixed(2)}`;

const WebTables = () => {
  const [orders, setOrders] = useState(makeOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState({ key: "id", dir: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [message, setMessage] = useState("");

  const [newOrder, setNewOrder] = useState({ customer: "", status: "Pending", total: "" });
  const [addError, setAddError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (!statusFilter || o.status === statusFilter) &&
        (!q || [o.id, o.customer, o.date, o.status, String(o.total)].some((v) => v.toLowerCase().includes(q)))
    );
  }, [orders, search, statusFilter]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const cmp = typeof x === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [filtered, sort]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const rows = sorted.slice(start, start + pageSize);
  const pageTotal = rows.reduce((sum, o) => sum + o.total, 0);
  const allOnPageSelected = rows.length > 0 && rows.every((o) => selected.includes(o.id));

  const toggleSort = (key) => {
    setSort((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
    setPage(1);
  };
  const toggleRow = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const togglePage = () =>
    setSelected((s) =>
      allOnPageSelected ? s.filter((id) => !rows.some((o) => o.id === id)) : [...new Set([...s, ...rows.map((o) => o.id)])]
    );

  const removeOrders = (ids) => {
    setOrders((list) => list.filter((o) => !ids.includes(o.id)));
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    if (viewing && ids.includes(viewing.id)) setViewing(null);
  };

  const deleteOne = (order) => {
    if (window.confirm(`Delete order ${order.id}?`)) {
      removeOrders([order.id]);
      setMessage(`Order ${order.id} was deleted`);
    }
  };
  const deleteSelected = () => {
    if (window.confirm(`Delete ${selected.length} selected order(s)?`)) {
      setMessage(`${selected.length} order(s) were deleted`);
      removeOrders(selected);
    }
  };

  const addOrder = (e) => {
    e.preventDefault();
    const total = Number(newOrder.total);
    if (!newOrder.customer.trim()) return setAddError("Customer name is required.");
    if (!newOrder.total || Number.isNaN(total) || total <= 0) return setAddError("Total must be a number greater than 0.");
    const maxId = orders.reduce((m, o) => Math.max(m, Number(o.id.slice(4))), 1000);
    const order = {
      id: `ORD-${maxId + 1}`,
      customer: newOrder.customer.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: newOrder.status,
      total: Math.round(total * 100) / 100,
    };
    setOrders((list) => [...list, order]);
    setNewOrder({ customer: "", status: "Pending", total: "" });
    setAddError("");
    setMessage(`Order ${order.id} was added`);
    return undefined;
  };

  const resetData = () => {
    setOrders(makeOrders());
    setSearch("");
    setStatusFilter("");
    setSort({ key: "id", dir: "asc" });
    setPage(1);
    setSelected([]);
    setViewing(null);
    setMessage("Data was reset");
  };

  const sortIcon = (key) => (sort.key !== key ? "fa-sort" : sort.dir === "asc" ? "fa-sort-up" : "fa-sort-down");

  return (
    <PlaygroundLayout slug="tables">
      <Section
        id="static-table-section"
        title="1. Static Table"
        practice="Get the email of the employee whose last name is “Le”. Verify the salary total in the footer equals the sum of all rows. Count rows where Department is QA."
      >
        <div className="table-responsive">
          <table id="employee-table" className="table table-striped table-bordered mb-0">
            <caption>Employees (static data)</caption>
            <thead className="table-dark">
              <tr>
                <th scope="col">First name</th>
                <th scope="col">Last name</th>
                <th scope="col">Email</th>
                <th scope="col">Department</th>
                <th scope="col">Salary</th>
              </tr>
            </thead>
            <tbody>
              {EMPLOYEES.map((e) => (
                <tr key={e.email}>
                  <td>{e.first}</td>
                  <td>{e.last}</td>
                  <td>{e.email}</td>
                  <td>{e.dept}</td>
                  <td>${e.salary}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={4}>
                  Total salary
                </th>
                <td id="salary-total">${EMPLOYEES.reduce((s, e) => s + e.salary, 0)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Section>

      <Section
        id="data-table-section"
        title="2. Orders Data Table"
        practice="Search “Carol” and verify every row contains it. Filter by Cancelled. Sort Total descending and verify the first row. Go to page 3. Delete one order (accept the confirm) and verify the count in “Showing … entries” went down."
      >
        <div className="d-flex flex-wrap gap-2 align-items-end mb-3">
          <div>
            <label htmlFor="table-search" className="form-label small mb-1">
              Search
            </label>
            <input
              id="table-search"
              type="search"
              className="form-control form-control-sm"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div>
            <label htmlFor="status-filter" className="form-label small mb-1">
              Status
            </label>
            <select
              id="status-filter"
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="page-size" className="form-label small mb-1">
              Rows per page
            </label>
            <select
              id="page-size"
              className="form-select form-select-sm"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="ms-auto d-flex gap-2">
            <button
              type="button"
              id="btn-delete-selected"
              className="btn btn-sm btn-danger"
              disabled={selected.length === 0}
              onClick={deleteSelected}
            >
              Delete selected ({selected.length})
            </button>
            <button type="button" id="btn-reset-table" className="btn btn-sm btn-outline-secondary" onClick={resetData}>
              Reset data
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table id="orders-table" className="table table-hover align-middle mb-2">
            <thead className="table-light">
              <tr>
                <th scope="col">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="select-all"
                    aria-label="Select all rows on this page"
                    checked={allOnPageSelected}
                    onChange={togglePage}
                  />
                </th>
                {COLUMNS.map((c) => (
                  <th
                    scope="col"
                    key={c.key}
                    aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-dark text-decoration-none fw-bold"
                      data-sort-key={c.key}
                      onClick={() => toggleSort(c.key)}
                    >
                      {c.label} <i className={`fa ${sortIcon(c.key)} ms-1`} aria-hidden="true"></i>
                    </button>
                  </th>
                ))}
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={COLUMNS.length + 2} id="no-results" className="text-center text-muted py-4">
                    No matching orders found
                  </td>
                </tr>
              )}
              {rows.map((o) => (
                <tr key={o.id} data-order-id={o.id} className={selected.includes(o.id) ? "table-active" : undefined}>
                  <td>
                    <input
                      type="checkbox"
                      className="form-check-input row-select"
                      aria-label={`Select ${o.id}`}
                      checked={selected.includes(o.id)}
                      onChange={() => toggleRow(o.id)}
                    />
                  </td>
                  <td>{o.id}</td>
                  <td>{o.customer}</td>
                  <td>{o.date}</td>
                  <td>
                    <span className={`badge ${STATUS_CLASS[o.status]}`}>{o.status}</span>
                  </td>
                  <td>{money(o.total)}</td>
                  <td className="text-nowrap">
                    <button type="button" className="btn btn-sm btn-outline-dark me-1" onClick={() => setViewing(o)}>
                      View
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => deleteOne(o)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={5} scope="row" className="text-end">
                  Page total
                </th>
                <td id="page-total" colSpan={2} className="fw-bold">
                  {money(pageTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span id="table-info" className="small text-muted">
            {sorted.length === 0
              ? "Showing 0 entries"
              : `Showing ${start + 1} to ${start + rows.length} of ${sorted.length} entries`}
            {sorted.length !== orders.length && ` (filtered from ${orders.length} total entries)`}
          </span>
          <nav aria-label="Orders pagination">
            <ul className="pagination pagination-sm mb-0" id="orders-pagination">
              <li className={`page-item${currentPage === 1 ? " disabled" : ""}`}>
                <button type="button" className="page-link" aria-label="Previous page" onClick={() => setPage(currentPage - 1)}>
                  Previous
                </button>
              </li>
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                <li key={n} className={`page-item${n === currentPage ? " active" : ""}`} aria-current={n === currentPage ? "page" : undefined}>
                  <button type="button" className="page-link" onClick={() => setPage(n)}>
                    {n}
                  </button>
                </li>
              ))}
              <li className={`page-item${currentPage === pageCount ? " disabled" : ""}`}>
                <button type="button" className="page-link" aria-label="Next page" onClick={() => setPage(currentPage + 1)}>
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <Result id="table-message">{message}</Result>

        {viewing && (
          <div id="order-detail" className="card mt-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <strong id="order-detail-id">{viewing.id}</strong>
              <button type="button" className="btn-close" aria-label="Close order detail" onClick={() => setViewing(null)}></button>
            </div>
            <div className="card-body">
              <dl className="row mb-0">
                <dt className="col-sm-3">Customer</dt>
                <dd className="col-sm-9" id="order-detail-customer">
                  {viewing.customer}
                </dd>
                <dt className="col-sm-3">Date</dt>
                <dd className="col-sm-9" id="order-detail-date">
                  {viewing.date}
                </dd>
                <dt className="col-sm-3">Status</dt>
                <dd className="col-sm-9" id="order-detail-status">
                  {viewing.status}
                </dd>
                <dt className="col-sm-3">Total</dt>
                <dd className="col-sm-9 mb-0" id="order-detail-total">
                  {money(viewing.total)}
                </dd>
              </dl>
            </div>
          </div>
        )}
      </Section>

      <Section
        id="add-order-section"
        title="3. Add a Row"
        practice="Add an order, sort by Order ID descending and verify the new row is first. Try an empty customer and a negative total to see the validation."
      >
        <form id="add-order-form" className="row g-2 align-items-end" noValidate onSubmit={addOrder}>
          <div className="col-md-4">
            <label htmlFor="new-customer" className="form-label small mb-1">
              Customer
            </label>
            <input
              id="new-customer"
              className="form-control form-control-sm"
              value={newOrder.customer}
              onChange={(e) => setNewOrder({ ...newOrder, customer: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <label htmlFor="new-status" className="form-label small mb-1">
              Status
            </label>
            <select
              id="new-status"
              className="form-select form-select-sm"
              value={newOrder.status}
              onChange={(e) => setNewOrder({ ...newOrder, status: e.target.value })}
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label htmlFor="new-total" className="form-label small mb-1">
              Total ($)
            </label>
            <input
              id="new-total"
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={newOrder.total}
              onChange={(e) => setNewOrder({ ...newOrder, total: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <button type="submit" id="btn-add-order" className="btn btn-sm btn-dark w-100">
              Add order
            </button>
          </div>
        </form>
        {addError && (
          <Result id="add-order-error" tone="danger">
            {addError}
          </Result>
        )}
      </Section>
    </PlaygroundLayout>
  );
};

export default WebTables;
