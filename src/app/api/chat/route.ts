import { config } from '@/lib/config';
import { UI_SYSTEM_PROMPT } from '@/lib/uiSystemPrompt';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(config.gemini.apiKey);

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const model = genAI.getGenerativeModel({
      model: 'gemini-3-flash-preview',
      systemInstruction: UI_SYSTEM_PROMPT,
    });

    const history = messages
      .slice(0, -1)
      .map((msg: { role: string; content: string }) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      }));

    const chat = model.startChat({ history });

    const lastMessage = messages[messages.length - 1].content;
    const result = await chat.sendMessage(lastMessage);
    const text = result.response.text();

    return NextResponse.json({ content: text });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Failed to get response from Gemini.' },
      { status: 500 },
    );
  }
}
