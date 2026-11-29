import app from "./api/index.ts";

export default {
  fetch: app.fetch,
} satisfies ExportedHandler<Env>
