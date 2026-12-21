import { fetchPullRequests } from "../../services/github/fetchPullRequests.js";

const getPullRequests = async (req, res) => {
  const { owner, repo } = req.valid.params;
  const items = await fetchPullRequests(owner, repo, req.valid.query);
  res.json({ repo: `${owner}/${repo}`, count: items.length, items });
};

export default getPullRequests;
