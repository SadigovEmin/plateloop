import AvailabilityForm from "../components/AvailabilityForm";
import ListingForm from "../components/ListingForm";
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { getMyListings, updateListing, archiveListing } from "../services/listingApi";
import "./BusinessPanel.css";

function BusinessPanel() {
  const { currentUser } = useContext(UserContext);

  if (!currentUser) {
    return <p>Please select an account.</p>;
  }

  if (!currentUser.roles.includes("provider")) {
    return <p>This page is available to business accounts only.</p>;
  }

  return (
    <BusinessListings
      key={currentUser.id}
      user={currentUser}
    />
  );
}

function BusinessListings({ user }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [refresh, setRefresh] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const [pickupListing, setPickupListing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadListings() {
      try {
        const data = await getMyListings(user.id);

        if (!ignore) {
          setListings(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadListings();

    return () => {
      ignore = true;
    };
  }, [user.id, refresh]);

  function handlePickup(listing) {
    setPickupListing(listing);
    setSuccess("");
    setActionError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleEdit(listing) {
    setEditingListing(listing);
    setShowForm(true);
    setSuccess("");
    setActionError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function changeStatus(listing, status) {
    if (busy) return;

    if (status === "archived") {
      const confirmed = window.confirm(
        "Are you sure you want to archive this listing?"
      );

      if (!confirmed) return;
    }

    try {
      setBusy(true);
      setActionError("");
      setSuccess("");

      if (status === "archived") {
        await archiveListing(user.id, listing.id);
      } else {
        await updateListing(user.id, listing.id, { status });
      }

      setSuccess("Listing status updated successfully.");
      handleRefresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleRefresh() {
    setLoading(true);
    setError("");
    setRefresh((previous) => previous + 1);
  }

  const filteredListings = listings.filter(
    (listing) => filter === "all" || listing.status === filter
  );

  const activeCount = listings.filter(
    (listing) => listing.status === "active"
  ).length;

  const inactiveCount = listings.filter(
    (listing) => listing.status === "inactive"
  ).length;

  const archivedCount = listings.filter(
    (listing) => listing.status === "archived"
  ).length;

  return (
    <div className="business-panel">
      <h1>Business Panel</h1>
      <p>Manage your food packages, {user.name}.</p>

      <div className="business-actions">
        {!showForm && !pickupListing && (
          <button
            onClick={() => {
              setShowForm(true);
              setSuccess("");
            }}
          >
            + Create Listing
          </button>
        )}
        <button onClick={handleRefresh} disabled={loading}>
          Refresh
        </button>
      </div>

      {pickupListing && (
        <AvailabilityForm
          key={pickupListing.id}
          listing={pickupListing}
          userId={user.id}
          onCancel={() => setPickupListing(null)}
          onSuccess={() => {
            setPickupListing(null);
            setSuccess("Pickup time saved successfully.");
            handleRefresh();
          }}
        />
      )}

      {showForm && (
        <ListingForm
          key={editingListing?.id || "new"}
          listing={editingListing}
          userId={user.id}
          onCancel={() => {
            setShowForm(false);
            setEditingListing(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setSuccess(
              editingListing
                ? "Listing updated successfully!"
                : "Listing created successfully!"
            );
            setEditingListing(null);
            setFilter("all");
            handleRefresh();
          }}
        />
      )}

      {success && <p role="status">{success}</p>}

      {actionError && (
        <p className="listing-error" role="alert">
          {actionError}
        </p>
      )}

      {loading && <p>Loading listings...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="business-stats">
            <div>
              <h3>Total Listings</h3>
              <strong>{listings.length}</strong>
            </div>

            <div>
              <h3>Active</h3>
              <strong>{activeCount}</strong>
            </div>

            <div>
              <h3>Inactive</h3>
              <strong>{inactiveCount}</strong>
            </div>

            <div>
              <h3>Archived</h3>
              <strong>{archivedCount}</strong>
            </div>
          </div>

          <h2>My Listings</h2>

          <select
            aria-label="Filter listings by status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Listings</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>

          {filteredListings.length === 0 && (
            <p>No listings found.</p>
          )}

          <div className="business-grid">
            {filteredListings.map((listing) => (
              <article
                className="business-card"
                key={listing.id}
              >
                <h3>{listing.title}</h3>

                <p>{listing.description}</p>

                <p>
                  Price: {(listing.price / 100).toFixed(2)} AZN
                </p>

                <p>Quantity: {listing.quantity}</p>

                <p>Available: {listing.availableQuantity}</p>

                <p>
                  Pickup: {listing.attributes?.pickupLocation || "N/A"}
                </p>

                <p>Status: {listing.status}</p>

                {listing.expired && <p>Expired</p>}

                {listing.status !== "archived" && (
                  <Link to={`/listings/${listing.id}`}>
                    View Details
                  </Link>
                )}

                {listing.status !== "archived" && (
                  <div className="listing-management">
                    <button
                      disabled={busy || showForm || !!pickupListing}
                      onClick={() => handlePickup(listing)}
                    >
                      Pickup Time
                    </button>
                    <button
                      disabled={busy || showForm || !!pickupListing}
                      onClick={() => handleEdit(listing)}
                    >
                      Edit
                    </button>

                    <button
                      disabled={busy || showForm || !!pickupListing}
                      onClick={() =>
                        changeStatus(
                          listing,
                          listing.status === "active"
                            ? "inactive"
                            : "active"
                        )
                      }
                    >
                      {listing.status === "active"
                        ? "Deactivate"
                        : "Activate"}
                    </button>

                    <button
                      className="archive-button"
                      disabled={busy || showForm || !!pickupListing}
                      onClick={() =>
                        changeStatus(listing, "archived")
                      }
                    >
                      Archive
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default BusinessPanel;
