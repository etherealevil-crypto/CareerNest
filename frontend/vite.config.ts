import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const base =
    env.FRONTEND_VITE_GITHUB_PAGES === "true"
      ? `/${env.FRONTEND_VITE_REPO_NAME || "career-nest"}/`
      : "/";

  return {
    base,
    plugins: [react()],
    server: {
      port: 5173
    }
  };
});
