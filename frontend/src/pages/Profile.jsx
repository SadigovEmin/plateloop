import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { getMyProfile, updateMyProfile } from "../services/profileApi";
import ProfileDetails from "../components/ProfileDetails";
import ProfileForm from "../components/ProfileForm";
import Message from "../components/Message";

function MyProfile({ userId }) {
  const { updateUser } = useContext(UserContext);

  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadProfile() {
      try {
        const data = await getMyProfile(userId);
        if (!ignore) setProfile(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    }

    loadProfile();

    return () => {
      ignore = true;
    };
  }, [userId]);

  async function handleSave(changes) {
    const updated = await updateMyProfile(userId, changes);

    setProfile(updated);
    updateUser(updated);
    setEditing(false);
    setSaved(true);
  }

  function startEditing() {
    setSaved(false);
    setEditing(true);
  }

  if (error) return <Message type="error">{error}</Message>;
  if (!profile) return <p>Loading profile...</p>;

  if (editing) {
    return (
      <ProfileForm
        user={profile}
        onSave={handleSave}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <>
      {saved && <Message type="success">Profile saved.</Message>}

      <ProfileDetails user={profile} />

      <div className="actions">
        <button className="btn" onClick={startEditing}>Edit profile</button>
        <Link className="btn btn-secondary" to={`/users/${userId}`}>
          See public profile
        </Link>
      </div>
    </>
  );
}

function Profile() {
  const { currentUser } = useContext(UserContext);

  return (
    <div className="page page-narrow">
      <h1>My Profile</h1>

      {/* The key resets the page state when another account is selected */}
      {currentUser ? (
        <MyProfile key={currentUser.id} userId={currentUser.id} />
      ) : (
        <Message>Select an account to see your profile.</Message>
      )}
    </div>
  );
}

export default Profile;
