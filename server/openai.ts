import OpenAI from "openai";
import fs from "fs";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }
  
  console.log(`Using API key ending in: ...${process.env.OPENAI_API_KEY.slice(-4)}`);
  
  return new OpenAI({ 
    apiKey: process.env.OPENAI_API_KEY
  });
}

export async function transcribeVideo(audioFilePath: string): Promise<{ text: string, duration?: number }> {
  // Check if file exists
  if (!fs.existsSync(audioFilePath)) {
    throw new Error(`Video file not found: ${audioFilePath}`);
  }

  const openai = getOpenAIClient();
  const audioReadStream = fs.createReadStream(audioFilePath);

  const transcription = await openai.audio.transcriptions.create({
    file: audioReadStream,
    model: "whisper-1",
  });

  return {
    text: transcription.text,
    duration: transcription.duration || 0,
  };
}

export async function summarizeCreative(transcript: string): Promise<string> {
  const prompt = `Analyze this video transcript and provide a summary of creative themes, emotions, and call-to-actions. Focus on:
1. Main creative themes and messaging
2. Emotional tone and appeal
3. Call-to-actions present
4. Visual/audio elements mentioned
5. Target audience implications

Transcript: ${transcript}`;

  const openai = getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
  });

  return response.choices[0].message.content || "";
}

export async function generateInsights(brandBrief: string, creativeSummary: string): Promise<{
  audiences: any[];
  content: any[];
}> {
  const prompt = `Given the following BRAND_BRIEF and CREATIVE_SUMMARY, analyze and return top 8 audience archetypes and top 10 content profiles with relevance scores.

BRAND_BRIEF:
${brandBrief}

CREATIVE_SUMMARY:
${creativeSummary}

For each audience archetype, provide:
- name: descriptive name
- rationale: why this audience is relevant
- demographics: key demographic info
- matchLevel: "High Match", "Medium Match", or "Low Match"
- icon: font awesome icon class (without "fas fa-" prefix)

For each content profile, calculate content_score (0-100) using formula: score = (relevance*0.6 + novelty*0.2 + emotion_fit*0.2)
Provide:
- name: content profile name
- description: brief description
- category: content category (Educational, Testimonial, Narrative, Authority)
- score: numerical score 0-100
- rationale: why this content type is effective

Return response as JSON with "audiences" and "content" arrays.`;

  const openai = getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: "You are an expert marketing strategist. Analyze brand briefs and creative content to generate actionable audience and content insights. Respond only with valid JSON."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return {
    audiences: result.audiences || [],
    content: result.content || []
  };
}
