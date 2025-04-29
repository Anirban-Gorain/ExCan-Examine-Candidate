const express = require("express");
const {
  createInterviewController,
  getAllInterviewsByUserController,
  getInterviewByIdController,
} = require("../controllers/interview.controller");

const router = express.Router();

// Create a new interview
router.post("/create", createInterviewController);

// Get all interviews for a user
router.get("/user/:userId", getAllInterviewsByUserController);

// Get a single interview by ID
router.get("/:interviewId", getInterviewByIdController);

module.exports = router;
