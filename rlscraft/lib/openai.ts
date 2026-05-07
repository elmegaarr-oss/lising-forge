import OpenAI from "openai"

const isOllama = process.env.AI_PROVIDER === "ollama"

export const openai = isOllama
  ? new OpenAI({
      baseURL: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/v1",
      apiKey:  "ollama",
    })
  : new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export const DEFAULT_MODEL = isOllama
  ? (process.env.OLLAMA_MODEL ?? "llama3")
  : "gpt-4o"

export async function chat(messages: OpenAI.Chat.ChatCompletionMessageParam[], model = DEFAULT_MODEL) {
  const res = await openai.chat.completions.create({ model, messages })
  return res.choices[0].message.content ?? ""
}
