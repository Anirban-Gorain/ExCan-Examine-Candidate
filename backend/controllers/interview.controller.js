const {
  createAInterview,
  getAllInterviewByUserId,
  getInterviewById,
} = require("../services/interview.services");

// Create a new Interview
async function createInterviewController(req, res) {
  try {
    const { skills, role, experience, data, taken_at } = req.body;
    const { user_id } = req.user;

    const interview = await createAInterview({
      user_id,
      skills,
      role,
      experience,
      data,
      taken_at,
    });

    res.status(201).json({ success: true, interview });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to create interview" });
  }
}

// Get all interviews for a user
async function getAllInterviewsByUserController(req, res) {
  try {
    const { userId } = req.params;

    const interviews = await getAllInterviewByUserId(userId);

    res.status(200).json({ success: true, interviews });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to get interviews" });
  }
}

// Get interview by ID
async function getInterviewByIdController(req, res) {
  try {
    const { interviewId } = req.params;

    const interview = await getInterviewById(interviewId);

    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Interview not found" });
    }

    res.status(200).json({ success: true, interview });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to get interview" });
  }
}

module.exports = {
  createInterviewController,
  getAllInterviewsByUserController,
  getInterviewByIdController,
};
