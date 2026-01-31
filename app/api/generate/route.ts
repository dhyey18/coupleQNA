import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

// Minimal fallback questions (only used if AI completely fails)
const emergencyFallbacks = {
  dreams: "What's a dream or goal you'd love to pursue together?",
  future: "Where do you see your relationship in the next few years?",
  gratitude: "What's something you appreciate most about your partner?",
  growth: "How have you both grown since being together?",
  intimacy: "What makes you feel most connected to each other?",
  random: "What's something fun you'd like to try together?"
};

// Category descriptions for better AI prompting
const categoryDescriptions = {
  dreams: "aspirations, imagination, bucket list items, and shared adventures",
  future: "long-term plans, traditions, goals, and vision for the relationship",
  gratitude: "appreciation, love, cherished moments, and positive qualities",
  growth: "personal development, overcoming challenges, learning, and improvement",
  intimacy: "emotional connection, vulnerability, understanding, and closeness",
  random: "fun, lighthearted, creative, and playful topics"
};

async function generateAIQuestion(category: string, context?: string, previousQuestions?: string[]): Promise<string> {
  const categoryDesc = categoryDescriptions[category as keyof typeof categoryDescriptions] || "general conversation";
  
  const prompt = `You are an expert relationship counselor and conversation facilitator. Generate ONE deeply thoughtful, engaging question for a couple to discuss together.

Category: ${category} (focused on ${categoryDesc})
${context ? `Additional Context: ${context}` : ''}
${previousQuestions && previousQuestions.length > 0 ? `Previous questions asked (don't repeat these themes): ${previousQuestions.join(', ')}` : ''}

Requirements:
- The question should spark meaningful conversation and emotional connection
- Make it specific and thought-provoking, not generic
- Use "you" and "your partner" language to make it personal
- Keep it concise (1-2 sentences max)
- Make it open-ended to encourage deep discussion
- Avoid clichés and overused relationship questions
- If context is provided, subtly weave it into the question
- The question should feel natural and conversational
- Create unique, creative questions that haven't been asked before
- Focus on deeper emotional and intellectual connection

Return ONLY the question, nothing else. No preamble, no explanation, just the question itself.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const question = response.text().trim();
  
  // Remove any quotation marks that might be added
  return question.replace(/^["']|["']$/g, '');
}

export async function POST(request: NextRequest) {
  try {
    const { context, category, useAI = true, previousQuestions = [] } = await request.json();
    
    let question: string;
    let aiGenerated = false;

    // Always try AI generation first if API key is available
    if (process.env.GEMINI_API_KEY) {
      try {
        question = await generateAIQuestion(category, context, previousQuestions);
        aiGenerated = true;
      } catch (aiError) {
        console.warn('AI generation failed, using emergency fallback:', aiError);
        // Use minimal emergency fallback
        question = emergencyFallbacks[category as keyof typeof emergencyFallbacks] || emergencyFallbacks.random;
        aiGenerated = false;
      }
    } else {
      // No API key available
      console.warn('No Gemini API key found, using emergency fallback');
      question = emergencyFallbacks[category as keyof typeof emergencyFallbacks] || emergencyFallbacks.random;
      aiGenerated = false;
    }

    // Add context if provided and not already incorporated by AI
    let finalQuestion = question;
    if (context && context.trim() && !question.toLowerCase().includes(context.toLowerCase())) {
      finalQuestion = `${question}\n\n💡 Context: ${context.trim()}`;
    }

    return NextResponse.json({ 
      question: finalQuestion,
      aiGenerated,
      category
    });
  } catch (error) {
    console.error('Error generating question:', error);
    return NextResponse.json(
      { error: 'Failed to generate question. Please try again.' },
      { status: 500 }
    );
  }
}

// Optional: Add a GET endpoint for testing
export async function GET() {
  return NextResponse.json({ 
    status: 'AI-Powered Couple Questions API with Gemini',
    aiEnabled: !!process.env.GEMINI_API_KEY,
    categories: Object.keys(emergencyFallbacks),
    primaryMode: 'AI Generation',
    fallbackMode: 'Emergency Static Questions'
  });
}