const Interview = require("../models/interview.model");

async function createAInterview(data) {
  return await Interview.create(data);
}

async function getAllInterviewByUserId(userId) {
  return await Interview.find({ user_id: userId });
}

async function getInterviewById(interviewId) {
  return await Interview.findById(interviewId);
}

module.exports = {
  createAInterview,
  getAllInterviewByUserId,
  getInterviewById,
};
