// Validate the entire batch before the controller updates any answers.
function parseEvaluation(text, count) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Gemini returned invalid evaluation JSON");
  }
  if (!Array.isArray(data?.results) || data.results.length !== count) {
    throw new Error("Gemini returned an incomplete evaluation");
  }

  const results = new Array(count);
  let total = 0;
  for (const item of data.results) {
    const index = item?.questionIndex;
    if (!Number.isInteger(index) || index < 0 || index >= count || results[index]) {
      throw new Error("Invalid or duplicate question index");
    }
    const { score, feedback, idealAnswer } = item;
    if (!Number.isInteger(score) || score < 0 || score > 10) {
      throw new Error("Invalid question score");
    }
    if (typeof feedback !== "string" || !feedback.trim() ||
        typeof idealAnswer !== "string" || !idealAnswer.trim()) {
      throw new Error("Missing feedback or ideal answer");
    }
    total += score;
    results[index] = {
      questionIndex: index,
      score,
      feedback: feedback.trim(),
      idealAnswer: idealAnswer.trim(),
    };
  }
  return {
    results,
    overallScore: count ? Math.round(total * 10 / count) : 0,
    summary: typeof data.summary === "string" && data.summary.trim()
      ? data.summary.trim() : "Interview evaluation completed.",
  };
}

module.exports = { parseEvaluation };
