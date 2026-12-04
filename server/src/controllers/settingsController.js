const SystemSetting = require("../models/SystemSetting");

async function getSettings(req, res, next) {
  try {
    let settings = await SystemSetting.findOne({ key: "global" }).lean();
    if (!settings) {
      settings = await SystemSetting.create({
        key: "global",
        systemName: "UniEdTrack",
        adminEmail: "admin@uniedtrack.com",
        passwordExpiryDays: 90,
        twoFactorEnabled: false,
      });
    }
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const { systemName, adminEmail, passwordExpiryDays, twoFactorEnabled } =
      req.body;

    const update = {
      updatedBy: req.user?.name || "System Administrator",
    };

    if (systemName !== undefined) update.systemName = String(systemName).trim();
    if (adminEmail !== undefined) {
      update.adminEmail = String(adminEmail).trim().toLowerCase();
    }
    if (passwordExpiryDays !== undefined) {
      update.passwordExpiryDays = Number(passwordExpiryDays);
    }
    if (twoFactorEnabled !== undefined) {
      update.twoFactorEnabled = Boolean(twoFactorEnabled);
    }

    const settings = await SystemSetting.findOneAndUpdate(
      { key: "global" },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.json({
      message: "System settings saved successfully",
      settings,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getSettings,
  updateSettings,
};
