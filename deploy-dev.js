// Production-ready development server
import express from "express";
import { registerRoutes } from "./server/routes.js";
import { setupVite, serveStatic } from "./server/vite.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

console.log("=== Production Server Started ===");
console.log("OPENAI_API_KEY exists:", !!process.env.OPENAI_API_KEY);

(async () => {
  try {
    const server = await registerRoutes(app);
    
    // Force production mode with Vite for better performance
    process.env.NODE_ENV = 'production';
    await setupVite(app, server);
    
    const PORT = Number(process.env.PORT) || 5000;
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup error:", error);
    process.exit(1);
  }
})();