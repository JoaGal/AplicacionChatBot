import { listConversations } from "../../services/database/listConversations.js";

const getConversations = async (req, res) => {
  res.json({ items: await listConversations(req.clientId) });
};

export default getConversations;
