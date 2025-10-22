import OpenAI from "openai";
import fs from "fs";

// Using OpenAI blueprint - reference: blueprint:javascript_openai
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface TranscriptionResult {
  text: string;
  duration?: number;
}

export interface SummaryResult {
  summary: string;
  keyPoints: string[];
  actionItems: string[];
}

/**
 * Transcribe audio file using OpenAI Whisper
 */
export async function transcribeAudio(audioFilePath: string): Promise<TranscriptionResult> {
  try {
    const audioReadStream = fs.createReadStream(audioFilePath);

    const transcription = await openai.audio.transcriptions.create({
      file: audioReadStream,
      model: "whisper-1",
    });

    return {
      text: transcription.text,
      duration: transcription.duration || 0,
    };
  } catch (error) {
    console.error("Error transcribing audio:", error);
    throw new Error("Failed to transcribe audio");
  }
}

/**
 * Generate AI summary with key points and action items using GPT-5
 */
export async function generateSummary(transcript: string): Promise<SummaryResult> {
  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert at analyzing transcripts and creating concise, actionable summaries. 
          Analyze the provided transcript and generate a structured summary in JSON format with:
          1. "summary": A concise 2-3 sentence overview of the main content
          2. "keyPoints": An array of 3-7 key insights or important points from the content
          3. "actionItems": An array of 0-5 actionable items or next steps mentioned (empty array if none exist)
          
          Respond ONLY with valid JSON in this exact format:
          {
            "summary": "string",
            "keyPoints": ["string", "string"],
            "actionItems": ["string", "string"]
          }`,
        },
        {
          role: "user",
          content: `Please analyze this transcript and provide a structured summary:\n\n${transcript}`,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      summary: result.summary || "No summary available",
      keyPoints: Array.isArray(result.keyPoints) ? result.keyPoints : [],
      actionItems: Array.isArray(result.actionItems) ? result.actionItems : [],
    };
  } catch (error) {
    console.error("Error generating summary:", error);
    throw new Error("Failed to generate AI summary");
  }
}

/**
 * Generate a title from transcript using GPT-5
 */
export async function generateTitle(transcript: string): Promise<string> {
  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "Generate a concise, descriptive title (5-8 words) for the following transcript. Return ONLY the title, no quotes or extra text.",
        },
        {
          role: "user",
          content: transcript.substring(0, 1000), // Use first 1000 chars for title generation
        },
      ],
      max_completion_tokens: 50,
    });

    return response.choices[0].message.content?.trim() || "Untitled Note";
  } catch (error) {
    console.error("Error generating title:", error);
    return "Untitled Note";
  }
}
