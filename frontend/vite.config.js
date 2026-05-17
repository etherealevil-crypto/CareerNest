import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(function (_a) {
    var mode = _a.mode;
    var env = loadEnv(mode, process.cwd(), "");
    var base = env.FRONTEND_VITE_GITHUB_PAGES === "true"
        ? "/".concat(env.FRONTEND_VITE_REPO_NAME || "career-nest", "/")
        : "/";
    return {
        base: base,
        plugins: [react()],
        server: {
            port: 5173
        }
    };
});
