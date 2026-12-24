import { getOrCreateConversation } from "../../services/database/getOrCreateConversation.js";
import { listMessages } from "../../services/database/listMessages.js";
import { fetchRepo } from "../../services/github/fetchRepo.js";

// Ficha del repo + mensajes guardados de este navegador (crea la conversación si es la primera vez)
const getChat = async (req, res) => {
  const { owner, repo } = req.valid.params;
  // Primero GitHub: si el repo no existe (404), no se llega a crear la conversación
  const repoData = await fetchRepo(owner, repo);
  // Con el nombre real: facebook/react y react/react son la misma conversación
  const conversation = await getOrCreateConversation(req.clientId, repoData.fullName.toLowerCase());
  const { messages } = await listMessages(req.clientId, conversation.id);
  res.json({ repo: repoData, messages });
};

export default getChat;
