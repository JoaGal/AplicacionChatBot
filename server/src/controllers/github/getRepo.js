import { fetchRepo } from "../../services/github/fetchRepo.js";

const getRepo = async (req, res) => {
  const { owner, repo } = req.valid.params;
  res.json(await fetchRepo(owner, repo));
};

export default getRepo;
