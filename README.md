# opencode-local-fallback

An OpenCode V2 plugin that keeps a session alive when the cloud model runs out of
quota. It detects quota errors, offers a manual switch to a local model, and runs
a small OpenAI-compatible shim so the local model can call tools.

Плагин для OpenCode V2: когда у облачной модели заканчивается лимит, сессия
переключается на локальную модель и продолжает работать с файлами через tool
calls.

## Features

- Detects `QuotaExceeded`, HTTP 429, `Free usage limit reached`, `rate limit`,
  and `insufficient credits`.
- Never switches models on its own: it posts a notice and waits for `/local`.
- Runs a local OpenAI-compatible shim on `127.0.0.1:1236` that converts Qwen's
  text tool calls into real `tool_calls`.
- Passes through the full tool list OpenCode provides, so the local model sees
  the same commands as the cloud model.
- Streams tokens to OpenCode as they are generated instead of waiting for the
  full answer.
- Parses `<tool_call>{...}</tool_call>`, bare JSON, `json` blocks,
  `{"tool_calls":[...]}`, `<function=...>`, and fenced `sh` / `ts path=...` blocks.
- Sends the command and tool instructions before the user message.
- Trims history and retries when the local context window overflows.
- Includes a web settings page at `http://127.0.0.1:1236/`.

## Requirements

- OpenCode V2.
- A local OpenAI-compatible server: LM Studio (port 1235), Ollama (11434), or
  llama.cpp (8080).
- A code-capable model. `qwen2.5-coder-7b-instruct` or larger is recommended.
- Port 1236 available for the shim.

## Installation

Copy the plugin into the global OpenCode plugin directory:

```powershell
# Windows
Copy-Item -Recurse .\plugins\limit-fallback "$env:USERPROFILE\.config\opencode\plugins\limit-fallback"
```

```bash
# Linux / macOS
cp -r ./plugins/limit-fallback ~/.config/opencode/plugins/limit-fallback
```

Or run the installer:

```powershell
.\install.ps1
```

```bash
./install.sh
```

Add the provider and disable automatic compaction in
`~/.config/opencode/opencode.json`:

```json
{
  "compaction": { "auto": false },
  "providers": {
    "localqwen": {
      "name": "Local Qwen (LM Studio)",
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": {
        "baseURL": "http://127.0.0.1:1236/v1",
        "apiKey": "local-shim"
      },
      "models": {
        "qwen2.5-coder-7b-instruct": {
          "name": "Qwen2.5 Coder 7B (local)",
          "capabilities": { "tools": true, "input": ["text"], "output": ["text"] },
          "limit": { "context": 32768, "output": 4096 }
        }
      }
    }
  }
}
```

The full file is in `opencode.example.json`.

No restart is required. OpenCode reloads plugins and configuration on save.

## Configuration

Start the local server with a code model, then open
`http://127.0.0.1:1236/` or run `/local-setup` in OpenCode.

| Field | Description |
| --- | --- |
| Local server path / URL | `http://127.0.0.1:1235/v1` for LM Studio, `http://127.0.0.1:11434/v1` for Ollama. Empty means auto-detect ports 1234, 1235, 11434 and 8080. |
| Model name | For example `qwen2.5-coder-7b-instruct`. |
| Max response tokens | Clamped to 32768. |
| JSON mode | Off by default; Qwen2.5-Coder performs better without `response_format`. |

Settings are stored in `~/.local/share/opencode/limit-fallback.json` and applied
without a restart. The **Test connection** button lists the models exposed by the
configured server.

## Commands

| Command | Action |
| --- | --- |
| `/local` | Switch the current session to the local model and continue the task |
| `/local-setup` | Print the settings URL and current parameters |
| `/compact` | Manual compaction (always available) |

## How it works

1. OpenCode sends requests to the shim at `127.0.0.1:1236/v1`.
2. The shim builds the system prompt in this order: command instructions,
   OpenCode's system prompt, tool protocol. The user message follows.
3. The request is forwarded to the local server.
4. Tokens are streamed to OpenCode as they arrive. Tool calls are parsed from
   the response and returned as OpenAI `tool_calls`, including over SSE.
5. If the local server reports a context overflow, the shim trims older messages
   and retries.

Automatic compaction is disabled on purpose. The local model has a small context
window, so OpenCode would otherwise compact the session on every switch.

## Limitations

- A 7B model occasionally picks the wrong tool or invents output; this is a model
  limitation, not a parser bug.
- The 32k context window means long sessions are trimmed by the shim.
- Switching is manual: the plugin only reports quota errors.

## License

MIT. See [LICENSE](LICENSE).

---

# opencode-local-fallback (Русский)

Плагин для OpenCode V2: когда у облачной модели заканчивается лимит, сессия
переключается на локальную модель и продолжает работу с файлами через tool calls.

## Возможности

- Ловит `QuotaExceeded`, HTTP 429, `Free usage limit reached`, `rate limit` и
  `insufficient credits`.
- Не переключает модель сам: пишет уведомление и ждёт команду `/local`.
- Поднимает локальный OpenAI-совместимый шим на `127.0.0.1:1236`, который
  превращает текстовые tool-call'ы Qwen в настоящие `tool_calls`.
- Передаёт весь список инструментов, который присылает OpenCode: локальная модель
  получает те же команды, что и облачная.
- Стримит токены в OpenCode по мере генерации, а не ждёт готовый ответ целиком.
- Понимает `<tool_call>{...}</tool_call>`, голый JSON, `json`-блоки,
  `{"tool_calls":[...]}`, `<function=...>` и код-блоки `sh` / `ts path=...`.
- Отправляет инструкции о командах и инструментах перед сообщением пользователя.
- При переполнении контекста урезает историю и повторяет запрос.
- Имеет веб-интерфейс настроек на `http://127.0.0.1:1236/`.

## Требования

- OpenCode V2.
- Локальный OpenAI-совместимый сервер: LM Studio (порт 1235), Ollama (11434) или
  llama.cpp (8080).
- Модель, способная работать с кодом: рекомендуется `qwen2.5-coder-7b-instruct`
  или больше.
- Свободный порт 1236 для шима.

## Установка

Скопируй папку плагина:

```powershell
# Windows
Copy-Item -Recurse .\plugins\limit-fallback "$env:USERPROFILE\.config\opencode\plugins\limit-fallback"
```

```bash
# Linux / macOS
cp -r ./plugins/limit-fallback ~/.config/opencode/plugins/limit-fallback
```

Или запусти установщик:

```powershell
.\install.ps1
```

```bash
./install.sh
```

Добавь провайдера и отключи автокомпактизацию в
`~/.config/opencode/opencode.json` (готовый файл — `opencode.example.json`):

```json
{
  "compaction": { "auto": false },
  "providers": {
    "localqwen": {
      "name": "Local Qwen (LM Studio)",
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": {
        "baseURL": "http://127.0.0.1:1236/v1",
        "apiKey": "local-shim"
      },
      "models": {
        "qwen2.5-coder-7b-instruct": {
          "name": "Qwen2.5 Coder 7B (local)",
          "capabilities": { "tools": true, "input": ["text"], "output": ["text"] },
          "limit": { "context": 32768, "output": 4096 }
        }
      }
    }
  }
}
```

Перезапуск не нужен: OpenCode подхватывает плагины и конфиг на лету.

## Настройка

Запусти локальный сервер с моделью и открой `http://127.0.0.1:1236/` (или выполни
`/local-setup` в OpenCode).

| Поле | Описание |
| --- | --- |
| Путь / URL до локального сервера | `http://127.0.0.1:1235/v1` для LM Studio, `http://127.0.0.1:11434/v1` для Ollama. Пусто — автопоиск портов 1234, 1235, 11434 и 8080. |
| Имя модели | Например `qwen2.5-coder-7b-instruct`. |
| Максимум токенов ответа | Ограничен 32768. |
| JSON-режим | По умолчанию выключен; Qwen2.5-Coder работает лучше без `response_format`. |

Настройки хранятся в `~/.local/share/opencode/limit-fallback.json` и применяются
без перезапуска. Кнопка **«Проверить подключение»** показывает модели сервера.

## Команды

| Команда | Действие |
| --- | --- |
| `/local` | Переключить сессию на локальную модель и продолжить задачу |
| `/local-setup` | Показать адрес настроек и текущие параметры |
| `/compact` | Ручная компактизация (доступна всегда) |

## Как это работает

1. OpenCode отправляет запросы в шим `127.0.0.1:1236/v1`.
2. Шим собирает системный промпт: инструкция о командах, системный промпт
   OpenCode, протокол инструментов. Сообщение пользователя идёт после.
3. Запрос уходит на локальный сервер.
4. Токены стримятся в OpenCode по мере поступления. Tool-call'ы из ответа
   возвращаются как OpenAI `tool_calls`, в том числе через SSE.
5. При переполнении контекста шим урезает старые сообщения и повторяет запрос.

Автокомпактизация отключена намеренно: у локальной модели маленький контекст, и
OpenCode сжимал бы сессию при каждом переключении.

## Ограничения

- 7B иногда выбирает не тот инструмент или выдумывает вывод — это ограничение
  модели, а не парсера.
- Контекст 32k: длинные сессии урезаются шимом.
- Переключение ручное: плагин только сообщает о лимите.

## Лицензия

MIT. См. [LICENSE](LICENSE).
