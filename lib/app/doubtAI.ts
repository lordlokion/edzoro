/**
 * Deterministic "AI-assisted" explanation for the doubt centre.
 *
 * This is not a language model call — it is Edzoro's chapter knowledge base,
 * matched on the chapter and the words in the doubt. It gives students a
 * structured first explanation before their teacher replies.
 */

const CHAPTER_NOTES: Record<string, { idea: string; steps: string[]; mistake: string }> = {
  "Linear Equations": {
    idea: "A linear equation is a balance. Both sides must stay equal, so every operation is done to both sides.",
    steps: [
      "Simplify each side first (expand brackets, collect like terms).",
      "Move variable terms to one side and numbers to the other by adding or subtracting the same amount on both sides.",
      "Divide by the coefficient of the variable.",
      "Substitute your answer back into the original equation to check it.",
    ],
    mistake: "The most common slip is changing the sign of a term but forgetting to change the sign on the other side.",
  },
  "Ratio & Proportion": {
    idea: "A ratio compares two quantities of the same kind. A proportion says two ratios are equal.",
    steps: [
      "Write the ratio in the order the question gives, then divide both parts by their HCF.",
      "For sharing problems, add the ratio parts to get the total number of parts.",
      "Divide the total by the number of parts to find one part, then multiply.",
      "To test a proportion, cross-multiply: a/b = c/d only when a × d = b × c.",
    ],
    mistake: "Stopping at an equivalent ratio like 4 : 6 instead of reducing it fully to 2 : 3.",
  },
  Integers: {
    idea: "Integers are positive and negative whole numbers. The sign tells you direction; the number tells you size.",
    steps: [
      "For addition and subtraction, think of a number line: subtracting a negative moves right.",
      "For multiplication and division, multiply the sizes, then count the negatives.",
      "Two negatives give a positive; one negative gives a negative.",
      "Check by estimating: the answer should be close to the size of the numbers you started with.",
    ],
    mistake: "Dropping a negative sign in the last step — write the sign before the number every time.",
  },
  "Fractions & Decimals": {
    idea: "A fraction is a division. To add or subtract fractions they need the same denominator; to multiply you go straight across.",
    steps: [
      "Find the lowest common denominator before adding or subtracting.",
      "Multiply the numerator and denominator by the same number to rename a fraction.",
      "For division, flip the second fraction and multiply.",
      "Always simplify at the end and check whether the answer is sensible.",
    ],
    mistake: "Adding denominators directly (1/2 + 1/4 is not 2/6).",
  },
  "Algebraic Expressions": {
    idea: "An expression is a collection of terms. Only like terms — same variable and same power — can be combined.",
    steps: [
      "Identify the terms and their signs.",
      "Group like terms together (3x with 5x, numbers with numbers).",
      "Add or subtract the coefficients and keep the variable part unchanged.",
      "Write the simplified expression with the highest power first.",
    ],
    mistake: "Combining 3x and 3x² — they are not like terms because the powers differ.",
  },
  "Exponents & Powers": {
    idea: "An exponent counts repeated multiplication. The laws of exponents let you combine powers without expanding them.",
    steps: [
      "When multiplying powers with the same base, add the exponents.",
      "When dividing, subtract the exponents.",
      "For a power of a power, multiply the exponents.",
      "Anything (except 0) to the power 0 equals 1.",
    ],
    mistake: "Multiplying the exponents when you should add them (a² × a³ = a⁵, not a⁶).",
  },
  Geometry: {
    idea: "Angle facts come from straight lines, triangles and parallel lines. Sketch the figure and label what you know.",
    steps: [
      "Angles on a straight line add to 180°; angles around a point add to 360°.",
      "The angles inside a triangle add to 180°.",
      "Mark equal angles (vertically opposite, alternate, corresponding) on your sketch.",
      "Write the reason next to each step — marks are given for it.",
    ],
    mistake: "Using the triangle sum before checking whether the angles given are inside the triangle.",
  },
  Mensuration: {
    idea: "Mensuration is about measuring length, area and volume. Always check the units before substituting.",
    steps: [
      "Write the formula first.",
      "Convert all measurements to the same unit.",
      "Substitute carefully, keeping the order of operations.",
      "Write the answer with the correct square or cubic unit.",
    ],
    mistake: "Mixing cm and m in the same formula, or writing cm instead of cm².",
  },
  "Data Handling": {
    idea: "Data handling is about summarising information honestly: mean, median, mode and range each tell a different story.",
    steps: [
      "For the mean, add all values and divide by how many there are.",
      "For the median, sort the values first, then find the middle.",
      "The mode is the value that appears most often.",
      "The range is the largest value minus the smallest.",
    ],
    mistake: "Finding the median before sorting the data.",
  },
};

const GENERIC = {
  idea: "Break the problem into what you know, what you need, and the rule that connects them.",
  steps: [
    "Write down the given information and underline the quantity you must find.",
    "Choose the formula or rule that links them.",
    "Substitute one step at a time, keeping the working visible.",
    "Check the answer against the question — units, size and sign.",
  ],
  mistake: "Rushing the final step. Slow down where the answer is written.",
};

export function explainDoubt(chapter: string, topic: string, text: string): string {
  const key = Object.keys(CHAPTER_NOTES).find((c) => chapter.startsWith(c));
  const note = (key ? CHAPTER_NOTES[key] : GENERIC) ?? GENERIC;
  const focus = topic.trim() || chapter;

  return [
    `Here is how I would think about “${focus}”.`,
    "",
    note.idea,
    "",
    "A good method:",
    ...note.steps.map((step, i) => `${i + 1}. ${step}`),
    "",
    `Watch out: ${note.mistake}`,
    "",
    text.trim().length > 0
      ? `Apply that to your question — start by writing what is given, then take one step at a time. If you get stuck after the first two steps, send it to your mentor with your working and they will pick it up from there.`
      : `Try the first step on paper, then send it to your mentor with your working and they will pick it up from there.`,
    "",
    "This is an automated first explanation from the Edzoro chapter library — your teacher's reply is the final word.",
  ].join("\n");
}
