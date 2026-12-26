
### Breaking Changes
Each entry ends with how to migrate.
- **BREAKING:** requires `syzygy-foundation-rn` `>=3.5.0`. *Migrate:* upgrade Foundation.
- **BREAKING:** `LLMMessage` is a class with `parts` instead of `content: string`; `toolCalls` is always an array. *Migrate:* use `new LLMMessage(role, 'text', { toolCalls })` and read `message.text`.
- **BREAKING:** `LLMRequest.tools` takes `ToolDefinition[]`. *Migrate:* nothing for `AgentTool` objects; they are definitions.
- **BREAKING:** `LLMResponse` requires `parts` and `toolCalls` (never absent). *Migrate:* custom providers return both; check `toolCalls.length`.
- **BREAKING:** `FinishReason` values `tool_call` and `content_filter` are now `toolCall` and `contentFilter`; `unknown` is added. *Migrate:* rename and handle `unknown`.
- **BREAKING:** `LLMChunk` is removed; `LLMProvider.stream` yields `LLMStreamEvent`. *Migrate:* switch on `event.type`; read `textDelta.text` and `done.response`.
- **BREAKING:** `StreamContract`, `ChunkPhase`, `FinalPhase` and `StreamPhase` are removed. *Migrate:* delete the imports.
- **BREAKING:** `AIError` codes `authentication_failure`, `network_error` and `provider_failure` are now `authentication`, `network` and `provider`; new codes are added. *Migrate:* rename and handle the new codes.
- **BREAKING:** the `AIError` constructor is `(code, message, { status, retryAfterMs, cause })`. *Migrate:* replace `new AIError(c, m, 5000)` with `new AIError(c, m, { retryAfterMs: 5000 })`.
- **BREAKING:** `AgentTool.execute` takes a `JSONObject`, and `inputSchema` is a `JSONObject`; `ToolInput` and `ToolSchema` are removed. *Migrate:* use `JSONObject` and the `JSONValue` accessors.
- **BREAKING:** `AgentStep` is `{ toolCall, result, status }`; `action`, `input`, `output` and `metadata` are removed. *Migrate:* use `toolCall.name`, `toolCall.arguments`, `result.output`, `result.metadata`.
- **BREAKING:** `AgentResult` requires `stopReason` and `messages`. *Migrate:* custom `AgentProtocol` implementations set both.
- **BREAKING:** `AgentRequest.maxSteps` means the maximum number of model calls; tool calls from the last call are not run. *Migrate:* allow one more step than the number of tool rounds you need.

### Added
- `OpenAICompatibleProvider` for Chat Completions servers, with `HttpTransport` and the default `XhrTransport`
- `Agent`, with approval, per-tool and per-run timeouts, token limit and history
- `ContentPart` (text, image, file, thinking), `ToolDefinition`, `ToolChoice`, `ResponseFormat`
- `LLMRequest.toolChoice`, `responseFormat`, `timeoutMs` and `signal`; `AgentRequest.history`, `maxTotalTokens`, `timeoutMs` and `signal`
- `TokenUsage.cachedPromptTokens` and `reasoningTokens`; `LLMResponse.rawFinishReason` and `id`
- `JSONValue.parse`, `stringify` and typed accessors
- `SYZYGY_AI_VERSION`

