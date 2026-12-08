import config from "../config/config.js";

export const DIFFICULTY_LEVELS = ["easy", "medium", "hard"];

export const QUESTION_TYPES = {
  mcq: "MCQ",
  truefalse: "True/False",
  shortanswer: "Short Answer",
  longanswer: "Long Answer",
};

export const QUESTION_TYPE_ALIASES = {
  mcqs: "mcq",
  multiplechoice: "mcq",
  multiplechoicequestion: "mcq",
  multiplechoicequestions: "mcq",
  trueorfalse: "truefalse",
  shortanswers: "shortanswer",
  shortanswerquestion: "shortanswer",
  longanswers: "longanswer",
  longanswerquestion: "longanswer",
};

export const LANGUAGE_MAP = {
  english: "English",
  hindi: "Hindi",
  tamil: "Tamil",
  telugu: "Telugu",
  kannada: "Kannada",
  malayalam: "Malayalam",
};

export function normalizeKey(value) {
  return (value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function resolveQuestionTypes(values) {
  const keys = new Set();
  for (const value of values || []) {
    let key = normalizeKey(value);
    key = QUESTION_TYPE_ALIASES[key] || key;
    if (key === "fillintheblanks") {
      throw new Error("Fill in the blanks questions are not supported.");
    }
    if (!QUESTION_TYPES[key]) {
      throw new Error(`Invalid question type '${value}'. Allowed: ${Object.values(QUESTION_TYPES).join(", ")}.`);
    }
    keys.add(key);
  }
  return Object.keys(QUESTION_TYPES).filter((k) => keys.has(k));
}

export function resolveDifficultyLevels(values) {
  const levels = new Set();
  for (const value of values || []) {
    const level = normalizeKey(value);
    if (!DIFFICULTY_LEVELS.includes(level)) {
      throw new Error(`Invalid difficulty level '${value}'. Allowed: Easy, Medium, Hard.`);
    }
    levels.add(level);
  }
  return DIFFICULTY_LEVELS.filter((l) => levels.has(l));
}

export function resolveLanguage(value) {
  const lang = LANGUAGE_MAP[(value || "").trim().toLowerCase()];
  if (!lang) {
    throw new Error(`Invalid language. Allowed: ${Object.values(LANGUAGE_MAP).join(", ")}.`);
  }
  return lang;
}

export function summaryBulletTarget(context) {
  return Math.max(10, Math.min(80, Math.floor((context || "").length / 300)));
}

export function cleanSummary(rawSummary) {
  const topics = [];
  if (!Array.isArray(rawSummary)) return topics;

  for (const item of rawSummary) {
    if (item && typeof item === "object") {
      const title = String(item.topic || "").trim() || "General";
      let points = item.points || [];
      if (typeof points === "string") points = [points];
      const cleaned = points
        .map((p) => String(p).trim().replace(/^[-•*]\s*/, ""))
        .filter(Boolean);
      if (cleaned.length > 0) {
        topics.push({ topic: title, points: cleaned });
      }
    } else if (typeof item === "string" && item.trim()) {
      topics.push({ topic: "General", points: [item.trim()] });
    }
  }
  return topics;
}

export function formatMcqOptions(options, correctAnswer, numChoices = 4) {
  const letters = ["A", "B", "C", "D", "E", "F"];
  if (!Array.isArray(options) || options.length < numChoices) {
    throw new Error("MCQ has fewer options than requested");
  }
  const sliced = options.slice(0, numChoices);
  const optionMap = {};
  sliced.forEach((opt, idx) => {
    optionMap[letters[idx]] = String(opt);
  });

  const ans = String(correctAnswer || "").trim().toLowerCase();
  let correctLetter = null;

  for (const [letter, opt] of Object.entries(optionMap)) {
    if (opt.trim().toLowerCase() === ans) {
      correctLetter = letter;
      break;
    }
  }

  if (!correctLetter && optionMap[ans.toUpperCase()]) {
    correctLetter = ans.toUpperCase();
  }

  if (!correctLetter) {
    throw new Error("MCQ correct answer is not one of the options");
  }

  return { options: optionMap, correct_answer: correctLetter };
}

export function formatQuestions(aiQuestions, typeKey, language, numChoices = 4) {
  const formatted = [];
  for (const item of aiQuestions) {
    const question = String(item.question || "").trim();
    if (!question) throw new Error("empty question");

    if (typeKey === "mcq") {
      const { options, correct_answer } = formatMcqOptions(
        item.options,
        item.correct_answer,
        numChoices
      );
      formatted.push({ question, options, correct_answer });
    } else if (typeKey === "truefalse") {
      let answer = item.answer;
      if (typeof answer === "string") {
        answer = answer.trim().toLowerCase() === "true";
      }
      formatted.push({ question, answer: Boolean(answer) });
    } else {
      const sampleAnswer = String(item.sample_answer || "").trim();
      if (!sampleAnswer) throw new Error("missing sample answer");
      formatted.push({ question, sample_answer: sampleAnswer });
    }
  }
  return formatted;
}

export function buildCombinedPrompt({
  numQuestions,
  numChoices,
  language,
  context,
  summaryBullets,
}) {
  const n = numQuestions;
  const formats = {
    mcq: `{"no": <1..${n}>, "question": "", "options": [exactly ${numChoices} short strings], "correct_answer": "<copy of the correct option text>"}`,
    truefalse: `{"no": <1..${n}>, "question": "<a statement>", "answer": true or false}`,
    shortanswer: `{"no": <1..${n}>, "question": "", "sample_answer": "<ONE sentence>"}`,
    longanswer: `{"no": <1..${n}>, "question": "", "sample_answer": "<3-4 sentences>"}`,
  };

  const typeLines = [];
  const listLines = [];

  for (const [key, name] of Object.entries(QUESTION_TYPES)) {
    typeLines.push(`- "${key}" (${name}): item format ${formats[key]}`);
    for (const level of DIFFICULTY_LEVELS) {
      listLines.push(`  "${key}" / "${level}"`);
    }
  }

  const typesBlock = typeLines.join("\n");
  const listsBlock = listLines.join("\n");
  const totalLists = listLines.length;

  return `
Write exam questions ONLY from the CONTEXT at the bottom.

QUANTITY (most important rule):
- There are ${totalLists} lists to produce, one for each type/level pair below.
- EVERY list must contain EXACTLY ${n} items. Not ${n - 1}, not ${n + 1}: exactly ${n}.
- Number the items with the field "no": 1, 2, 3, ... ${n}. Each list MUST end with an item whose "no" is ${n}.
- Never stop early, never skip a list, never shorten a list because the output is long.
- Write each item briefly so that all ${totalLists} lists fit.

LISTS TO PRODUCE:
${listsBlock}

STUDY SUMMARY (key "summary") - write it AFTER all the question lists, as the LAST key of the JSON:
- Write study notes in BULLET POINTS so that a person can read ONLY these notes, learn the material,
  prepare, and then take a test made of the questions you just wrote.
- MATCH THE QUESTIONS: every fact, definition, term, name, number or idea that is needed to answer ANY of the
  questions above (including the correct options and the sample answers) MUST appear in the summary.
- Also include the other important topics in the context, so the notes are useful for studying the whole material.
- Group the bullets by topic: "summary" is a list of [{"topic": "<short topic title>", "points": ["<bullet>", ...]}].
- Each bullet = one clear, complete, factual sentence (key facts, definitions, formulas, dates, names, steps, examples).
- Do NOT write questions or quiz answers in the summary; write the knowledge itself, not "Q: ... A: ...".
- Write AT LEAST ${summaryBullets} bullets in total. Write MORE if that is needed to cover all the questions.

TYPES AND ITEM FORMAT:
${typesBlock}

DIFFICULTY:
- "easy": direct recall of a fact stated in the context
- "medium": understanding or applying an idea from the context
- "hard": analysis, comparison or reasoning based on the context
All ${n} items of a list must clearly match that list's difficulty. All questions across all lists must be different from each other.

LANGUAGE:
- ALL questions, options and answers MUST be written ONLY in ${language}.
- Even if the context is in another language, understand it first, then write in ${language}.
- Do NOT mix languages.

OUTPUT FORMAT:
Return ONE JSON object and nothing else (no markdown, no explanation), shaped exactly like:
{"<type_key>": {"easy": [items], "medium": [items], "hard": [items]}, ..., "summary": [{"topic": "", "points": [""]}]}
using exactly the type keys and level names listed above, with the "summary" key written LAST.

CONTEXT:
${context}
`;
}

export async function callOpenAI(prompt, apiKey = config.OPENAI_API_KEY, model = "gpt-4o-mini") {
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "system",
          content:
            "You are an exam question writer. You always output exactly the number of items requested, never fewer, and you reply with one valid JSON object only.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(`OpenAI error (${response.status}): ${errorBody}`);
  }

  return response.json();
}

export async function generateAllInOne({
  numQuestions,
  numChoices = 4,
  language = "English",
  context,
}) {
  const ok = {};
  const failed = {};

  const allSets = [];
  for (const key of Object.keys(QUESTION_TYPES)) {
    for (const level of DIFFICULTY_LEVELS) {
      allSets.push([key, level]);
    }
  }

  let data;
  try {
    const prompt = buildCombinedPrompt({
      numQuestions,
      numChoices,
      language,
      context,
      summaryBullets: summaryBulletTarget(context),
    });

    const completion = await callOpenAI(prompt);
    const content = completion.choices?.[0]?.message?.content || "{}";
    const cleaned = content.replace(/^```json|```$/gm, "").trim();
    data = JSON.parse(cleaned);
  } catch (error) {
    for (const [key, level] of allSets) {
      failed[`${key}_${level}`] = `OpenAI request failed: ${error.message}`;
    }
    return { ok, failed, summary: [] };
  }

  const summary = cleanSummary(data.summary);

  for (const [key, level] of allSets) {
    const group = data[key];
    const items = group && typeof group === "object" ? group[level] : null;

    if (!Array.isArray(items)) {
      failed[`${key}_${level}`] = "missing in AI response";
    } else if (items.length < numQuestions) {
      failed[`${key}_${level}`] = `AI returned only ${items.length} questions, expected ${numQuestions}`;
    } else {
      try {
        ok[`${key}_${level}`] = formatQuestions(
          items.slice(0, numQuestions),
          key,
          language,
          numChoices
        );
      } catch (err) {
        failed[`${key}_${level}`] = err.message || "invalid question format";
      }
    }
  }

  return { ok, failed, summary };
}

export default {
  DIFFICULTY_LEVELS,
  QUESTION_TYPES,
  resolveQuestionTypes,
  resolveDifficultyLevels,
  resolveLanguage,
  buildCombinedPrompt,
  callOpenAI,
  generateAllInOne,
};
