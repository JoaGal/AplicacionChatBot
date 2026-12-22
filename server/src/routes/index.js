import express from "express";
import chatRoutes from "./chat.js";
import conversationRoutes from "./conversations.js";
import githubRoutes from "./github.js";
import healthRoutes from "./health.js";
import messageRoutes from "./messages.js";

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/github", githubRoutes);
router.use("/chat", chatRoutes);
router.use("/conversations", conversationRoutes);
router.use("/messages", messageRoutes);

export default router;
