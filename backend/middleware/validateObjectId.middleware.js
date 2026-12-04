const mongoose = require("mongoose");

function validateObjectId(paramName = "id") {
  return function (req, res, next) {
    if (!mongoose.isValidObjectId(req.params[paramName])) {
      return res.status(400).json({
        message: `Invalid ${paramName}`,
      });
    }

    next();
  };
}

module.exports = validateObjectId;
