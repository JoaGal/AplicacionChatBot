import openai from "../../config/openai.js";
import env from "../../config/env.js";
import { openAiError } from "./openAiError.js";
import { chatPrompt } from "./prompts/chatPrompt.js";
import { runTool, TOOL_DEFINITIONS } from "./tools/index.js";

// Cuántos mensajes anteriores se mandan al LLM (para que recuerde la charla sin gastar tokens de más)
const HISTORY_LIMIT = 20;
// Máximo de vueltas con OpenAI por mensaje: evita que la IA pida herramientas sin fin
const MAX_ROUNDS = 4;
// Máximo de herramientas distintas por mensaje (sumando todas las vueltas): evita que la IA
// pida, por ejemplo, 10 clasificaciones juntas y gaste tokens o cuota de GitHub de más
const MAX_TOOL_CALLS = 4;
const LIMIT_REACHED = JSON.stringify({
  error: `Se alcanzó el máximo de ${MAX_TOOL_CALLS} herramientas por mensaje. Respondé con los datos que ya tenés.`,
});

/**
 * Responde el mensaje del usuario. La IA puede pedir herramientas (issues, PRs...):
 * se ejecutan, se le devuelve el resultado y se le vuelve a preguntar, hasta que responde con texto.
 *
 * @param {object} repoRef   { owner, repo }
 * @param {object} repoData  datos actuales del repo (de fetchRepo)
 * @param {Array} history    mensajes anteriores de la conversación (de listMessages)
 * @param {string} message   lo que escribió el usuario
 * @returns texto, modelo, tokens, herramientas usadas, fuentes, bloques (tablas) y vueltas
 */
export async function generateReply({ repoRef, repoData, history, message }) {
  const messages = [
    { role: "system", content: chatPrompt(repoData) },
    ...history.slice(-HISTORY_LIMIT).map((m) => ({ role: m.role, content: textOf(m.content) })),
    { role: "user", content: message },
  ];

  const toolCalls = [];
  const blocks = []; // resultados para mostrar en el chat (ej: la tabla de clasificación)
  const sources = new Map(); // por url, para no repetir fuentes
  const tokens = { input: 0, output: 0 };
  let model = env.OPENAI_MODEL;
  // Herramientas ya ejecutadas en este mensaje, por nombre + argumentos
  const executed = new Map();

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    // En la última vuelta ya no puede pedir herramientas: tiene que responder
    const completion = await askOpenAI(messages, round === MAX_ROUNDS);
    model = completion.model;
    tokens.input += completion.usage?.prompt_tokens ?? 0;
    tokens.output += completion.usage?.completion_tokens ?? 0;

    const reply = completion.choices[0]?.message;

    //* Respondió con texto: listo
    if (!reply?.tool_calls?.length) {
      return {
        text: reply?.content?.trim() || "No pude generar una respuesta. Probá reformular la pregunta.",
        model,
        tokens,
        toolCalls,
        sources: [...sources.values()],
        blocks,
        rounds: round,
      };
    }

    //* Pidió herramientas: se ejecutan (en paralelo) y se le devuelven los resultados
    messages.push(reply); //Agrega pedido
    const results = await Promise.all( //Ejecuta herramientas
      reply.tool_calls.map(async (call) => {
        const key = `${call.function.name}:${call.function.arguments}`;
        // Pedido repetido: se reutiliza el resultado, sin volver a ejecutarla
        if (executed.has(key)) return { content: (await executed.get(key)).content };
        // Tope alcanzado: no se ejecuta y se le avisa a la IA
        if (executed.size >= MAX_TOOL_CALLS) return { content: LIMIT_REACHED };

        const promise = runTool(call.function.name, call.function.arguments, repoRef);
        executed.set(key, promise);
        return { ...(await promise), isNew: true };
      }),
    );
    results.forEach((result, i) => {
      // Lo que se muestra (debug, fuentes, tablas, tokens) se cuenta solo la primera vez
      if (result.isNew) {
        toolCalls.push(result.log);
        if (result.source) sources.set(result.source.url, result.source);
        if (result.block) blocks.push(result.block);
        // Las herramientas que usan OpenAI (clasificar) también gastan tokens
        if (result.tokens) {
          tokens.input += result.tokens.input;
          tokens.output += result.tokens.output;
        }
      }
      // OpenAI exige una respuesta por cada herramienta pedida, aunque no se haya ejecutado
      messages.push({ role: "tool", tool_call_id: reply.tool_calls[i].id, content: result.content });
    });
  }
}

//Pedido, se ejecuta por vuelta
async function askOpenAI(messages, lastRound) {
  try {
    return await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages,
      tools: TOOL_DEFINITIONS,
      tool_choice: lastRound ? "none" : "auto", // "auto": la IA decide si usa herramientas y cuáles
      temperature: 0.3, // respuestas más precisas y menos "creativas"
      max_completion_tokens: 800,
    });
  } catch (err) {
    throw openAiError(err);
  }
}

// Los mensajes se guardan como bloques (texto, ficha, tabla...). Al LLM solo se le manda el texto.
const textOf = (blocks) =>
  blocks
    .filter((b) => b.kind === "text")
    .map((b) => b.text)
    .join("\n");
