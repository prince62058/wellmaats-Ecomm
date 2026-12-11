/**
 * One-off: uploads a new brand logo image (local file path given as the
 * first CLI arg) to the configured DigitalOcean Space and points
 * SiteSettings.brand.logo at the new URL.
 *
 * Usage:
 *   node scripts/update-logo.js /path/to/new-logo.png            # dry run (upload only, no DB write)
 *   node scripts/update-logo.js /path/to/new-logo.png --apply    # upload + update the DB
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const mongoose = require("mongoose");
const SiteSettings = require("../models/SiteSettings");
const { imageUploadUtil } = require("../helpers/spaces");

const APPLY = process.argv.includes("--apply");
const filePath = process.argv.find((a, i) => i >= 2 && !a.startsWith("--"));

async function main() {
  if (!filePath) {
    console.error("Usage: node scripts/update-logo.js <path-to-image> [--apply]");
    process.exit(1);
  }

  const buffer = fs.readFileSync(filePath);
  const { url } = await imageUploadUtil(buffer, "image/png", filePath);
  console.log("Uploaded to:", url);

  if (!APPLY) {
    console.log("\nDry run only — pass --apply to update SiteSettings.brand.logo with this URL.");
    return;
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const settings = await SiteSettings.findOne();
  if (!settings) {
    console.log("No SiteSettings document found — nothing to update.");
    return;
  }
  console.log("Previous brand.logo:", settings.brand?.logo);
  settings.brand = { ...(settings.brand || {}), logo: url };
  settings.markModified("brand");
  await settings.save();
  console.log("Saved. New brand.logo:", url);
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect().catch(() => {}));
