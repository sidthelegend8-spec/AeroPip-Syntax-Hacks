// What people can choose in the report and feedback forms. Used by the forms and by the server that checks them.

export const NOTE_LIMIT = 500;

const OTHER = { id: "other", label: "Something else", needsNote: true };

export const REPORT_FORMS = {
  question: {
    title: "What's wrong with this question?",
    reasons: [
      { id: "wrong-answer", label: "The answer seems wrong" },
      { id: "confusing", label: "It's confusing" },
      { id: "typo", label: "Typo" },
      { id: "broken", label: "Picture or button broken" },
      OTHER,
    ],
  },
  bug: {
    title: "What went wrong?",
    reasons: [
      { id: "broken", label: "Something didn't work" },
      { id: "looks-wrong", label: "It looks wrong on my screen" },
      { id: "wrong-info", label: "The information seems wrong" },
      { id: "typo", label: "Typo" },
      OTHER,
    ],
  },
  idea: {
    title: "What would you like to tell us?",
    reasons: [
      { id: "topic", label: "Add a lesson or topic", needsNote: true },
      { id: "feature", label: "Add a lab or feature", needsNote: true },
      { id: "easier", label: "Make something easier", needsNote: true },
      { id: "like", label: "I like this" },
      OTHER,
    ],
  },
};
