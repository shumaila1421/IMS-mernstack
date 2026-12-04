const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const Invoice = require("../models/invoice.model");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");
const StockMovement = require("../models/stockMovement.model");

async function restoreReservedStock(reserved) {
  for (const item of reserved) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { quantity: item.quantity },
    });
  }
}

const createInvoice = async (req, res, next) => {
  const reserved = [];
  let savedInvoice = null;

  try {
    const { customer, items, status = "Pending" } = req.body;

    if (
      !mongoose.isValidObjectId(customer) ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Customer and at least one valid invoice item are required",
      });
    }

    // Validate invoice payment status
    if (!["Pending", "Paid"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Pending or Paid",
      });
    }

    const customerDoc = await Customer.findById(customer);

    if (!customerDoc) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    // Combine duplicate product rows
    const merged = new Map();

    for (const item of items) {
      if (
        !item ||
        !mongoose.isValidObjectId(item.product) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          message:
            "Each item must contain a valid product and positive whole-number quantity",
        });
      }

      const key = String(item.product);
      merged.set(key, (merged.get(key) || 0) + item.quantity);
    }

    const invoiceItems = [];
    let grandTotal = 0;

    for (const [productId, quantity] of merged) {
      const product = await Product.findOneAndUpdate(
        { _id: productId, quantity: { $gte: quantity } },
        { $inc: { quantity: -quantity } },
        { new: true },
      );

      if (!product) {
        const existing = await Product.findById(productId);
        await restoreReservedStock(reserved);

        if (!existing) {
          return res.status(404).json({
            message: "A selected product was not found",
          });
        }

        return res.status(400).json({
          message: `Insufficient stock for ${existing.name}`,
        });
      }

      reserved.push({
        product: product._id,
        quantity,
        previousQuantity: product.quantity + quantity,
        newQuantity: product.quantity,
      });

      const total = product.price * quantity;
      grandTotal += total;

      invoiceItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        quantity,
        price: product.price,
        total,
      });
    }

    // Create invoice with selected status
    savedInvoice = await Invoice.create({
      invoiceNumber: `INV-${randomUUID().toUpperCase()}`,
      customer: customerDoc._id,
      customerName: customerDoc.name,
      createdBy: req.user._id,
      items: invoiceItems,
      grandTotal,
      status,
    });

    await StockMovement.insertMany(
      reserved.map((entry) => ({
        product: entry.product,
        movementType: "SALE",
        quantityChange: -entry.quantity,
        previousQuantity: entry.previousQuantity,
        newQuantity: entry.newQuantity,
        reason: `Stock deducted for ${savedInvoice.invoiceNumber}`,
        referenceInvoice: savedInvoice._id,
        performedBy: req.user._id,
      })),
    );

    const populatedInvoice = await Invoice.findById(savedInvoice._id)
      .populate("customer", "name email phone")
      .populate("items.product", "name sku price")
      .populate("createdBy", "name");

    return res.status(201).json({
      message: "Invoice created successfully",
      invoice: populatedInvoice,
    });
  } catch (error) {
    if (savedInvoice) {
      await StockMovement.deleteMany({
        referenceInvoice: savedInvoice._id,
      }).catch(() => {});

      await Invoice.findByIdAndDelete(savedInvoice._id).catch(() => {});
    }

    await restoreReservedStock(reserved).catch((rollbackError) => {
      console.error("Stock rollback failed:", rollbackError);
    });

    if (error.code === 11000) {
      return res.status(409).json({
        message:
          "Invoice number conflict. Please try creating the invoice again.",
      });
    }

    return next(error);
  }
};

const getInvoices = async (req, res, next) => {
  try {
    const filter = req.user.role === "staff" ? { createdBy: req.user._id } : {};

    const invoices = await Invoice.find(filter)
      .populate("customer", "name email phone")
      .populate("items.product", "name sku price")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Invoices fetched successfully",
      invoices,
    });
  } catch (error) {
    return next(error);
  }
};

const getSingleInvoice = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === "staff") {
      filter.createdBy = req.user._id;
    }

    const invoice = await Invoice.findOne(filter)
      .populate("customer", "name email phone")
      .populate("items.product", "name sku price")
      .populate("createdBy", "name");

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    return res.status(200).json({
      message: "Invoice fetched successfully",
      invoice,
    });
  } catch (error) {
    return next(error);
  }
};

const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["Paid", "Cancelled"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Paid or Cancelled",
      });
    }

    const allowedFrom = status === "Paid" ? ["Pending"] : ["Pending", "Paid"];
    const beforeUpdate = await Invoice.findById(req.params.id);
    if (!beforeUpdate) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    const existingStatus = beforeUpdate.status;

    const updated = await Invoice.findOneAndUpdate(
      { _id: req.params.id, status: { $in: allowedFrom } },
      { $set: { status } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      const existing = await Invoice.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      return res.status(400).json({
        message: `Cannot change status from ${existing.status} to ${status}`,
      });
    }

    if (status === "Cancelled") {
      const restored = [];
      const movementIds = [];

      try {
        for (const item of updated.items) {
          const product = await Product.findByIdAndUpdate(
            item.product,
            { $inc: { quantity: item.quantity } },
            { new: true },
          );

          if (product) {
            restored.push({ product: product._id, quantity: item.quantity });

            const movement = await StockMovement.create({
              product: product._id,
              movementType: "SALE_RETURN",
              quantityChange: item.quantity,
              previousQuantity: product.quantity - item.quantity,
              newQuantity: product.quantity,
              reason: `Stock restored after cancelling ${updated.invoiceNumber}`,
              referenceInvoice: updated._id,
              performedBy: req.user._id,
            });
            movementIds.push(movement._id);
          }
        }
      } catch (stockError) {
        for (const entry of restored) {
          await Product.findByIdAndUpdate(entry.product, {
            $inc: { quantity: -entry.quantity },
          }).catch(() => {});
        }
        if (movementIds.length) {
          await StockMovement.deleteMany({ _id: { $in: movementIds } }).catch(
            () => {},
          );
        }
        await Invoice.findByIdAndUpdate(updated._id, {
          $set: { status: existingStatus },
        }).catch(() => {});
        throw stockError;
      }
    }

    const invoice = await Invoice.findById(updated._id)
      .populate("customer", "name email phone")
      .populate("items.product", "name sku price")
      .populate("createdBy", "name");

    return res.status(200).json({
      message: `Invoice marked as ${status}`,
      invoice,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getSingleInvoice,
  updateInvoiceStatus,
};
