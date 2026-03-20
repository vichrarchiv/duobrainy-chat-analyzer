import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return Response.json({ error: 'No prompt provided' }, { status: 400 });
    }

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8096,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = message.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      return Response.json({ error: 'No text response' }, { status: 500 });
    }

    // Extract JSON from response (Claude might wrap it in markdown code blocks)
    let jsonText = textContent.text;
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1].trim();
    }

    // Sanitize common JSON issues from LLM output
    // Remove control characters (except newline/tab) that break JSON parsing
    jsonText = jsonText.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
    // Fix unescaped newlines inside string values
    jsonText = jsonText.replace(/(?<=:\s*"[^"]*)\n(?=[^"]*")/g, '\\n');

    let analysis;
    try {
      analysis = JSON.parse(jsonText);
    } catch {
      // Retry: try to fix trailing commas and other common issues
      const cleaned = jsonText
        .replace(/,\s*([}\]])/g, '$1')  // trailing commas
        .replace(/[\r\n]+/g, ' ');       // flatten newlines
      analysis = JSON.parse(cleaned);
    }

    return Response.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return Response.json({ error: msg }, { status: 500 });
  }
}
