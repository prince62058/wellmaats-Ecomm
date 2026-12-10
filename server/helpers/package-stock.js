const Product = require("../models/Product");

// A package's available stock is however many full bundles can be assembled
// right now from its linked products' real inventory.
async function computePackageStock(packageItems = []) {
  if (!packageItems.length) return 0;
  const ids = packageItems.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: ids } }).select("totalStock").lean();
  const stockMap = new Map(products.map((p) => [String(p._id), Number(p.totalStock) || 0]));

  let min = Infinity;
  for (const item of packageItems) {
    const stock = stockMap.get(String(item.productId)) || 0;
    const qty = Math.max(1, Number(item.qty) || 1);
    min = Math.min(min, Math.floor(stock / qty));
  }
  return Number.isFinite(min) ? Math.max(0, min) : 0;
}

module.exports = { computePackageStock };
