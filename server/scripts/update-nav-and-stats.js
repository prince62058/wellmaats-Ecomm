/**
 * One-off settings update: reorders the header nav links (drops Gift Cards,
 * Blogs, Track Order — those now live in the static Home/Shop All nav group
 * — and adds a Combo Packages link between Best Sellers and Offer Zone), and
 * relabels the first homepage stat from "12+ Ayurvedic Drops" to
 * "28+ Wellness Products" to match the site-wide drops->products rebrand.
 *
 * Usage:
 *   node scripts/update-nav-and-stats.js            # dry run (no DB writes)
 *   node scripts/update-nav-and-stats.js --apply     # actually update the DB
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const SiteSettings = require("../models/SiteSettings");

const APPLY = process.argv.includes("--apply");

const NEW_HEADER_NAV_LINKS = [
  { label: "Best Sellers", href: "/shop/best-sellers", icon: "🏆" },
  { label: "Combo Packages", href: "/shop/packages", icon: "📦" },
  { label: "Offer Zone", href: "/shop/offer-zone", icon: "🔥" },
];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);

  const settings = await SiteSettings.findOne();
  if (!settings) {
    console.log("No SiteSettings document found — nothing to update.");
    return;
  }

  console.log("Current headerNavLinks:", JSON.stringify(settings.headerNavLinks, null, 2));
  console.log("Current stats[0]:", JSON.stringify((settings.stats || [])[0], null, 2));

  const stats = Array.isArray(settings.stats) ? [...settings.stats] : [];
  if (stats[0]) {
    stats[0] = { ...stats[0], value: 28, label: "Wellness Products" };
  }

  console.log("\nNew headerNavLinks:", JSON.stringify(NEW_HEADER_NAV_LINKS, null, 2));
  console.log("New stats[0]:", JSON.stringify(stats[0], null, 2));

  if (!APPLY) {
    console.log("\nDry run only — pass --apply to write these changes.");
    return;
  }

  settings.headerNavLinks = NEW_HEADER_NAV_LINKS;
  settings.stats = stats;
  await settings.save();
  console.log("\nSaved.");
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
