import React, { useState } from "react";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
} from "react-icons/fa";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const EndInterviewPopup = ({
  reason,
  goToDashboard,
  startANewsession,
  isSaving,
}) => {
  const isSuccess = reason === "success";
  const isIntentional = reason === "intentional";
  const isMalpractice = reason === "malpractice";

  const handleButtonClick = () => {
    if (reason === "success") navigate("/dashboard");
    else {
      navigate("/interview/new");
    }
  };

  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-50 backdrop-blur-xl z-50 font-roboto">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full text-center animate-fadeIn transition-all duration-300 transform scale-105">
        <div className="flex justify-center items-center mb-4">
          {isSuccess ? (
            <FaCheckCircle className="text-green-600 text-6xl animate-pulse" />
          ) : isMalpractice ? (
            <FaExclamationTriangle className="text-red-600 text-6xl animate-bounce" />
          ) : isIntentional ? (
            <FaTimesCircle className="text-yellow-600 text-6xl animate-pulse" />
          ) : null}
        </div>
        <h2 className="text-3xl font-semibold mb-4 text-gray-800">
          {isSuccess
            ? "Interview Completed Successfully!"
            : isMalpractice
            ? "Malpractice Detected!"
            : "Interview Ended Intentionally!"}
        </h2>
        <p className="text-gray-600 mb-6 text-lg">
          {isSuccess
            ? "You have successfully completed the interview. You can now go to your dashboard, to see your marks, feedback, and other details."
            : isMalpractice
            ? "Malpractice was detected. The interview has ended and your result will not be saved. You can start a new session."
            : "The interview was intentionally ended. Your result will not be saved, and you can start a new session if you wish."}
        </p>
        <Button
          onClick={handleButtonClick}
          variant="contained"
          sx={{
            px: 6,
            py: 3,
            fontWeight: "bold",
            textTransform: "none",
            borderRadius: "8px",
            backgroundColor: "#5bc136", // Custom green color
            "&:hover": {
              backgroundColor: "#4ca22a", // Darker shade on hover
              transform: "scale(1.05)",
            },
            transition: "transform 0.2s ease-in-out",
          }}
          disabled={isSaving} // Disable button if saving is in progress
        >
          {isSaving
            ? "Processing answers..."
            : isSuccess
            ? "Go to Dashboard"
            : "Start a New Session"}
        </Button>
      </div>
    </div>
  );
};

export default EndInterviewPopup;
