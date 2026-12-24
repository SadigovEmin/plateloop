import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { getPublicProfile } from "../services/profileApi";
import { getActiveListings } from "../services/listingApi";
import ProfileDetails from "../components/ProfileDetails";
import ProductCard from "../components/ProductCard";
import Message from "../components/Message";

function UserProfile({ userId }) {
  const { currentUser } = useContext(UserContext);

  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadProfile() {
      try {
        const user = await getPublicProfile(userId);
        const products = user.roles.includes("provider")
          ? await getActiveListings(userId)
          : [];

        if (!ignore) {
          setProfile(user);
          setListings(products);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.code === "NOT_FOUND" ? "This user does not exist." : err.message
          );
        }
      }
    }

    loadProfile();

    return () => {
      ignore = true;
    };
  }, [userId]);

  if (error) return <Message type="error">{error}</Message>;
  if (!profile) return <p>Loading profile...</p>;

  const isBusiness = profile.roles.includes("provider");
  const currentOffers = listings.filter((listing) => !listing.expired);

  return (
    <>
      <ProfileDetails user={profile} />

      {currentUser?.id === userId && (
        <div className="actions">
          <Link className="btn btn-secondary" to="/profile">
            Edit my profile
          </Link>
        </div>
      )}

      {isBusiness && (
        <section>
          <h2>Current offers</h2>

          {currentOffers.length === 0 ? (
            <p>No offers right now.</p>
          ) : (
            <div className="products-grid">
              {currentOffers.map((listing) => (
                <ProductCard key={listing.id} product={listing} />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}

function PublicProfile() {
  const { userId } = useParams();

  return (
    <div className="page">
      <h1>User Profile</h1>
      <UserProfile key={userId} userId={userId} />
    </div>
  );
}

export default PublicProfile;
