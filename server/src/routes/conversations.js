import express from "express";
import getConversations from "../controllers/conversations/getConversations.js";
import { requireClientId } from "../middleware/clientId.js";

const router = express.Router();

router.use(requireClientId);
router.get("/", getConversations);

export default router;
