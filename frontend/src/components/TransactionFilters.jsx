import "./TransactionFilters.css";

function TransactionFilters({
  filters,
  onFilterChange,
  onReset,
  totalCount,
  filteredCount
}) {
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.status !== "all" ||
    Boolean(filters.fromDate) ||
    Boolean(filters.toDate) ||
    filters.sort !== "newest";

  return (
    <section
      className="tx-filters-panel"
      aria-label="Filter and sort transaction history"
    >
      <div className="tx-filters-grid">
        <div className="tx-filter-field tx-filter-search">
          <label htmlFor="tx-filter-search-input">Search</label>
          <input
            id="tx-filter-search-input"
            type="search"
            placeholder="ID, food batch, customer/business, location..."
            value={filters.search}
            onChange={(event) => onFilterChange("search", event.target.value)}
          />
        </div>

        <div className="tx-filter-field">
          <label htmlFor="tx-filter-status">Status / Category</label>
          <select
            id="tx-filter-status"
            value={filters.status}
            onChange={(event) => onFilterChange("status", event.target.value)}
          >
            <option value="all">All Records</option>
            <option value="attention">Needs Attention (Pending / Ended)</option>
            <option value="active">Active &amp; Upcoming</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_progress">Ready for Pickup</option>
            <option value="completed">Completed (Historical)</option>
            <option value="cancelled">Cancelled (Historical)</option>
            <option value="rejected">Rejected (Historical)</option>
            <option value="withdrawn">Withdrawn (Historical)</option>
          </select>
        </div>

        <div className="tx-filter-field">
          <label htmlFor="tx-filter-sort">Sort By</label>
          <select
            id="tx-filter-sort"
            value={filters.sort}
            onChange={(event) => onFilterChange("sort", event.target.value)}
          >
            <option value="newest">Newest Reserved First</option>
            <option value="oldest">Oldest Reserved First</option>
            <option value="pickup_soonest">Pickup Window (Soonest)</option>
            <option value="price_desc">Total Price (High to Low)</option>
            <option value="savings_desc">Savings (High to Low)</option>
          </select>
        </div>

        <div className="tx-filter-field">
          <label htmlFor="tx-filter-from">From Date</label>
          <input
            id="tx-filter-from"
            type="date"
            value={filters.fromDate}
            onChange={(event) => onFilterChange("fromDate", event.target.value)}
          />
        </div>

        <div className="tx-filter-field">
          <label htmlFor="tx-filter-to">To Date</label>
          <input
            id="tx-filter-to"
            type="date"
            value={filters.toDate}
            onChange={(event) => onFilterChange("toDate", event.target.value)}
          />
        </div>
      </div>

      <div className="tx-filters-footer">
        <span className="tx-filters-count">
          Showing <strong>{filteredCount}</strong> of{" "}
          <strong>{totalCount}</strong> records
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary tx-filter-reset-btn"
            onClick={onReset}
          >
            Reset Filters
          </button>
        )}
      </div>
    </section>
  );
}

export default TransactionFilters;