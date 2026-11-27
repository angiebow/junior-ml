# Final Project

A kids' Next.js app that plays with five machine learning models. They all run on one Hugging Face Space:
https://huggingface.co/spaces/angiebow/ml-theme-projects

| Model | Endpoint | What it guesses |
| --- | --- | --- |
| Heart Disease | `/heart_disease` | Whether a heart might need a check-up |
| Jakarta Air Quality | `/jakarta_air_quality` | Whether it is safe to play outside |
| Indonesian Nutrition | `/indonesian_nutrition` | Calories and food group |
| Language Detection | `/language_detection` | Which language a sentence is in |
| Student Performance | `/student_performance` | A final score |

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The API route `POST /api/predict` takes `{ "model": "<id>", "values": [...] }` and forwards the values to the Space's endpoint for that model. To use a different Space, set `HF_SPACE_API` (for example in `.env.local`).

For learning only. The heart model never replaces a real check-up with a doctor.
