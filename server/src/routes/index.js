import express from "express";
import conversationRoutes from "./conversations.js";
import githubRoutes from "./github.js";
import healthRoutes from "./health.js";
import messageRoutes from "./messages.js";

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/github", githubRoutes);
router.use("/conversations", conversationRoutes);
router.use("/messages", messageRoutes);

export default router;
