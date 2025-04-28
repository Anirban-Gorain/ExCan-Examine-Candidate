import axios from "axios";

export const evaluateAnswers = async (questionsAndAnswersString) => {
  try {
    const response = await axios.post(
      "https://api.mistral.ai/v1/chat/completions",
      {
        model: "mistral-tiny",
        messages: [
          {
            role: "system",
            content:
              "You are an interview evaluator. Analyze each question and answer pair. For each, give marks out of 10, be very strict with marks, suggest a model answer, and give feedback for improvement. Respond ONLY in a strict JSON array format as explained.",
          },
          {
            role: "user",
            content: `
                Here are the questions and answers:

                ${questionsAndAnswersString}

                Format your response like this:

                [
                {
                    "question": "Question text here",
                    "answer": "User's answer text here",
                    "marks": 0-10,
                    "suggestedAnswer": "Best possible answer here",
                    "feedback": "Feedback to improve the answer"
                },
                ...
                ]

                Only send valid JSON. Do not explain anything outside the array.
            `,
          },
        ],
        temperature: 0.2,
      },
      {
        headers: {
          Authorization: "Bearer Z660GkJcrxyFJBT8uGV8jqLqZExMzk5g",
          "Content-Type": "application/json",
        },
      }
    );

    const jsonString = response.data.choices[0].message.content;
    const parsedData = JSON.parse(jsonString);

    return parsedData;
  } catch (error) {
    console.error(
      "Error while evaluating answers:",
      error.response?.data || error.message
    );

    throw error;
  }
};
