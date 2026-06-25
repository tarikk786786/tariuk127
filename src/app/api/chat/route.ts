import { ProviderManager, SupportedProvider } from '@/modules/api/providers';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages, data } = await req.json();
    
    const provider: SupportedProvider = data?.provider || 'google';
    const model: string = data?.model || 'gemini-2.5-flash';

    const result = await ProviderManager.streamChat({
      messages,
      provider,
      model,
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
