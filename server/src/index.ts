import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(
    `[2 A.M. SafeLink API] Listening on http://localhost:${config.port} (Simulation Mode: ${config.simulationMode})`
  );
});
