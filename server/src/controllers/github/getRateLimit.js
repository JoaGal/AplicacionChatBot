import { fetchRateLimit } from "../../services/github/fetchRateLimit.js";

const getRateLimit = async (req, res) => {
  res.json(await fetchRateLimit());
};

export default getRateLimit;
