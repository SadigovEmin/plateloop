import { getImageUrl } from "../utils/format";
import "../styles/profile.css";

const roleNames = {
  consumer: "Customer",
  provider: "Business"
};

function ProfileDetails({ user }) {
  const isBusiness = user.roles.includes("provider");
  const business = user.attributes || {};

  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2);

  return (
    <section className="profile-details">
      <div className="profile-head">
        {user.avatarUrl ? (
          <img
            className="avatar"
            src={getImageUrl(user.avatarUrl)}
            alt={user.name}
          />
        ) : (
          <div className="avatar" aria-hidden="true">{initials}</div>
        )}

        <div>
          <h2>{user.name}</h2>
          <p>{user.roles.map((role) => roleNames[role] || role).join(" · ")}</p>
        </div>
      </div>

      <p className="profile-bio">{user.bio || "No bio yet."}</p>

      <dl>
        {user.email && (
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
        )}

        <div>
          <dt>Location</dt>
          <dd>{user.location || "Not set"}</dd>
        </div>

        {isBusiness && (
          <>
            <div>
              <dt>Business name</dt>
              <dd>{business.businessName || "Not set"}</dd>
            </div>
            <div>
              <dt>Business type</dt>
              <dd>{business.businessType || "Not set"}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{business.businessAddress || "Not set"}</dd>
            </div>
            <div>
              <dt>Opening hours</dt>
              <dd>{business.openingHours || "Not set"}</dd>
            </div>
          </>
        )}
      </dl>
    </section>
  );
}

export default ProfileDetails;
