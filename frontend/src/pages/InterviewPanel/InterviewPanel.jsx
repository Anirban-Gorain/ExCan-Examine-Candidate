import React, { useState, useEffect, useRef, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import useObjectDetection from "../../components/ObjectDetection/ObjectDetection";
import EndInterviewPopup from "../../components/EndInterviewPopUp/EndInterviewPopUp";
import { Button } from "@mui/material";
import { FaExclamationTriangle } from "react-icons/fa";
import Timer from "../../components/Timer/Timer";
import {
  setQuestions,
  setAnswers,
  setInterviewParameters,
} from "../../Redux/Slices/questionsAnswersAndInterviewInfo";
import { resetAudioAndVideoStream } from "../../Redux/Slices/media";
import { evaluateAnswers } from "../../components/EndInterviewPopUp/processingAnsUtils";
import api from "../../utils/api";
import { log } from "@tensorflow/tfjs";

const InterviewPanel = () => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [spokenAns, setSpokenAns] = useState("Start speaking...");
  const [isStartAnsweringEnabled, setIsStartAnsweringEnabled] = useState(true);
  const { videoStream } = useSelector((state) => state.media);

  const videoRef = useRef(null);
  const [
    personCount,
    prohibitedObjectsDetected,
    warningCount,
    error,
    startObjetDetection,
    stopObjectDetection,
    isModelLoading,
  ] = useObjectDetection(videoRef);
  const [isInterviewEnded, setIsInterviewEnded] = useState({
    isEnded: false,
    reason: null,
    isSaving: false,
  });
  const timeRef = useRef(0);
  const { questions, answers, skills, jobRole, experience } = useSelector(
    (state) => state.questionsAnswersAndInterviewInfo
  );
  const dispatch = useDispatch();

  // When the interview end successfully
  const resetPanel = () => {
    dispatch(setQuestions(null));
    dispatch(setAnswers([]));
    dispatch(
      setInterviewParameters({
        jobRole: null,
        skills: null,
        experience: null,
      })
    );
    dispatch(resetAudioAndVideoStream());
    stopObjectDetection();
    setSpokenAns("");
  };

  const pushAnswer = () => {
    const temp =
      spokenAns === "Start speaking..." ? "User did not answer" : spokenAns;
    const newAnswerSet = [...answers, temp];
    dispatch(setAnswers(newAnswerSet));
    console.log("Ans is added");
  };

  // Handle end interview successfully
  const handleEndInterviewSuccessfully = () => {
    grantSpeechRecognition.endSR();
    // Small delay to allow final speech recognition result to come
    pushAnswer();

    setIsInterviewEnded((prev) => ({
      isEnded: true,
      reason: "success",
      isSaving: true,
    }));
  };

  // Handle end interview intentionally
  const handleEndInterviewIntentionally = () => {
    setIsInterviewEnded((prev) => ({
      isEnded: true,
      reason: "intentional",
      isSaving: false,
    }));
    setTimeout(() => {
      resetPanel();
    }, 100);
  };

  // Handle end interview on due to malpractice
  useEffect(() => {
    if (warningCount > 8) {
      setIsInterviewEnded((prev) => ({
        isEnded: true,
        reason: "malpractice",
        isSaving: false,
      }));

      setTimeout(() => {
        resetPanel();
      }, 100);
    }
  }, [warningCount]);

  // grantSpeechRecognition
  const grantSpeechRecognition = useMemo(() => {
    try {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        console.error(
          "Speech Recognition API is not supported in this browser."
        );
        return null;
      }
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      let fixedPart = "";
      let isStoppingManually = false;
      recognition.onstart = () => {
        setIsStartAnsweringEnabled(false);
      };
      recognition.onresult = (event) => {
        let interimTranscript = "";
        console.log(event);
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          const transcript = result[0].transcript;
          if (result.isFinal) {
            fixedPart += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }
        setSpokenAns(fixedPart + interimTranscript);
      };
      recognition.onerror = (event) => {
        setIsStartAnsweringEnabled(true);
      };
      recognition.onend = () => {
        setIsStartAnsweringEnabled(true);
      };
      return {
        endSR: () => {
          isStoppingManually = true;
          recognition.stop();
          fixedPart = "";
          console.log("🚫 Stopped recognition.");
        },
        startSR: () => {
          recognition.start();
        },
      };
    } catch (error) {
      console.error("⚠️ Speech setup error:", error);
      return null;
    }
  }, []);

  // Quiz handler
  const handleNext = () => {
    if (!(questionIndex < questions.length - 1)) return;
    // Going to the next question
    setQuestionIndex(questionIndex + 1);
    // Storing the ans
    pushAnswer();
    // Clearing "Your ans" section
    setSpokenAns("Start speaking...");
    // Stopping speech rec.
    grantSpeechRecognition.endSR();
    // Enabling start answering button
    setIsStartAnsweringEnabled(true);
  };

  const startSpeechRecHandler = () => {
    grantSpeechRecognition.startSR();
    setIsStartAnsweringEnabled(false);
  };

  // Media handlers
  useEffect(() => {
    if (!videoStream && isInterviewEnded.isEnded) {
      videoRef.current.srcObject = null;
      videoRef.current.pause();
    } else if (!videoStream) {
      return;
    }
    videoRef.current.srcObject = videoStream;
    videoRef.current.play();
  }, [videoStream]);

  const openModal = () => {};

  const closeModal = async () => {
    await startObjetDetection();
    setIsModalOpen(false);
  };

  const rules = [
    "Any electronic object (mobile, tablet, etc.) is prohibited.",
    "Excessive movement during the interview is not allowed.",
    "If more than one person is detected, it will be considered malpractice.",
    "Leaving the camera frame will be treated as malpractice.",
  ];

  // Saving the interview data to the backend
  useEffect(() => {
    let questionAnsSet = "";

    if (answers?.length === questions?.length) {
      questionAnsSet = questions
        .map((question, index) => {
          return `Q: ${question}\nA: ${answers[index]}`;
        })
        .join("\n\n");

      // Now call evaluate after preparing the string
      evaluateNow(questionAnsSet);
    } else return;

    async function evaluateNow(finalQuestionAnsSet) {
      const result = await evaluateAnswers(finalQuestionAnsSet);

      const objectPrep = {
        role: jobRole,
        skills: skills?.split(", "),
        experience: experience,
        data: result,
      };

      resetPanel();

      setIsInterviewEnded((prev) => ({
        isEnded: true,
        reason: "success",
        isSaving: false,
      }));

      await api.post("/interview/create", objectPrep);
    }
  }, [answers]);

  return (
    <div className="w-full h-[100vh] px-6 py-4 grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-6 items-start">
      {/* Left Panel */}
      <div className="flex flex-col gap-6 justify-around h-full">
        <div className="bg-white rounded-xl shadow px-4 py-5">
          <h2 className="text-lg font-semibold mb-2">
            Question {questionIndex + 1}
          </h2>
          <p className="bg-gray-100 px-3 py-2 rounded-md">
            {questions?.[questionIndex]}
          </p>
        </div>
        <div className="border p-4 rounded-lg bg-white ">
          <label className="font-semibold text-gray-700 mb-2 block">
            Your Answer
          </label>
          <div
            className="w-full p-2 border border-gray-300 rounded min-h-[200px] focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Type your answer here..."
          >
            {spokenAns}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 items-center justify-center">
          <button
            onClick={handleNext}
            disabled={questions?.length === questionIndex + 1}
            className={`px-5 py-2 rounded-md transition-all duration-300 focus:outline-none focus:ring-2
            ${
              questions?.length === questionIndex + 1
                ? "bg-gray-400 text-white cursor-not-allowed opacity-60"
                : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg focus:ring-blue-400 active:shadow-none"
            }`}
          >
            Next
          </button>
          <button
            disabled={!isStartAnsweringEnabled}
            onClick={startSpeechRecHandler}
            className={`px-5 py-2 rounded-md transition-all duration-300 focus:outline-none focus:ring-2
            ${
              !isStartAnsweringEnabled
                ? "bg-gray-400 text-white cursor-not-allowed opacity-60"
                : "bg-[#f59e0b] text-white hover:bg-[#d97706] hover:shadow-lg focus:ring-amber-400 active:shadow-none"
            }`}
          >
            Start Answering
          </button>
          <button
            disabled={questions?.length !== questionIndex + 1}
            onClick={handleEndInterviewSuccessfully}
            className={`px-5 py-2 rounded-md transition-all duration-300 focus:outline-none focus:ring-2
            ${
              questions?.length !== questionIndex + 1
                ? "bg-gray-400 text-white cursor-not-allowed opacity-60"
                : "bg-green-600 text-white hover:bg-green-700 hover:shadow-lg focus:ring-green-400 active:shadow-none"
            }`}
          >
            Submit interview
          </button>
          <button
            className="bg-red-600 text-white px-5 py-2 rounded-md transition-all duration-300 hover:bg-red-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-400 active:shadow-none"
            onClick={handleEndInterviewIntentionally}
          >
            End Interview
          </button>
          <div className="w-full"></div>
          <Timer ref={timeRef} />
        </div>
      </div>
      {/* Right Panel - Video */}
      <div className="bg-white rounded-xl shadow px-4 py-5 flex flex-col gap-4 ">
        <h3 className="text-lg font-semibold text-gray-800">
          Video Processing
        </h3>
        <div
          className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-black  ${
            warningCount > 0 ? "border-8 border-red-600 " : "border-0"
          }`}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            className="w-full h-full object-contain transition-all duration-300 rounded-xl"
          />
          {warningCount > 0 && (
            <div className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded shadow">
              Malpractice Detected {warningCount} time(s)
            </div>
          )}
        </div>
        {/* Message Section */}
        <div className="mt-4 bg-gray-50 border rounded-lg p-4 text-sm text-gray-700 space-y-2">
          <div>
            <strong>👤 Persons Detected: </strong>
            {personCount === 0 ? (
              <span className="text-red-600 font-semibold">None</span>
            ) : personCount === 1 ? (
              <span className="text-green-600 font-semibold">1</span>
            ) : (
              <span className="text-red-600 font-semibold">
                {personCount} detected
              </span>
            )}
          </div>
          <div>
            🚫 <strong>Prohibited Objects:</strong>{" "}
            {prohibitedObjectsDetected.length > 0 ? (
              <span className="text-red-600 font-semibold">
                {"(" + prohibitedObjectsDetected?.join(", ") + ") detected"}
              </span>
            ) : (
              <span className="text-green-600 font-semibold">Not detected</span>
            )}
          </div>
        </div>
      </div>
      {/* Starting popup Pop up */}
      {(isModalOpen || isModelLoading) && (
        <div className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-50 backdrop-blur-xl z-50 font-roboto">
          <div className="flex flex-col items-center justify-center w-full h-full px-6">
            {/* Title */}
            <h3 className="text-2xl font-semibold text-black mb-6 text-center">
              Read the rules carefully before proceeding for the interview.
            </h3>
            {/* Content */}
            <div className="flex flex-col items-center space-y-6 border-2 border-gray-300 rounded-lg p-6 bg-white shadow-md ">
              <FaExclamationTriangle className="text-yellow-500 text-6xl" />
              <ul className="text-gray-700 text-lg space-y-2 max-w-2xl font-bold ml-10">
                {rules.map((rule, index) => (
                  <li key={index}>{rule}</li>
                ))}
              </ul>
              {/* Button */}
              <div className="mt-8 self-start max-w-2xl">
                <div className="w-full">
                  <div className="mb-5 text-sm">
                    <span className="text-gray-700 font-bold italic">
                      Any form of malpractice detected during the interview,
                      such as the use of unauthorized electronic devices or
                      excessive movement, may result in the immediate
                      termination of the interview.
                    </span>
                  </div>
                  <div className="flex justify-end">
                    <Button
                      variant="contained"
                      size="large"
                      className="!bg-mainGreen text-white px-8 py-3 rounded-full"
                      onClick={closeModal}
                    >
                      {isModelLoading
                        ? "Getting started..."
                        : "Agree & Continue"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {isInterviewEnded.isEnded && (
        <EndInterviewPopup
          reason={isInterviewEnded.reason}
          isSaving={isInterviewEnded.isSaving}
        />
      )}
    </div>
  );
};

export default InterviewPanel;
