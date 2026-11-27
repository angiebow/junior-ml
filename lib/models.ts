// The kids' models. Every model maps to an endpoint on the Hugging Face Space
// https://huggingface.co/spaces/angiebow/ml-theme-projects
// Field order MUST match the "features" order in that Space's models/<id>/meta.json.

export type Choice = { value: number; label: string };

export type Field = {
  key: string;
  label: string;
  hint: string;
  type?: "number" | "text"; // defaults to "number"
  min?: number;
  max?: number;
  defaultValue: number | string;
  choices?: Choice[];
};

// Whatever the Space sends back. Each model reads only the parts it needs.
export type Result = {
  prediction?: string | number;
  confidence?: Record<string, number>;
  calories?: number;
  group_name?: string;
  similar_foods?: string[];
  error?: string;
};

export type Description = {
  emoji: string;
  headline: string;
  detail: string;
  facts?: string[];
};

export type Model = {
  id: string;
  title: string;
  emoji: string;
  blurb: string;
  color: "sun" | "sky" | "pink" | "mint";
  endpoint?: string; // Gradio API name on the Space; undefined = coming soon
  fields?: Field[];
  describe?: (result: Result) => Description;
};

const MAX_TEXT_LENGTH = 500;

const heart: Model = {
  id: "heart-disease",
  title: "Heart Disease",
  emoji: "❤️",
  blurb: "Type in six clues about a person and the computer guesses if their heart might need a check-up.",
  color: "pink",
  endpoint: "heart_disease",
  fields: [
    {
      key: "age",
      label: "Age (years)",
      hint: "How old is the person?",
      min: 1,
      max: 120,
      defaultValue: 55,
    },
    {
      key: "is_male",
      label: "Male or female?",
      hint: "Pick one.",
      defaultValue: 1,
      choices: [
        { value: 1, label: "Male" },
        { value: 0, label: "Female" },
      ],
    },
    {
      key: "resting_blood_pressure",
      label: "Resting blood pressure",
      hint: "The top number when the doctor squeezes the arm cuff. Around 120 is common.",
      min: 50,
      max: 250,
      defaultValue: 140,
    },
    {
      key: "cholesterol",
      label: "Cholesterol",
      hint: "A number from a blood test. Often between 100 and 300.",
      min: 50,
      max: 700,
      defaultValue: 260,
    },
    {
      key: "max_heart_rate",
      label: "Fastest heartbeat",
      hint: "The most heartbeats per minute during exercise.",
      min: 40,
      max: 250,
      defaultValue: 120,
    },
    {
      key: "chest_pain_when_exercising",
      label: "Chest pain when exercising?",
      hint: "Does the person feel chest pain when they run or play hard?",
      defaultValue: 1,
      choices: [
        { value: 1, label: "Yes" },
        { value: 0, label: "No" },
      ],
    },
  ],
  describe: (result) =>
    result.prediction === "Yes"
      ? {
          emoji: "💛",
          headline: "The model thinks this heart might need a check-up.",
          detail: "Only a real doctor can tell for sure. This is just for learning!",
        }
      : {
          emoji: "💚",
          headline: "The model thinks this heart looks healthy!",
          detail: "The model is pretty sure, but only a real doctor can tell for sure.",
        },
};

const airQuality: Model = {
  id: "jakarta-air-quality",
  title: "Jakarta Air Quality",
  emoji: "🌬️",
  blurb: "Give the model five air clues from Jakarta and it guesses if it is safe to play outside.",
  color: "sky",
  endpoint: "jakarta_air_quality",
  fields: [
    { key: "pm10", label: "PM10", hint: "Tiny dust particles in the air.", min: 0, max: 1000, defaultValue: 57 },
    { key: "so2", label: "SO2", hint: "A gas from smoke and factories.", min: 0, max: 1000, defaultValue: 18 },
    { key: "co", label: "CO", hint: "A gas from car exhaust.", min: 0, max: 1000, defaultValue: 18 },
    { key: "o3", label: "O3 (ozone)", hint: "Ozone, which is made when sunlight mixes with pollution.", min: 0, max: 1000, defaultValue: 71 },
    { key: "no2", label: "NO2", hint: "A gas from cars and motorbikes.", min: 0, max: 1000, defaultValue: 12 },
  ],
  describe: (result) =>
    result.prediction === "Yes"
      ? {
          emoji: "🌤️",
          headline: "The model says it is safe to play outside!",
          detail: "Air can change fast, so the model may be wrong. Ask a grown-up if you are not sure.",
        }
      : {
          emoji: "😷",
          headline: "The model says it is better to stay inside today.",
          detail: "Ask a grown-up about the air before you go out to play.",
        },
};

const nutrition: Model = {
  id: "indonesian-nutrition",
  title: "Indonesian Nutrition",
  emoji: "🍎",
  blurb: "Tell the model how much protein, fat and carbs a food has, and it guesses its calories and group.",
  color: "mint",
  endpoint: "indonesian_nutrition",
  fields: [
    { key: "protein_g", label: "Protein (grams)", hint: "Per 100 grams of food.", min: 0, max: 100, defaultValue: 6 },
    { key: "fat_g", label: "Fat (grams)", hint: "Per 100 grams of food.", min: 0, max: 100, defaultValue: 12 },
    { key: "carbs_g", label: "Carbs (grams)", hint: "Per 100 grams of food.", min: 0, max: 100, defaultValue: 40 },
  ],
  describe: (result) => ({
    emoji: "🍽️",
    headline: `The model says this food is in the group "${result.group_name ?? "unknown"}".`,
    detail: `It guesses about ${Math.round(result.calories ?? 0)} calories for 100 grams.`,
    facts: result.similar_foods?.length
      ? [`Foods like this: ${result.similar_foods.slice(0, 5).join(", ")}`]
      : undefined,
  }),
};

const language: Model = {
  id: "language-detection",
  title: "Language Detection",
  emoji: "🌐",
  blurb: "Type a sentence in any of 17 languages and the computer guesses which language it is.",
  color: "sun",
  endpoint: "language_detection",
  fields: [
    {
      key: "sentence",
      label: "Sentence",
      hint: "Type a sentence. Try French, German or Tamil!",
      type: "text",
      defaultValue: "Bonjour, comment allez-vous aujourd'hui ?",
    },
  ],
  describe: (result) => ({
    emoji: "🗣️",
    headline: `The model thinks this sentence is in ${result.prediction}!`,
    detail: "It looked at the letter patterns to make its guess.",
  }),
};

const student: Model = {
  id: "student-performance",
  title: "Student Performance",
  emoji: "🏆",
  blurb: "Tell the model about a student's study habits and it guesses their final score.",
  color: "pink",
  endpoint: "student_performance",
  fields: [
    { key: "hours_studied", label: "Hours studied", hint: "How many hours did they study?", min: 0, max: 24, defaultValue: 5 },
    { key: "previous_score", label: "Previous score", hint: "Their score the last time, from 0 to 100.", min: 0, max: 100, defaultValue: 70 },
    {
      key: "joins_extracurricular",
      label: "Joins clubs or sports?",
      hint: "Clubs, sports or other activities after school.",
      defaultValue: 1,
      choices: [
        { value: 1, label: "Yes" },
        { value: 0, label: "No" },
      ],
    },
    { key: "sleep_hours", label: "Hours of sleep", hint: "How long did they sleep last night?", min: 0, max: 24, defaultValue: 7 },
    { key: "practice_papers_done", label: "Practice papers done", hint: "How many practice tests did they do?", min: 0, max: 50, defaultValue: 3 },
  ],
  describe: (result) => {
    const score = typeof result.prediction === "number" ? result.prediction : Number(result.prediction);
    return {
      emoji: "🏅",
      headline: `The model guesses a final score of about ${score.toFixed(1)}!`,
      detail: "The guess is usually off by about 1.6 points.",
    };
  },
};

export const MODELS: Model[] = [heart, airQuality, nutrition, language, student];

export function getModel(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}

export function isLive(model: Model): boolean {
  return Boolean(model.endpoint && model.fields);
}

// Turns the form's text boxes into the values the Space expects, in field order.
export function toPayload(model: Model, values: string[]): unknown[] {
  return (model.fields ?? []).map((field, i) =>
    field.type === "text" ? values[i].trim() : Number(values[i]),
  );
}

// Returns an error message, or null when every value is allowed for the model.
export function validateValues(model: Model, values: unknown): string | null {
  if (!model.fields) return "That model is not ready yet.";
  if (!Array.isArray(values) || values.length !== model.fields.length) {
    return "Please fill in every box.";
  }
  for (let i = 0; i < model.fields.length; i++) {
    const field = model.fields[i];
    const value = values[i];

    if (field.type === "text") {
      if (typeof value !== "string" || value.trim() === "") {
        return `"${field.label}" needs some words.`;
      }
      if (value.length > MAX_TEXT_LENGTH) {
        return `"${field.label}" must be at most ${MAX_TEXT_LENGTH} letters.`;
      }
      continue;
    }

    if (typeof value !== "number" || !Number.isFinite(value)) {
      return `"${field.label}" needs a number.`;
    }
    if (field.choices && !field.choices.some((c) => c.value === value)) {
      return `"${field.label}" has an answer that is not allowed.`;
    }
    if (field.min !== undefined && value < field.min) {
      return `"${field.label}" must be at least ${field.min}.`;
    }
    if (field.max !== undefined && value > field.max) {
      return `"${field.label}" must be at most ${field.max}.`;
    }
  }
  return null;
}
