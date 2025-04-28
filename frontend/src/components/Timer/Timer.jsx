import React, { useState, useEffect, forwardRef } from "react";
import { FaRegClock } from "react-icons/fa";

const Timer = forwardRef((_, ref) => {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const [time, setTime] = useState(0); // Example time in seconds

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prevTime) => prevTime + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [setTime]);

  ref.current = time;

  return (
    <span className="text-sm text-gray-500 flex items-center gap-1 w-full">
      <FaRegClock className="text-gray-500" /> Total time taken:{" "}
      {formatTime(time)}
    </span>
  );
});

export default Timer;
