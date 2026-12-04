const Product = require("../models/product.model");
const Invoice = require("../models/invoice.model");
const StockMovement = require("../models/stockMovement.model");

const createProduct = async function (req, res, next) {
  try {
    const { name, sku, description, price, quantity, category, supplier } = req.body;

    const product = await Product.create({
      name,
      sku: typeof sku === "string" ? sku.trim().toUpperCase() : sku,
      description,
      price,
      quantity,
      category,
      supplier,
    });

    if (product.quantity > 0) {
      await StockMovement.create({
        product: product._id,
        movementType: "IN",
        quantityChange: product.quantity,
        previousQuantity: 0,
        newQuantity: product.quantity,
        reason: "Opening stock / product creation",
        performedBy: req.user._id,
      });
    }

    const populatedProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("supplier", "name");

    return res.status(201).json({
      message: "Product created successfully",
      product: populatedProduct,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This SKU already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Please check the product fields",
        errors: Object.values(error.errors).map((item) => item.message),
      });
    }
    return next(error);
  }
};

const getProducts = async function (req, res, next) {
  try {
    const products = await Product.find()
      .populate("category", "name")
      .populate("supplier", "name")
      .sort({ createdAt: -1 });

    return res.json({ products });
  } catch (error) {
    return next(error);
  }
};

const updateProduct = async function (req, res, next) {
  try {
    // Sirf allowed fields update honge; client createdAt/_id waghera nahi badal sakta.
    const allowedFields = [
      "name",
      "sku",
      "description",
      "price",
      "quantity",
      "category",
      "supplier",
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (typeof updates.sku === "string") {
      updates.sku = updates.sku.trim().toUpperCase();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields provided" });
    }

    const existingProduct = await Product.findById(req.params.id);
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    const previousQuantity = existingProduct.quantity;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true, context: "query" },
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (
      Object.prototype.hasOwnProperty.call(updates, "quantity") &&
      product.quantity !== previousQuantity
    ) {
      const difference = product.quantity - previousQuantity;

      await StockMovement.create({
        product: product._id,
        movementType: "ADJUSTMENT",
        quantityChange: difference,
        previousQuantity,
        newQuantity: product.quantity,
        reason: "Manual stock adjustment from product edit",
        performedBy: req.user._id,
      });
    }

    const populatedProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("supplier", "name");

    return res.json({
      message: "Product updated successfully",
      product: populatedProduct,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This SKU already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Please check the product fields",
        errors: Object.values(error.errors).map((item) => item.message),
      });
    }
    return next(error);
  }
};

const deleteProduct = async function (req, res, next) {
  try {
    const invoiceCount = await Invoice.countDocuments({
      "items.product": req.params.id,
    });

    if (invoiceCount > 0) {
      return res.status(400).json({
        message: `Cannot delete: this product is used in ${invoiceCount} invoice(s)`,
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Keep stock history as an audit record; the product reference becomes null on populate.
    return res.json({
      message: "Product deleted successfully",
      product,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
};
