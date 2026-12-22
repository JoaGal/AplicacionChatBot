import { getOrCreateConversation } from "../../services/database/getOrCreateConversation.js";
import { listMessages } from "../../services/database/listMessages.js";

// Mensajes guardados de este navegador para el repo (crea la conversación si es la primera vez)
const getChat = async (req, res) => {
  const { owner, repo } = req.valid.params;
  const conversation = await getOrCreateConversation(req.clientId, `${owner}/${repo}`.toLowerCase());
  const { messages } = await listMessages(req.clientId, conversation.id);
  res.json({ messages });
};

export default getChat;
