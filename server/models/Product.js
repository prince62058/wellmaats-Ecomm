const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    image: String,
    images: { type: [String], default: [] },
    video: { type: String, default: "" },
    title: String,
    description: String,
    mainCategory: { type: String, default: "" },
    category: String,
    subCategory: { type: String, default: "" },
    childCategory: { type: String, default: "" },
    brand: String,
    price: Number,
    salePrice: Number,
    flashSalePrice: { type: Number, default: 0, min: 0 },
    totalStock: Number,
    averageReview: Number,
    ingredients: String,
    benefits: String,
    howToUse: String,
    dosage: String,
    isFeatured: { type: Boolean, default: false },
    isFlashSale: { type: Boolean, default: false },
    flashSaleEndsAt: Date,
    offerLabel: { type: String, default: "Flash Sale" },

    // Dynamic Product Type / Dosage Form (Capsule, Tablet, Syrup, Powder, Oil, Ointment, etc.)
    productType: { type: String, default: "Capsule" },

    // Tax & GST Compliance (Dynamic per product)
    gstRate: { type: Number, default: 5 }, // GST % (default 5% for Ayurvedic products)
    hsnCode: { type: String, default: "3004" }, // HSN code (default 3004 for medicaments)
    isTaxInclusive: { type: Boolean, default: true }, // Selling price includes GST

    // Size / Packaging (e.g. 60 Capsules, 200 ml, 100 gm)
    sizeValue: { type: String, default: "" },
    sizeUnit: { type: String, default: "" },

    // Measurable Weight (for shipping fee calculation & product specs)
    netWeight: { type: Number, default: 0 },
    weightUnit: { type: String, default: "gm" }, // gm, kg, ml, l
    grossWeightInGrams: { type: Number, default: 250 }, // Total package weight in grams for delivery calculation

    // Per-unit cartage calculation aids (internal, used to derive grossWeightInGrams)
    perUnitWeightGrams: { type: Number, default: 0 }, // Weight of a single unit (e.g. one capsule) in grams
    perUnitCartage: { type: Number, default: 0 }, // Packaging/cartage cost per unit in ₹ (internal reference only)

    // Package / Combo: bundles several existing products together.
    // Selling a package deducts stock from each linked product (see helpers/package-stock.js).
    isPackage: { type: Boolean, default: false },
    packageItems: {
      type: [
        {
          productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
          title: { type: String, default: "" },
          qty: { type: Number, default: 1, min: 1 },
          sizeValue: { type: String, default: "" },
          sizeUnit: { type: String, default: "" },
        },
      ],
      default: [],
    },

    // Dynamic Manufacturing & Seller Details
    manufacturingDetails: {
      manufacturedBy: { type: String, default: "" },
      manufacturerAddress: { type: String, default: "" },
      mfgLicenseNumber: { type: String, default: "" },
      soldBy: { type: String, default: "" },
      sellerAddress: { type: String, default: "" },
      customerCareContact: { type: String, default: "" },
      countryOfOrigin: { type: String, default: "India" },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);
