# Changelog

## 1.1.0

- Stream tokens from the local model to OpenCode as they are generated.
- Pass through the full tool list OpenCode provides instead of a fixed subset.
- Keep tool-call syntax out of the streamed assistant message.
- Translate inline comments to English and tidy the configuration UI.

## 1.0.0

- Initial release.
- Detect quota errors and offer a manual `/local` switch.
- OpenAI-compatible shim on `127.0.0.1:1236` for Qwen text tool calls.
- Settings page at `http://127.0.0.1:1236/`.
- Commands: `/local`, `/local-setup`.
