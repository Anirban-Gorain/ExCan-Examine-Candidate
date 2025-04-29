const express = require("express");
const {
  registerController,
  loginController,
  getCurrentUser,
} = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/authentication.middleware");

const router = express.Router();

// Route for user registration
router.post("/register", registerController);

// Route for user login
router.post("/login", loginController);

router.get("/me", authMiddleware, getCurrentUser);

module.exports = router;
