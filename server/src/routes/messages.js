import express from "express";
import putFeedback from "../controllers/messages/putFeedback.js";
import { requireClientId } from "../middleware/clientId.js";
import { validate } from "../middleware/validate.js";
import { feedbackBodySchema, idParamsSchema } from "../schemas/conversations.js";

const router = express.Router();

router.use(requireClientId);
router.put("/:id/feedback", validate({ params: idParamsSchema, body: feedbackBodySchema }), putFeedback);

export default router;
