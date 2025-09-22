// Minimal chatbot-service stub used by components during development and typechecking.
export async function askChatbot(prompt: string, opts?: any): Promise<{ reply: string }> {
  // Simple echo fallback for dev: respond with a deterministic message.
  return { reply: `Echo: ${prompt}` }
}

export function initChatbot(options?: any) {
  // no-op initializer for dev
  return {
    ask: askChatbot,
  }
}

export default {
  askChatbot,
  initChatbot,
}

// Also provide a ChatbotService class for components that instantiate it
export class ChatbotService {
  async getResponse(prompt: string, online = false): Promise<{ content: string; mode: 'online' | 'offline' }> {
    const reply = await askChatbot(prompt)
    return { content: reply.reply, mode: online ? 'online' : 'offline' }
  }
}
