import { configureStore } from "@reduxjs/toolkit";
import mediaReducer from "../Slices/media";
import questionsAnswersAndInterviewInfoReducer from "../Slices/questionsAnswersAndInterviewInfo";
import authReducer from "../Slices/auth";
import interviewReducer from "../Slices/interviews";

export const store = configureStore({
  reducer: {
    media: mediaReducer,
    questionsAnswersAndInterviewInfo: questionsAnswersAndInterviewInfoReducer,
    auth: authReducer,
    interviews: interviewReducer,
  },
});
