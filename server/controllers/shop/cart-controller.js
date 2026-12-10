const Cart = require("../../models/Cart");
const Product = require("../../models/Product");

const addToCart = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid data provided!",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    const findCurrentProductIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    if (findCurrentProductIndex === -1) {
      cart.items.push({ productId, quantity });
    } else {
      cart.items[findCurrentProductIndex].quantity += quantity;
    }

    await cart.save();
    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

const fetchCartItems = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User id is manadatory!",
      });
    }

    const cart = await Cart.findOne({ userId }).populate({
      path: "items.productId",
      select: "image title price salePrice flashSalePrice isFlashSale flashSaleEndsAt productType sizeValue sizeUnit netWeight weightUnit grossWeightInGrams totalStock gstRate hsnCode isPackage packageItems",
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found!",
      });
    }

    const validItems = cart.items.filter(
      (productItem) => productItem.productId
    );

    if (validItems.length < cart.items.length) {
      cart.items = validItems;
      await cart.save();
    }

    const populateCartItems = validItems.map((item) => ({
      productId: item.productId._id,
      image: item.productId.image,
      title: item.productId.title,
      price: item.productId.price,
      salePrice: item.productId.salePrice,
      flashSalePrice: item.productId.flashSalePrice,
      isFlashSale: item.productId.isFlashSale,
      flashSaleEndsAt: item.productId.flashSaleEndsAt,
      quantity: item.quantity,
      productType: item.productId.productType || "Capsule",
      sizeValue: item.productId.sizeValue || "",
      sizeUnit: item.productId.sizeUnit || "",
      netWeight: item.productId.netWeight || 0,
      weightUnit: item.productId.weightUnit || "gm",
      grossWeightInGrams: item.productId.grossWeightInGrams || 250,
      gstRate: item.productId.gstRate != null ? item.productId.gstRate : 5,
      hsnCode: item.productId.hsnCode || "3004",
      totalStock: item.productId.totalStock,
      isPackage: item.productId.isPackage || false,
      packageItems: item.productId.packageItems || [],
    }));

    res.status(200).json({
      success: true,
      data: {
        ...cart._doc,
        items: populateCartItems,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

const updateCartItemQty = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid data provided!",
      });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found!",
      });
    }

    const findCurrentProductIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    if (findCurrentProductIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Cart item not present !",
      });
    }

    cart.items[findCurrentProductIndex].quantity = quantity;
    await cart.save();

    await cart.populate({
      path: "items.productId",
      select: "image title price salePrice flashSalePrice isFlashSale flashSaleEndsAt productType sizeValue sizeUnit netWeight weightUnit grossWeightInGrams totalStock gstRate hsnCode isPackage packageItems",
    });

    const populateCartItems = cart.items
      .filter((item) => item.productId)
      .map((item) => ({
        productId: item.productId._id,
        image: item.productId.image,
        title: item.productId.title,
        price: item.productId.price,
        salePrice: item.productId.salePrice,
      flashSalePrice: item.productId.flashSalePrice,
      isFlashSale: item.productId.isFlashSale,
      flashSaleEndsAt: item.productId.flashSaleEndsAt,
        quantity: item.quantity,
        productType: item.productId.productType || "Capsule",
        sizeValue: item.productId.sizeValue || "",
        sizeUnit: item.productId.sizeUnit || "",
        netWeight: item.productId.netWeight || 0,
        weightUnit: item.productId.weightUnit || "gm",
        grossWeightInGrams: item.productId.grossWeightInGrams || 250,
        gstRate: item.productId.gstRate != null ? item.productId.gstRate : 5,
        hsnCode: item.productId.hsnCode || "3004",
        totalStock: item.productId.totalStock,
      isPackage: item.productId.isPackage || false,
      packageItems: item.productId.packageItems || [],
      }));

    res.status(200).json({
      success: true,
      data: {
        ...cart._doc,
        items: populateCartItems,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

const deleteCartItem = async (req, res) => {
  try {
    const { userId, productId } = req.params;
    if (!userId || !productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid data provided!",
      });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found!",
      });
    }

    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );

    await cart.save();

    await cart.populate({
      path: "items.productId",
      select: "image title price salePrice flashSalePrice isFlashSale flashSaleEndsAt productType sizeValue sizeUnit netWeight weightUnit grossWeightInGrams totalStock gstRate hsnCode isPackage packageItems",
    });

    const populateCartItems = cart.items
      .filter((item) => item.productId)
      .map((item) => ({
        productId: item.productId._id,
        image: item.productId.image,
        title: item.productId.title,
        price: item.productId.price,
        salePrice: item.productId.salePrice,
      flashSalePrice: item.productId.flashSalePrice,
      isFlashSale: item.productId.isFlashSale,
      flashSaleEndsAt: item.productId.flashSaleEndsAt,
        quantity: item.quantity,
        productType: item.productId.productType || "Capsule",
        sizeValue: item.productId.sizeValue || "",
        sizeUnit: item.productId.sizeUnit || "",
        netWeight: item.productId.netWeight || 0,
        weightUnit: item.productId.weightUnit || "gm",
        grossWeightInGrams: item.productId.grossWeightInGrams || 250,
        gstRate: item.productId.gstRate != null ? item.productId.gstRate : 5,
        hsnCode: item.productId.hsnCode || "3004",
        totalStock: item.productId.totalStock,
      isPackage: item.productId.isPackage || false,
      packageItems: item.productId.packageItems || [],
      }));

    res.status(200).json({
      success: true,
      data: {
        ...cart._doc,
        items: populateCartItems,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error",
    });
  }
};

module.exports = {
  addToCart,
  updateCartItemQty,
  deleteCartItem,
  fetchCartItems,
};
