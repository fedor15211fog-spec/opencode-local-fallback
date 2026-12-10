# Contributing

1. Fork the repository and create a branch.
2. Keep the plugin self-contained under `plugins/limit-fallback/`.
3. Run `npm install` and `npm run typecheck` before opening a pull request.
4. Describe the behavior change and how you tested it with a local server
   (LM Studio, Ollama, or llama.cpp).

Do not commit API keys, model files, or local settings. The plugin reads its
configuration from `~/.local/share/opencode/limit-fallback.json` at runtime.
