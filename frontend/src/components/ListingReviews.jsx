import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllPages } from "../services/client";
import "./ListingReviews.css";

function ListingReviews({ listingId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadReviews() {
      try {
        const data = await getAllPages(
          "/reviews?listingId=" + encodeURIComponent(listingId)
        );

        if (!ignore) {
          setReviews(data);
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

    loadReviews();

    return () => {
      ignore = true;
    };
  }, [listingId, refresh]);

  function refreshReviews() {
    setLoading(true);
    setError("");
    setRefresh((previous) => previous + 1);
  }

  const totalReviews = reviews.length;

  const totalRating = reviews.reduce(
    (sum, review) => sum + review.rating,
    0
  );

  const averageRating = totalReviews > 0
    ? (totalRating / totalReviews).toFixed(1)
    : "0.0";

  const ratings = [5, 4, 3, 2, 1];

  return (
    <section className="listing-reviews">
      <h2>Customer Reviews</h2>

      <button
        className="review-refresh"
        onClick={refreshReviews}
        disabled={loading}
      >
        Refresh Reviews
      </button>

      {loading && <p>Loading reviews...</p>}

      {error && (
        <p className="review-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && totalReviews === 0 && (
        <p className="review-empty">
          No reviews yet for this product.
        </p>
      )}

      {!loading && !error && totalReviews > 0 && (
        <>
          <div className="rating-summary">
            <div className="rating-average">
              <strong>{averageRating} / 5</strong>

              <div className="review-stars" aria-hidden="true">
                {"\u2605".repeat(Math.round(Number(averageRating)))}
                {"\u2606".repeat(5 - Math.round(Number(averageRating)))}
              </div>

              <p>Total Reviews: {totalReviews}</p>
            </div>

            <div className="rating-distribution">
              {ratings.map((star) => {
                const count = reviews.filter(
                  (review) => review.rating === star
                ).length;

                const percentage = (count / totalReviews) * 100;

                return (
                  <div className="rating-row" key={star}>
                    <span>{star} star</span>

                    <div className="rating-track">
                      <div
                        className="rating-fill"
                        style={{ width: percentage + "%" }}
                      />
                    </div>

                    <span>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="review-list">
            {reviews.map((review) => (
              <article key={review.id} className="review-card">
                <div className="review-header">
                  <Link to={"/users/" + review.authorId}>
                    {review.authorId}
                  </Link>

                  <span>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div
                  className="review-stars"
                  aria-label={review.rating + " out of 5 stars"}
                >
                  {"\u2605".repeat(review.rating)}
                  {"\u2606".repeat(5 - review.rating)}
                </div>

                <p>{review.comment || "No comment provided."}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default ListingReviews;
