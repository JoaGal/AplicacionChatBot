import express from "express";
import githubRoutes from "./github.js";
import healthRoutes from "./health.js";

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/github", githubRoutes);

export default router;
