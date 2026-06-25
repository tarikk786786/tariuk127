import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { anthropic } from '@ai-sdk/anthropic';
import { streamText, generateText } from 'ai';

export type SupportedProvider = 'openai' | 'anthropic' | 'google' | 'mistral' | 'cohere' | 'groq' | 'deepseek';

export interface ChatCompletionRequest {
  messages: Array<{ role: string; content: string }>;
  provider: SupportedProvider;
  model: string;
  system?: string;
  temperature?: number;
}

/**
 * Unified Provider Manager
 * Routes requests to the correct AI SDK provider.
 */
export class ProviderManager {
  
  static getModel(provider: SupportedProvider, modelStr: string) {
    switch (provider) {
      case 'openai':
        return openai(modelStr);
      case 'anthropic':
        return anthropic(modelStr);
      case 'google':
        return google(modelStr);
      default:
        return openai(modelStr);
    }
  }

  static async streamChat(req: ChatCompletionRequest) {
    const { messages, provider, model, system, temperature } = req;
    
    const selectedModel = this.getModel(provider, model);

    const result = await streamText({
      model: selectedModel,
      messages: messages as any,
      system,
      temperature,
    });

    return result;
  }

  static async generateChat(req: ChatCompletionRequest) {
    const { messages, provider, model, system, temperature } = req;
    
    const selectedModel = this.getModel(provider, model);

    const result = await generateText({
      model: selectedModel,
      messages: messages as any,
      system,
      temperature,
    });

    return result;
  }
}
