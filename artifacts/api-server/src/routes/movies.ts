import { Router, type IRouter } from "express";
import {
  SearchMoviesQueryParams,
  SearchMoviesResponse,
  GetMovieParams,
  GetMovieResponse,
} from "@workspace/api-zod";
import { searchMockMovies, getMockMovie } from "../lib/mock-data";

const router: IRouter = Router();

const OMDB_BASE_URL = "https://www.omdbapi.com";

function getApiKey(): string | null {
  const key = process.env.OMDB_API_KEY;
  if (!key || key === "your_api_key_here" || key === "demo") {
    return null;
  }
  return key;
}

router.get("/movies/search", async (req, res): Promise<void> => {
  const parsed = SearchMoviesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { query, page = 1, type } = parsed.data;
  const apiKey = getApiKey();

  if (!apiKey) {
    req.log.info({ query, page, type }, "No API key set — serving mock data");
    const mock = searchMockMovies(query, page, type);
    const result = SearchMoviesResponse.parse(mock);
    res.json(result);
    return;
  }

  const params = new URLSearchParams({
    apikey: apiKey,
    s: query,
    page: String(page),
    ...(type ? { type } : {}),
  });

  const response = await fetch(`${OMDB_BASE_URL}?${params.toString()}`);
  if (!response.ok) {
    req.log.error({ status: response.status }, "OMDb API error");
    res.status(502).json({ error: "Failed to reach movie database" });
    return;
  }

  const data = (await response.json()) as Record<string, unknown>;

  if (data["Response"] === "False") {
    const result = SearchMoviesResponse.parse({
      Response: "False",
      Search: [],
      totalResults: "0",
    });
    res.json(result);
    return;
  }

  const result = SearchMoviesResponse.parse(data);
  res.json(result);
});

router.get("/movies/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id)
    ? req.params.id[0]
    : req.params.id;
  const params = GetMovieParams.safeParse({ id: rawId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { id } = params.data;
  const apiKey = getApiKey();

  if (!apiKey) {
    req.log.info({ id }, "No API key set — serving mock detail");
    const mock = getMockMovie(id);
    if (!mock) {
      res.status(404).json({ error: "Movie not found" });
      return;
    }
    const result = GetMovieResponse.parse(mock);
    res.json(result);
    return;
  }

  const searchParams = new URLSearchParams({
    apikey: apiKey,
    i: id,
    plot: "full",
  });

  const response = await fetch(
    `${OMDB_BASE_URL}?${searchParams.toString()}`
  );
  if (!response.ok) {
    req.log.error({ status: response.status }, "OMDb API error");
    res.status(502).json({ error: "Failed to reach movie database" });
    return;
  }

  const data = (await response.json()) as Record<string, unknown>;

  if (data["Response"] === "False") {
    res.status(404).json({ error: "Movie not found" });
    return;
  }

  const result = GetMovieResponse.parse(data);
  res.json(result);
});

export default router;
