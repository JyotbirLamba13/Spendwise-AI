// Loads .env.local for local runs. Hosts such as Vercel set these variables themselves.
try {
  process.loadEnvFile('.env.local');
} catch {
  // No .env.local: use the variables already set.
}
