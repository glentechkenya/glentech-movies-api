import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { requireApiKey } from "./middleware/auth.js";
import systemRoutes from "./routes/system.js";
import movieRoutes from "./routes/movie.js";
import tvRoutes from "./routes/tv.js";
import embedRoutes from "./routes/embed.js";

const app = express();
app.use(cors());
app.use(express.json());

// System + embeds are public; movie/TV content endpoints require the GlenTech key.
app.use(systemRoutes);
app.use("/api/v1/embed", embedRoutes);
app.use("/api/v1/movie", requireApiKey, movieRoutes);
app.use("/api/v1/tv", requireApiKey, tvRoutes);

app.listen(config.port, () => {
  console.log(`GlenTech Movies API listening on http://localhost:${config.port}`);
  console.log(`Upstream: ${config.scenaBaseUrl} (auth header sent: ${config.scenaApiKey ? "yes" : "no"})`);
});

export default app;
