import { saveFeedback } from "../../services/database/saveFeedback.js";

const putFeedback = async (req, res) => {
  res.json(await saveFeedback(req.clientId, req.valid.params.id, req.valid.body.value));
};

export default putFeedback;
