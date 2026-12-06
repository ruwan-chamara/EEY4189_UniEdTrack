import { useState } from "react";
import "./AdminSettings.css";
import "../../styles/admin/admin-modals.css";

const AdminSettings = () => {
  const [systemName, setSystemName] = useState("UniEdTrack");
  const [adminEmail, setAdminEmail] = useState("admin@uniedtrack.com");
  const [passwordExpiryDays, setPasswordExpiryDays] = useState(90);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const updatedSettings = {
      systemName,
      adminEmail,
      passwordExpiryDays: Number(passwordExpiryDays),
      twoFactorEnabled,
    };

    // Replace with your frontend state/localStorage logic as needed
    console.log("Saved settings (frontend only):", updatedSettings);
    setSaving(false);
    setFeedback({
      type: "success",
      message: "Settings saved successfully",
    });
  };

  return (
    <form className="settings-page" onSubmit={handleSave}>
      <h1 className="page-title">System Settings</h1>
      <p className="page-subtitle">
        Configure system-wide settings and preferences
      </p>

      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* ===== GENERAL SETTINGS ===== */}
      <div className="settings-card">
        <h3>General Settings</h3>

        <div className="setting-item">
          <label>System Name</label>
          <input
            type="text"
            value={systemName}
            onChange={(e) => setSystemName(e.target.value)}
            placeholder="UniEdTrack"
            required
          />
        </div>

        <div className="setting-item">
          <label>Admin Email</label>
          <input
            type="email"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            placeholder="admin@uniedtrack.com"
            required
          />
        </div>
      </div>

      {/* ===== SECURITY SETTINGS ===== */}
      <div className="settings-card">
        <h3>Security Settings</h3>

        <div className="setting-item">
          <label>Password Expiry (days)</label>
          <input
            type="number"
            min={1}
            max={3650}
            value={passwordExpiryDays}
            onChange={(e) => setPasswordExpiryDays(e.target.value)}
            placeholder="90"
            required
          />
        </div>

        <div className="setting-item checkbox">
          <input
            id="two-factor-toggle"
            type="checkbox"
            checked={twoFactorEnabled}
            onChange={(e) => setTwoFactorEnabled(e.target.checked)}
          />
          <label htmlFor="two-factor-toggle" style={{ marginBottom: 0 }}>
            Enable Two-Factor Authentication
          </label>
        </div>
      </div>

      {/* ===== SAVE BUTTON ===== */}
      <button type="submit" className="save-btn" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
};

export default AdminSettings;