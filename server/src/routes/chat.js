import express from "express";
import getChat from "../controllers/chat/getChat.js";
import postChat from "../controllers/chat/postChat.js";
import { requireClientId } from "../middleware/clientId.js";
import { chatLimiter } from "../middleware/handleRateLimit.js";
import { validate } from "../middleware/validate.js";
import { chatBodySchema } from "../schemas/chat.js";
import { repoParamsSchema } from "../schemas/github.js";

const router = express.Router();

router.use(requireClientId);
router.get("/:owner/:repo", validate({ params: repoParamsSchema }), getChat);
router.post("/:owner/:repo", chatLimiter, validate({ params: repoParamsSchema, body: chatBodySchema }), postChat);

export default router;
