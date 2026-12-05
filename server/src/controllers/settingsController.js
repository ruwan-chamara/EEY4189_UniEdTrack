
// Import the SystemSetting model to manage system settings in MongoDB
const SystemSetting = require("../models/SystemSetting");


// Get the current system settings
async function getSettings(req, res, next) {
  try {
    // Find the global system settings using the key "global"
    // lean() returns a plain JavaScript object instead of a Mongoose document
    let settings = await SystemSetting.findOne({ key: "global" }).lean();

    // Check whether system settings already exist in the database
    if (!settings) {

      // If settings do not exist, create default system settings
      settings = await SystemSetting.create({

        // Set the unique key for global system settings
        key: "global",

        // Set the default system name
        systemName: "UniEdTrack",

        // Set the default administrator email address
        adminEmail: "admin@uniedtrack.com",

        // Set the default password expiry period to 90 days
        passwordExpiryDays: 90,

        // Disable two-factor authentication by default
        twoFactorEnabled: false,
      });
    }

    // Send the system settings to the frontend as a JSON response
    return res.json({ settings });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Update the existing system settings
async function updateSettings(req, res, next) {
  try {
    // Get updated system settings from the frontend request body
    const { systemName, adminEmail, passwordExpiryDays, twoFactorEnabled } =
      req.body;

    // Create an update object to store the fields that need updating
    const update = {

      // Store the name of the user who updated the system settings
      // If the username is unavailable, use System Administrator
      updatedBy: req.user?.name || "System Administrator",
    };

    // Update the system name only if a new value is provided
    if (systemName !== undefined) {

      // Convert the value to a string and remove unnecessary spaces
      update.systemName = String(systemName).trim();
    }

    // Update the administrator email only if a new value is provided
    if (adminEmail !== undefined) {

      // Convert the email to lowercase and remove unnecessary spaces
      update.adminEmail = String(adminEmail).trim().toLowerCase();
    }

    // Update password expiry days only if a new value is provided
    if (passwordExpiryDays !== undefined) {

      // Convert the password expiry value into a number
      update.passwordExpiryDays = Number(passwordExpiryDays);
    }

    // Update two-factor authentication only if a new value is provided
    if (twoFactorEnabled !== undefined) {

      // Convert the provided value into a Boolean (true or false)
      update.twoFactorEnabled = Boolean(twoFactorEnabled);
    }

    // Find the global system settings and update the provided fields
    const settings = await SystemSetting.findOneAndUpdate(

      // Find the settings document using the global key
      { key: "global" },

      // Update only the fields included in the update object
      { $set: update },

      {
        new: true, // Return the updated settings document

        upsert: true, // Create a new document if no matching document exists

        runValidators: true // Check updated values using model validation rules
      }
    ).lean();

    // Send a success message and the updated settings to the frontend
    return res.json({
      message: "System settings saved successfully",
      settings,
    });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Export all system settings controller functions
// These functions can be used in the system settings route file
module.exports = {
  getSettings,
  updateSettings,
};
