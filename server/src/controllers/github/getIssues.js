import { fetchIssues } from "../../services/github/fetchIssues.js";

const getIssues = async (req, res) => {
  const { owner, repo } = req.valid.params;
  const items = await fetchIssues(owner, repo, req.valid.query);
  res.json({ repo: `${owner}/${repo}`, count: items.length, items });
};

export default getIssues;
