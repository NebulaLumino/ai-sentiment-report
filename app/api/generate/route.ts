import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { tickets } = await req.json();
    if (!tickets?.trim()) {
      return NextResponse.json({ error: 'Tickets are required' }, { status: 400 });
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY not set' }, { status: 500 });
    const OpenAI = (await import('openai')).default;
    const openai = new OpenAI({ apiKey, baseURL: 'https://api.deepseek.com/v1' });
    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an expert customer sentiment analyst. Analyze the provided support tickets and generate a comprehensive sentiment trend report:

1. **Overall Sentiment Breakdown** — % Positive, Neutral, Negative with explanation
2. **Sentiment by Theme** — group tickets by topic (billing, technical, UX, etc.) and show sentiment per theme
3. **Key Emotion Triggers** — most common emotions expressed (frustration, confusion, satisfaction, urgency)
4. **Escalation Risk** — tickets showing high frustration that may escalate
5. **Emerging Issues** — new complaint patterns or recurring problems
6. **Customer Effort Score** — are customers finding it easy or hard to get help?
7. **Actionable Recommendations** — 4-6 specific steps to improve CS sentiment
8. **Weekly/Monthly Trend Summary** — a narrative summary of the overall customer mood

Format clearly with bold headers. Use data-driven insights.`,
        },
        { role: 'user', content: `Analyze sentiment trends from these support tickets:\n\n${tickets}` },
      ],
      temperature: 0.3,
    });
    const result = completion.choices[0]?.message?.content;
    if (!result) throw new Error('No response');
    return NextResponse.json({ result });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Internal error' }, { status: 500 });
  }
}
