import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { toFile } from "openai";

const router: IRouter = Router();

const CLINICAL_GUIDELINES = [
  "Chest pain with left arm radiation, diaphoresis, and dyspnoea in a patient over 40 with diabetes or hypertension is a red flag for acute coronary syndrome. Immediate ECG and troponin are required.",
  "Sudden severe headache described as worst of life may indicate subarachnoid haemorrhage. CT head without contrast is first-line investigation.",
  "Fever above 38.5°C with neck stiffness, photophobia, and rash may indicate bacterial meningitis. This is a medical emergency.",
  "Unilateral leg swelling with pain and redness in a patient post-surgery or on long travel may indicate deep vein thrombosis. D-dimer and doppler ultrasound are indicated.",
  "Shortness of breath with pleuritic chest pain and recent immobility may indicate pulmonary embolism. CT pulmonary angiography is the gold standard.",
  "Abdominal pain in the right iliac fossa with rebound tenderness, fever, and raised WBC may indicate appendicitis. Ultrasound or CT abdomen is indicated.",
  "A rash that is red, itchy, and spreading with known allergen exposure may indicate urticaria or anaphylaxis. Check for throat swelling or hypotension.",
  "Persistent cough for more than 3 weeks with haemoptysis and weight loss in a smoker may indicate lung malignancy or tuberculosis.",
  "Dysuria, frequency, and suprapubic pain in women is most commonly a urinary tract infection. Urine dipstick and culture are first-line.",
  "Joint pain, morning stiffness lasting more than 1 hour, and symmetrical small joint involvement may suggest rheumatoid arthritis.",
];

function getRelevantGuidelines(symptomText: string): string[] {
  const lower = symptomText.toLowerCase();
  const keywords: Record<string, number> = {};

  const terms = [
    ["chest pain", "chest", "radiation", "arm", "diaphoresis", "dyspnoea", "coronary", "ecg", "troponin"],
    ["headache", "thunderclap", "worst", "subarachnoid", "ct head"],
    ["fever", "neck stiff", "photophobia", "meningitis", "rash", "rash"],
    ["leg swelling", "dvt", "thrombosis", "doppler", "swelling", "deep vein"],
    ["shortness of breath", "pleuritic", "pulmonary embolism", "pe", "immobility"],
    ["abdominal pain", "appendicitis", "right iliac", "rebound", "wbc"],
    ["rash", "itchy", "urticaria", "anaphylaxis", "allergy", "allergen", "throat"],
    ["cough", "haemoptysis", "weight loss", "smoker", "tuberculosis", "lung"],
    ["dysuria", "frequency", "suprapubic", "uti", "urinary"],
    ["joint pain", "stiffness", "morning", "rheumatoid", "arthritis"],
  ];

  for (let i = 0; i < terms.length; i++) {
    let score = 0;
    for (const term of terms[i]) {
      if (lower.includes(term)) score++;
    }
    keywords[i] = score;
  }

  const sorted = Object.entries(keywords)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .filter(([, score]) => score > 0)
    .map(([idx]) => CLINICAL_GUIDELINES[parseInt(idx)]);

  return sorted.length > 0 ? sorted : CLINICAL_GUIDELINES.slice(0, 2);
}

const TRIAGE_SYSTEM_PROMPT = `You are a clinical pre-consultation triage assistant. You help doctors by analysing patient symptoms and generating structured clinical summaries. You do NOT diagnose — you summarise and suggest differentials based on evidence.

Given the patient's symptoms (from voice, text, and/or image), and relevant clinical guidelines, return a JSON object ONLY — no preamble, no markdown, no explanation.

The JSON must follow this exact schema:
{
  "chief_complaint": "string — plain English summary of why patient is here",
  "duration": "string — how long symptoms present",
  "severity": integer 1-10,
  "red_flags": ["list of red flag symptoms as strings, empty array if none"],
  "symptom_tags": ["short symptom keyword strings"],
  "image_observation": "string or null — what was visually observed in uploaded image",
  "differentials": [
    {"rank": 1, "condition": "string", "rationale": "string — 1 sentence why", "confidence": integer 0-100},
    {"rank": 2, "condition": "string", "rationale": "string", "confidence": integer 0-100},
    {"rank": 3, "condition": "string", "rationale": "string", "confidence": integer 0-100}
  ],
  "investigations": ["list of suggested tests/investigations"],
  "disclaimer": "Clinical decision support only. Must be verified by a licensed physician."
}`;

type PatientStatus = "pending" | "reviewed" | "escalated";

interface QueuePatient {
  id: string;
  label: string;
  complaint: string;
  time: string;
  status: PatientStatus;
  report?: Record<string, unknown>;
}

const patientQueue: QueuePatient[] = [
  { id: "P001", label: "Patient #1 · 54M", complaint: "Chest pain", time: "09:42 AM", status: "pending" },
  { id: "P002", label: "Patient #2 · 28F", complaint: "Severe headache", time: "09:55 AM", status: "pending" },
  { id: "P003", label: "Patient #3 · 67M", complaint: "Shortness of breath", time: "10:08 AM", status: "reviewed" },
  { id: "P004", label: "Patient #4 · 19F", complaint: "Rash on arms", time: "10:21 AM", status: "pending" },
  { id: "P005", label: "Patient #5 · 45M", complaint: "Abdominal pain", time: "10:33 AM", status: "escalated" },
];

router.get("/patients", (_req, res) => {
  res.json(patientQueue);
});

router.patch("/patients/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status: PatientStatus };
  const patient = patientQueue.find((p) => p.id === id);
  if (!patient) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }
  patient.status = status;
  res.json(patient);
});

router.post("/transcribe", async (req, res) => {
  try {
    const { audio_base64, mime_type } = req.body as { audio_base64: string; mime_type?: string };

    if (!audio_base64) {
      res.status(400).json({ error: "audio_base64 is required" });
      return;
    }

    const audioBuffer = Buffer.from(audio_base64, "base64");
    const ext = mime_type?.includes("webm") ? "webm" : mime_type?.includes("mp4") ? "mp4" : "wav";
    const file = await toFile(audioBuffer, `audio.${ext}`, { type: mime_type || "audio/webm" });

    const response = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      response_format: "json",
    });

    res.json({ transcript: response.text });
  } catch (err) {
    req.log.error({ err }, "Transcription failed");
    res.status(500).json({ error: "Transcription failed" });
  }
});

router.post("/vision", async (req, res) => {
  try {
    const { image_base64, mime_type } = req.body as { image_base64: string; mime_type?: string };

    if (!image_base64) {
      res.status(400).json({ error: "image_base64 is required" });
      return;
    }

    const mimeType = mime_type || "image/jpeg";
    const dataUrl = `data:${mimeType};base64,${image_base64}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      max_completion_tokens: 300,
      messages: [
        {
          role: "system",
          content:
            "You are a clinical image observer. Describe ONLY what you visually observe that could be medically relevant — rash characteristics, swelling, skin colour changes, eye redness, wound appearance. Do not diagnose. Be concise — 2 to 3 sentences maximum. If the image is not medically relevant, say so.",
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: dataUrl },
            },
          ],
        },
      ],
    });

    const observation = response.choices[0]?.message?.content ?? "No observation available.";
    res.json({ observation });
  } catch (err) {
    req.log.error({ err }, "Vision analysis failed");
    res.status(500).json({ error: "Vision analysis failed" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { text_input, audio_base64, image_base64, age, gender, known_conditions } = req.body as {
      text_input?: string;
      audio_base64?: string;
      image_base64?: string;
      age?: string;
      gender?: string;
      known_conditions?: string;
    };

    let transcript = "";
    let imageObservation: string | null = null;

    if (audio_base64) {
      try {
        const audioBuffer = Buffer.from(audio_base64, "base64");
        const file = await toFile(audioBuffer, "audio.webm", { type: "audio/webm" });
        const transcribeResult = await openai.audio.transcriptions.create({
          file,
          model: "whisper-1",
          response_format: "json",
        });
        transcript = transcribeResult.text;
      } catch (e) {
        req.log.warn({ e }, "Audio transcription failed in triage, continuing without it");
      }
    }

    if (image_base64) {
      try {
        const dataUrl = `data:image/jpeg;base64,${image_base64}`;
        const visionResult = await openai.chat.completions.create({
          model: "gpt-4o",
          max_completion_tokens: 300,
          messages: [
            {
              role: "system",
              content:
                "You are a clinical image observer. Describe ONLY what you visually observe that could be medically relevant — rash characteristics, swelling, skin colour changes, eye redness, wound appearance. Do not diagnose. Be concise — 2 to 3 sentences maximum. If the image is not medically relevant, say so.",
            },
            {
              role: "user",
              content: [{ type: "image_url", image_url: { url: dataUrl } }],
            },
          ],
        });
        imageObservation = visionResult.choices[0]?.message?.content ?? null;
      } catch (e) {
        req.log.warn({ e }, "Vision analysis failed in triage, continuing without it");
      }
    }

    const combinedText = [transcript, text_input].filter(Boolean).join(" ").trim();

    if (!combinedText && !imageObservation) {
      res.status(400).json({ error: "At least one of text_input, audio_base64, or image_base64 is required" });
      return;
    }

    const relevantGuidelines = getRelevantGuidelines(combinedText);
    const ragContext = relevantGuidelines.join("\n\n");

    const userPrompt = `Clinical guidelines relevant to this case:
${ragContext}

Patient details:
Age: ${age || "Not specified"}, Gender: ${gender || "Not specified"}, Known conditions: ${known_conditions || "None"}

Symptom input (combined from all modalities):
${combinedText || "No text symptoms provided."}

Image observation (if any):
${imageObservation || "No image provided."}

Return JSON only.`;

    let reportJson: Record<string, unknown> | null = null;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const llmResponse = await openai.chat.completions.create({
          model: "gpt-4o",
          temperature: 0.2,
          max_completion_tokens: 2000,
          messages: [
            { role: "system", content: TRIAGE_SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
        });

        const raw = llmResponse.choices[0]?.message?.content ?? "";
        const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
        reportJson = JSON.parse(cleaned);
        break;
      } catch (parseErr) {
        req.log.warn({ parseErr, attempt }, "LLM JSON parse failed, retrying");
        if (attempt === 1) throw parseErr;
      }
    }

    if (!reportJson) {
      res.status(500).json({ error: "Failed to generate triage report" });
      return;
    }

    const report = {
      ...reportJson,
      patient_age: age ?? null,
      patient_gender: gender ?? null,
      known_conditions: known_conditions ?? null,
    };

    const patientNumber = patientQueue.length + 1;
    const patientId = `P${String(patientNumber).padStart(3, "0")}`;
    const genderCode = gender === "male" ? "M" : gender === "female" ? "F" : "U";
    const ageLabel = age ? `${age}${genderCode}` : genderCode;
    const now = new Date();
    const timeLabel = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    const chiefComplaint = (reportJson.chief_complaint as string) ?? combinedText.slice(0, 40) ?? "New patient";

    patientQueue.push({
      id: patientId,
      label: `${patientId} · ${ageLabel}`,
      complaint: chiefComplaint.length > 50 ? chiefComplaint.slice(0, 47) + "..." : chiefComplaint,
      time: timeLabel,
      status: "pending",
      report,
    });

    res.json({ ...report, patient_id: patientId });
  } catch (err) {
    req.log.error({ err }, "Triage analysis failed");
    res.status(500).json({ error: "Triage analysis failed" });
  }
});

export default router;
