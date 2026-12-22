import OpenAI from "openai";
import env from "./env.js";

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: 30_000, maxRetries: 0 });

export default openai;
