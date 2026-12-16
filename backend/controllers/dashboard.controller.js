const Product = require("../models/product.model");
const Invoice = require("../models/invoice.model");

const LOW_STOCK_LIMIT = 5;
const TIMEZONE = "Asia/Karachi";

//date format conversion YYYY-MM-DD
function dayString(date) {
  return date.toLocaleDateString("en-CA", { timeZone: TIMEZONE });
}

const getDashboardStats = async function (req, res) {
  try {
    const [
      totals,
      lowStockCount,
      outOfStockCount,
      recentProducts,
      lowStockProducts,
      dailySales,
      statusTotals,
      recentInvoices,
      topSelling,
    ] = await Promise.all([
      // total products and total stock value
      Product.aggregate([
        // aggregate -> to calculate statistics
        {
          $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            totalStockValue: { $sum: { $multiply: ["$price", "$quantity"] } },
          },
        },
      ]),

      // 2. low stock count
      Product.countDocuments({ quantity: { $gt: 0, $lte: LOW_STOCK_LIMIT } }),

      // 3. out of stock count
      Product.countDocuments({ quantity: 0 }),

      // 4. recent products
      Product.find()
        .sort({ createdAt: -1 }) // latest products pehly
        .limit(5),

      // 5. low stock products
      Product.find({ quantity: { $lte: LOW_STOCK_LIMIT } })
        .sort({ quantity: 1 }) //lowest quantity first
        .limit(5),

      // 6. Daily sales (8 days)
      Invoice.aggregate([
        {
          $match: {
            status: { $ne: "Cancelled" },
            createdAt: { $gte: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: TIMEZONE,
              },
            },
            total: { $sum: "$grandTotal" },
          },
        },
      ]),

      // 7. invoice status totals
      Invoice.aggregate([
        {
          $group: {
            _id: "$status", // status k hisab se invoices group
            total: { $sum: "$grandTotal" },
            count: { $sum: 1 },
          },
        },
      ]),

      // 8. Recent invoices
      Invoice.find()
        .populate("customer", "name") //customer ka naam fetch
        .sort({ createdAt: -1 })
        .limit(5),

      // 9. top selling products (30 days)
      Invoice.aggregate([
        {
          $match: {
            // documents ko kisi condition ke basis par filter karna
            status: { $ne: "Cancelled" },
            createdAt: {
              $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            },
          },
        },
        { $unwind: "$items" }, // items array ko separate document main conversion
        {
          $group: {
            _id: "$items.product",
            name: { $first: "$items.name" },
            sku: { $first: "$items.sku" },
            unitsSold: { $sum: "$items.quantity" },
            revenue: { $sum: "$items.total" },
          },
        },
        { $sort: { unitsSold: -1 } }, // most selling product top
        { $limit: 5 },
      ]),
    ]);

    // aggregate ka result array hai, empty hua to 0
    const summary = totals[0] || { totalProducts: 0, totalStockValue: 0 };

    // daily sales ko Map main store krna
    const salesByDay = new Map(dailySales.map((day) => [day._id, day.total]));

    // last 7 days sales list
    const last7Days = [];

    for (let i = 6; i >= 0; i--) {
      const date = dayString(new Date(Date.now() - i * 24 * 60 * 60 * 1000));
      last7Days.push({ date, total: salesByDay.get(date) || 0 });
    }

    // if invoice status not recorded then default 0
    const empty = { total: 0, count: 0 };

    // status array into object conversion
    const byStatus = Object.fromEntries(
      statusTotals.map((item) => [item._id, item]),
    );

    // har status ka separate data
    const paid = byStatus.Paid || empty;
    const pending = byStatus.Pending || empty;
    const cancelled = byStatus.Cancelled || empty;

    // frontend json format send
    return res.json({
      totalProducts: summary.totalProducts,
      totalStockValue: summary.totalStockValue,
      lowStockCount,
      outOfStockCount,
      lowStockLimit: LOW_STOCK_LIMIT,
      recentProducts,
      lowStockProducts,

      // sales aur invoice status ki statistics
      sales: {
        todaySales: last7Days[6].total,
        totalRevenue: paid.total,
        pendingAmount: pending.total,
        paidCount: paid.count,
        pendingCount: pending.count,
        cancelledCount: cancelled.count,
        last7Days,
      },
      recentInvoices,
      topSelling,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = { getDashboardStats };
