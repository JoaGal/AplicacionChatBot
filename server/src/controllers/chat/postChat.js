import { getOrCreateConversation } from "../../services/database/getOrCreateConversation.js";
import { listMessages } from "../../services/database/listMessages.js";
import { saveMessage } from "../../services/database/saveMessage.js";
import { fetchRepo } from "../../services/github/fetchRepo.js";
import { generateReply } from "../../services/llm/generateReply.js";

// El usuario manda un mensaje: se responde con OpenAI y se guardan los dos mensajes
const postChat = async (req, res) => {
  const { owner, repo } = req.valid.params;
  const { message } = req.valid.body;

  // Para el panel de debug: cuánto tarda cada paso
  const startedAt = Date.now();
  const steps = [];
  const timed = async (name, promise) => {
    const start = Date.now();
    const result = await promise;
    steps.push({ name, durationMs: Date.now() - start });
    return result;
  };

  // Primero el repo: si no existe, falla acá y no se crea una conversación vacía
  const repoData = await timed("GitHub: datos del repo", fetchRepo(owner, repo));
  // Nombre real del repo (si cambió de nombre): lo usan la conversación y las herramientas de la IA
  const [realOwner, realRepo] = repoData.fullName.split("/");
  const conversation = await getOrCreateConversation(req.clientId, repoData.fullName.toLowerCase());
  const { messages: history } = await timed("Base de datos: historial", listMessages(req.clientId, conversation.id));

  //Trabajo de IA
  const reply = await timed("OpenAI + herramientas", generateReply({ repoRef: { owner: realOwner, repo: realRepo }, repoData, history, message }));

  // Se guardan recién cuando hay respuesta: si OpenAI falla no queda un mensaje sin contestar
  const userMessage = await saveMessage(conversation.id, "user", [{ kind: "text", text: message }]);
  // La respuesta se guarda con sus fuentes (las herramientas que se usaron), para citarlas en el chat
  const blocks = [{ kind: "text", text: reply.text }, ...reply.blocks];
  if (reply.sources.length > 0) blocks.push({ kind: "sources", items: reply.sources });
  const assistantMessage = await saveMessage(conversation.id, "assistant", blocks);

  res.status(201).json({
    userMessage,
    assistantMessage,
    debug: {
      requestId: req.id,
      model: reply.model,
      tokens: reply.tokens,
      rounds: reply.rounds,
      toolCalls: reply.toolCalls,
      steps,
      latencyMs: Date.now() - startedAt,
    },
  });
};

export default postChat;
