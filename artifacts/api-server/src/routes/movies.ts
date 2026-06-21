import { Router, type IRouter } from "express";
import {
  SearchMoviesQueryParams,
  SearchMoviesResponse,
  GetMovieParams,
  GetMovieResponse,
} from "@workspace/api-zod";
import { searchMockMovies, getMockMovie, MOCK_MOVIES } from "../lib/mock-data";

const router: IRouter = Router();

const OMDB_BASE_URL = "https://www.omdbapi.com";

function getApiKey(): string | null {
  const key = process.env.OMDB_API_KEY;
  if (!key || key === "your_api_key_here" || key === "demo") {
    return null;
  }
  return key;
}

const TRENDING_IDS = [
  "tt4154796", // Avengers: Endgame
  "tt0468569", // The Dark Knight
  "tt1375666", // Inception
  "tt0816692", // Interstellar
  "tt4154756", // Avengers: Infinity War
  "tt0848228", // The Avengers
];

router.get("/movies/trending", async (req, res): Promise<void> => {
  const apiKey = getApiKey();

  if (!apiKey) {
    const movies = TRENDING_IDS.map((id) => getMockMovie(id)).filter(
      Boolean
    ) as typeof MOCK_MOVIES;
    res.json({ movies: movies.map(({ imdbID, Title, Year, Type, Poster }) => ({ imdbID, Title, Year, Type, Poster })) });
    return;
  }

  const results = await Promise.all(
    TRENDING_IDS.map(async (id) => {
      const params = new URLSearchParams({ apikey: apiKey, i: id });
      const r = await fetch(`${OMDB_BASE_URL}?${params.toString()}`);
      if (!r.ok) return null;
      const d = (await r.json()) as Record<string, unknown>;
      if (d["Response"] === "False") return null;
      return {
        imdbID: d["imdbID"] as string,
        Title: d["Title"] as string,
        Year: d["Year"] as string,
        Type: d["Type"] as string,
        Poster: d["Poster"] as string,
      };
    })
  );

  res.json({ movies: results.filter(Boolean) });
});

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
