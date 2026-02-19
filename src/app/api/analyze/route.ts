import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const jobDescription = body?.jobDescription ?? body?.job_description;

    if (!jobDescription || typeof jobDescription !== "string") {
      return NextResponse.json(
        { error: "Job description is required" },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Add OPENAI_API_KEY to your .env.local file" },
        { status: 500 }
      );
    }

    const prompt = `
You are an expert technical recruiter.

Analyze the following job description and return a structured JSON response with:

1. required_skills (grouped by category)
2. ideal_candidate_profile
3. 5_interview_questions
4. estimated_salary_range (USD monthly)

Job Description:
${jobDescription}

Respond ONLY in valid JSON format.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    const response = completion.choices[0]?.message?.content ?? "";

    return NextResponse.json({ result: response });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const status = (err as { status?: number }).status;
    let message = err instanceof Error ? err.message : "Analysis failed";

    if (status === 429 || message.toLowerCase().includes("quota")) {
      message =
        "OpenAI quota exceeded. Add billing at https://platform.openai.com/account/billing";
    } else if (status === 401) {
      message = "Invalid OpenAI API key. Check OPENAI_API_KEY in .env.local";
    }

    console.error("Analyze API error:", err);
    return NextResponse.json(
      { error: message },
      { status: status && status >= 400 && status < 600 ? status : 500 }
    );
  }
}
