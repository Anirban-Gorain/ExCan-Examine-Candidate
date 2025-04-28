import { useEffect, useRef, useState } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

const movementThreshold = 50;
const prohibitedElectronicObjects = [
  "cell phone",
  "laptop",
  "tv",
  "remote",
  "keyboard",
  "mouse",
];

const useObjectDetection = (videoRef) => {
  const modelRef = useRef(null);
  const previousBoxRef = useRef(null);

  const [error, setError] = useState({
    hasError: false,
    errorMessage: "",
    errorObject: null,
  });

  const [warningCount, setWarningCount] = useState(0);
  const [personCount, setPersonCount] = useState(0);
  const [prohibitedObjectsDetected, setProhibitedObjectsDetected] = useState(
    []
  );

  // const [isPersonMovingTooMuch, setIsPersonMovingTooMuch] = useState(false);

  const isDetectionStarted = useRef(false);

  // Control flags
  const shouldDetectProhibitedObjects = useRef(true);
  const shouldCountPerson = useRef(true);
  const shouldDetectMovement = useRef(true);

  // Model loading state
  const [isModelLoading, setIsModelLoading] = useState(false);

  // Load model function
  const loadModel = async () => {
    setIsModelLoading(true);
    try {
      modelRef.current = await cocoSsd.load();
      setIsModelLoading(false);

      console.log("✅ Model loaded!");
    } catch (error) {
      console.error("❌ Error loading model:", error);
      setError({
        hasError: true,
        errorMessage: "Error loading the detection model.",
        errorObject: error,
      });
    }
  };

  // Start method
  const start = async () => {
    if (!videoRef.current) {
      setError({
        hasError: true,
        errorMessage: "Video reference is missing.",
        errorObject: null,
      });
      return false;
    }

    if (!modelRef.current) {
      console.log("⚡ Model not loaded yet. Loading now...");
      await loadModel();
    }

    if (!modelRef.current) {
      console.error("❌ Failed to load model. Cannot start detection.");
      return false;
    }

    if (isDetectionStarted.current) {
      console.log("🚀 Detection already started.");
      return true;
    }

    isDetectionStarted.current = true;
    console.log("✅ Detection started!");
    detectFrame();
    return true;
  };

  // Stop method
  const stop = () => {
    isDetectionStarted.current = false;
    console.log("🛑 Detection stopped!");
  };

  // Continuous detection
  const detectFrame = async () => {
    if (!videoRef.current || !modelRef.current || !isDetectionStarted.current) {
      console.log("⚠️ Missing video/model or detection stopped.");
      return;
    }

    try {
      const predictions = await modelRef.current.detect(videoRef.current);
      processPredictions(predictions);
    } catch (error) {
      console.error("❌ Error detecting objects:", error);
      setError({
        hasError: true,
        errorMessage: "Error detecting objects in the video frame.",
        errorObject: error,
      });
    }

    requestAnimationFrame(detectFrame);
  };

  // Process model predictions
  const processPredictions = (predictions) => {
    let detectedProhibited = [];
    let count = 0;
    let personBox = null;

    predictions.forEach((pred) => {
      if (pred.class === "person" && pred.score > 0.6) {
        count++;
        personBox = pred.bbox;
      }

      if (prohibitedElectronicObjects.includes(pred.class)) {
        detectedProhibited.push(pred.class);
      }
    });

    setPersonCount(count);

    if (shouldCountPerson.current && (count === 0 || count > 1)) {
      shouldCountPerson.current = false;
      setWarningCount((prev) => prev + 1);
      setTimeout(() => {
        shouldCountPerson.current = true;
      }, 3000);
    }

    if (
      shouldDetectProhibitedObjects.current &&
      detectedProhibited.length > 0
    ) {
      shouldDetectProhibitedObjects.current = false;
      setProhibitedObjectsDetected((prev) => [
        ...prev,
        ...new Set(detectedProhibited),
      ]);
      setWarningCount((prev) => prev + 1);

      setTimeout(() => {
        shouldDetectProhibitedObjects.current = true;
      }, 500);
    }

    // if (shouldDetectMovement.current && personBox) {
    //   const [x, y] = personBox;
    //   detectTooMuchMovement([x, y]);
    // }
  };

  // const detectTooMuchMovement = (currentBox) => {
  //   if (previousBoxRef.current && currentBox) {
  //     const dx = currentBox[0] - previousBoxRef.current[0];
  //     const dy = currentBox[1] - previousBoxRef.current[1];
  //     const distance = Math.sqrt(dx * dx + dy * dy);

  //     if (distance > movementThreshold) {
  //       shouldDetectMovement.current = false;
  //       setIsPersonMovingTooMuch(true);
  //       setWarningCount((prev) => prev + 1);

  //       setTimeout(() => {
  //         shouldDetectMovement.current = true;
  //         setIsPersonMovingTooMuch(false);
  //       }, 5000);
  //     }
  // }

  //   if (currentBox) {
  //     previousBoxRef.current = currentBox;
  //   }
  // };

  return [
    personCount,
    prohibitedObjectsDetected,
    warningCount,
    error,
    start,
    stop,
    isModelLoading,
  ];
};

export default useObjectDetection;
