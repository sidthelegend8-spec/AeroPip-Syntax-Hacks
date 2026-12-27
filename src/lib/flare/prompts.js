// What the language model is asked. It helps with studying only. It is never given a question about flying, because in our
// own test (README.md, "Flare") every small model got flying facts wrong, even with the right lesson text in front of it.

/** Study habits and word meanings, from the model's own knowledge. */
export const studyMessages = (question) => [
  { role: "system", content: "You help students with study habits and the meaning of everyday words. Answer in at most 4 short sentences. Do not talk about flying, medicine, law or money." },
  { role: "user", content: question },
];
