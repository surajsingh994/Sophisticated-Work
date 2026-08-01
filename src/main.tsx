import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { logger } from "./lib/logger";

// Environment validation
const validateEnvironment = () => {
  console.info(`[Startup] ${Date.now()} Application Started`);
  logger.info("Initializing application environment...");
  const devAuth = import.meta.env.VITE_DEVELOPMENT_AUTH;
  if (devAuth) {
    logger.debug(`Development Auth is ${devAuth === 'true' ? 'enabled' : 'disabled'}`);
  }
};

validateEnvironment();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
