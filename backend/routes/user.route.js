const express = require("express");
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  getUsers,
  createUser,
  updateUserRole,
} = require("../controllers/user.controller");
const authMiddleware = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");

const validateObjectId = require("../middleware/validateObjectId.middleware");
const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// Login hua user apni taaza maloomat (role samet) le sake
router.get("/me", authMiddleware, getMe);

// Har user apni profile aur password khud badal sake
router.patch("/me", authMiddleware, updateProfile);
router.patch("/change-password", authMiddleware, changePassword);

// Sirf admin
router.get("/users", authMiddleware, allowRoles("admin"), getUsers);
router.post("/users", authMiddleware, allowRoles("admin"), createUser);
router.patch(
  "/users/:id/role",
  authMiddleware,
  validateObjectId(),
  allowRoles("admin"),
  updateUserRole,
);

module.exports = router;
