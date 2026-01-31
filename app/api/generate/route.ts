import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// Minimal fallback questions (India-focused, short & crisp)
const emergencyFallbacks = {
  dreams: "What's one adventure you both want to experience together in India or abroad?",
  future: "How do you imagine celebrating your 10th anniversary?",
  gratitude: "What small thing does your partner do that makes your day better?",
  growth: "What's one challenge you've overcome together that made you stronger?",
  intimacy: "When do you feel most 'at home' with each other?",
  random: "Golgappa or pani puri - and which street stall has the best?"
};

// Category descriptions for better AI prompting
const categoryDescriptions = {
  dreams: "aspirations, bucket list, travel goals, and shared adventures",
  future: "family plans, traditions, festivals, career goals, and relationship vision",
  gratitude: "appreciation, small gestures, cherished moments, and daily joys",
  growth: "overcoming challenges together, personal development, and learning",
  intimacy: "emotional connection, vulnerability, trust, and feeling understood",
  random: "fun, lighthearted, food, Bollywood, cricket, and playful topics"
};

async function generateAIQuestion(category: string, context?: string, previousQuestions?: string[]): Promise<string> {
  const categoryDesc = categoryDescriptions[category as keyof typeof categoryDescriptions] || "general conversation";
  
  const prompt = `You are creating conversation prompts for Indian couples. Generate ONE short, relatable question.

Category: ${category} (${categoryDesc})
${context ? `Context: ${context}` : ''}
${previousQuestions && previousQuestions.length > 0 ? `Already asked: ${previousQuestions.join(', ')}` : ''}

CRITICAL Rules:
- Keep it SHORT: Maximum 15-20 words, ideally 10-12 words
- Make it CRISP and direct - no fluff
- Use simple, conversational language
- Make it relatable to Indian couples (can reference Indian culture, festivals, food, family dynamics, or universal emotions)
- Use "you both" or "you two" instead of "you and your partner"
- Open-ended but focused
- Natural and warm tone
- Avoid generic or clichéd questions
- No quotation marks in the output

Indian context ideas (use naturally, don't force):
- Family gatherings, festivals (Diwali, Holi, etc.)
- Food culture (chai, street food, home cooking)
- Bollywood, cricket, travel within India
- Balancing tradition and modernity
- Joint family dynamics vs nuclear family
- Regional diversity and cultural mix

Return ONLY the question. No explanation, no preamble, no quotes.`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const question = response.text().trim();
  
  // Clean up any quotation marks
  return question.replace(/^["']|["']$/g, '').replace(/[""'']/g, '');
}

export async function POST(request: NextRequest) {
  try {
    const { context, category, previousQuestions = [] } = await request.json();
    
    let question: string;
    let aiGenerated = false;

    // Always try AI generation first if API key is available
    if (process.env.GEMINI_API_KEY) {
      try {
        question = await generateAIQuestion(category, context, previousQuestions);
        aiGenerated = true;
      } catch (aiError) {
        console.warn('AI generation failed, using emergency fallback:', aiError);
        question = emergencyFallbacks[category as keyof typeof emergencyFallbacks] || emergencyFallbacks.random;
        aiGenerated = false;
      }
    } else {
      console.warn('No Gemini API key found, using emergency fallback');
      question = emergencyFallbacks[category as keyof typeof emergencyFallbacks] || emergencyFallbacks.random;
      aiGenerated = false;
    }

    // Add context if provided and not already incorporated
    let finalQuestion = question;
    if (context && context.trim() && !question.toLowerCase().includes(context.toLowerCase())) {
      finalQuestion = `${question}\n\n💡 ${context.trim()}`;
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

// Optional: GET endpoint for testing
export async function GET() {
  return NextResponse.json({ 
    status: 'AI-Powered Couple Questions API (India Edition)',
    aiEnabled: !!process.env.GEMINI_API_KEY,
    categories: Object.keys(emergencyFallbacks),
    style: 'Short, crisp, and relatable to Indian couples'
  });
}