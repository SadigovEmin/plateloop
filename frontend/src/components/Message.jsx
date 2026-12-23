import "../styles/forms.css";

// type: "info", "success" or "error"
function Message({ type = "info", children }) {
  return (
    <div
      className={`message message-${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}

export default Message;
