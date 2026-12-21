import express from "express";
import getIssues from "../controllers/github/getIssues.js";
import getPullRequests from "../controllers/github/getPullRequests.js";
import getRateLimit from "../controllers/github/getRateLimit.js";
import getRepo from "../controllers/github/getRepo.js";
import { validate } from "../middleware/validate.js";
import { listQuerySchema, repoParamsSchema } from "../schemas/github.js";

const router = express.Router();

router.get("/rate-limit", getRateLimit);
router.get("/repos/:owner/:repo", validate({ params: repoParamsSchema }), getRepo);
router.get("/repos/:owner/:repo/issues", validate({ params: repoParamsSchema, query: listQuerySchema }), getIssues);
router.get("/repos/:owner/:repo/pulls", validate({ params: repoParamsSchema, query: listQuerySchema }), getPullRequests);

export default router;
