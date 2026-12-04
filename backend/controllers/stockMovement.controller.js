const StockMovement = require("../models/stockMovement.model");

async function getStockMovements(req, res, next) {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 10, 1),
      100,
    );

    const filter = {};

    if (req.query.productId) {
      const mongoose = require("mongoose");
      if (!mongoose.isValidObjectId(req.query.productId)) {
        return res.status(400).json({ message: "Invalid productId" });
      }
      filter.product = req.query.productId;
    }

    if (req.query.movementType) {
      const allowedTypes = ["IN", "OUT", "ADJUSTMENT", "SALE", "SALE_RETURN"];
      if (!allowedTypes.includes(req.query.movementType)) {
        return res.status(400).json({ message: "Invalid movementType" });
      }
      filter.movementType = req.query.movementType;
    }

    const [movements, totalItems] = await Promise.all([
      StockMovement.find(filter)
        .populate("product", "name sku")
        .populate("performedBy", "name email")
        .populate("referenceInvoice", "invoiceNumber")
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      StockMovement.countDocuments(filter),
    ]);

    return res.status(200).json({
      movements,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getStockMovements };
