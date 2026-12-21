import express from "express";
import getConversations from "../controllers/conversations/getConversations.js";
import getMessages from "../controllers/conversations/getMessages.js";
import { requireClientId } from "../middleware/clientId.js";
import { validate } from "../middleware/validate.js";
import { idParamsSchema } from "../schemas/conversations.js";

const router = express.Router();

router.use(requireClientId);
router.get("/", getConversations);
router.get("/:id/messages", validate({ params: idParamsSchema }), getMessages);

export default router;
