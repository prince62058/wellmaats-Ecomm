/**
 * One-off: reverts SiteSettings.brand.logo back to the original apple-icon
 * logo URL (the new "Aarogya Life" tree logo was meant for the auth-page
 * card only, not as the main site/header logo).
 *
 * Usage:
 *   node scripts/revert-logo.js            # dry run
 *   node scripts/revert-logo.js --apply    # actually update the DB
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const SiteSettings = require("../models/SiteSettings");

const APPLY = process.argv.includes("--apply");
const OLD_LOGO_URL = "https://sgp1.digitaloceanspaces.com/marketingkart.aii/Wellmaats/1790136830619-704b1cab9ec3.png";

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  const settings = await SiteSettings.findOne();
  if (!settings) {
    console.log("No SiteSettings document found — nothing to update.");
    return;
  }
  console.log("Current brand.logo:", settings.brand?.logo);
  console.log("Reverting to:", OLD_LOGO_URL);

  if (!APPLY) {
    console.log("\nDry run only — pass --apply to write this change.");
    return;
  }

  settings.brand = { ...(settings.brand || {}), logo: OLD_LOGO_URL };
  settings.markModified("brand");
  await settings.save();
  console.log("Saved.");
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect().catch(() => {}));
