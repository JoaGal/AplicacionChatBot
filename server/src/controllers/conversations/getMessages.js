import { listMessages } from "../../services/database/listMessages.js";

const getMessages = async (req, res) => {
  res.json(await listMessages(req.clientId, req.valid.params.id));
};

export default getMessages;
