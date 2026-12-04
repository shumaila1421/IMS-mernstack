require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/mongodb");
const { notFound, errorHandler } = require("./middleware/error.middleware");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", function (req, res) {
  return res.json({ status: "OK" });
});

app.use("/api/auth", require("./routes/user.route"));
app.use("/api/products", require("./routes/product.route"));
app.use("/api/dashboard", require("./routes/dashboard.route"));
app.use("/api/categories", require("./routes/category.route"));
app.use("/api/suppliers", require("./routes/supplier.route"));
app.use("/api/customers", require("./routes/customer.route"));
app.use("/api/invoices", require("./routes/invoice.route"));
app.use("/api/stock-movements", require("./routes/stockMovement.route"));

// Error middleware must be registered after all routes.
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, function () {
      console.log("Server is running on port " + PORT);
    });
  } catch (error) {
    console.error("Server startup aborted because database connection failed.");
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
