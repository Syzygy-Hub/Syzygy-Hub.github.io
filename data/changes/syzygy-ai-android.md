
### Breaking Changes
- **BREAKING:** `LLMMessage(role, content)` is now `LLMMessage(role, parts)`; `content` is gone and `toolCalls` is a non-null list. Migration: `LLMMessage(role, "text")` still works; read `message.text`.
- **BREAKING:** `LLMMessage.Role` is now the top-level `Role`. Migration: replace `LLMMessage.Role.USER` with `Role.USER`.
- **BREAKING:** `LLMRequest.tools` is `List<ToolDefinition>` (never null) and the constructor's parameter order changed. Migration: pass `agentTools.map { it.definition }` and use named arguments.
- **BREAKING:** `LLMResponse.content` is now computed from `parts`, `toolCalls` is never null, and `FinishReason` gains `UNKNOWN`. Migration: use `toolCalls.isEmpty()`, add the `UNKNOWN` branch, and use `copy(parts = ...)` instead of `copy(content = ...)`.
- **BREAKING:** `LLMProvider.stream` returns `Flow<LLMStreamEvent>`; `LLMChunk` and `StreamContract` are removed. Migration: collect `TextDelta` for text and `Done` for the final response.
- **BREAKING:** `AIError` is one class with a `code` instead of a sealed hierarchy. Migration: replace `is AIError.RateLimited` with `e.code == AIErrorCode.RATE_LIMITED` (and likewise for the others).
- **BREAKING:** `AgentTool` is `(definition, requiresApproval, timeoutMs, execute)`; `execute` takes a `JSONObject`, and `ToolSchema` and `ToolInput` are removed. Migration: give the schema as `JSONValue` and read arguments with `stringOrNull`, `intOrNull` and similar.
- **BREAKING:** `AgentStep` is `(toolCall, result, status)`; `action`, `input`, `output` and `metadata` are removed. Migration: use `toolCall.name`, `toolCall.arguments`, `result.output` and `result.metadata`.
- **BREAKING:** `AgentRequest` gains `history`, `maxTotalTokens` and `timeoutMs` before `metadata`, changing positional order. Migration: use named arguments. `maxSteps` now counts model calls.
- **BREAKING:** Minimum Foundation is 3.5.0 (and kotlinx-coroutines 1.9.0).

### Added
- `OpenAICompatibleProvider` and `OpenAICompatibleConfig`.
- `HttpTransport` with the default `HttpUrlConnectionTransport`.
- `Agent`, with approval, per-tool and run timeouts, and step and token limits; `AgentResult.stopReason` and `messages`.
- `ContentPart`, `ToolDefinition`, `ToolChoice`, `ResponseFormat`, `LLMStreamEvent`, `AIErrorCode`, `AICancellationException`.
- `ToolCall.invalidArguments`; cached and reasoning counts on `TokenUsage`; `LLMResponse.parts`, `rawFinishReason` and `id`.
- `JSONValue.parse`, `parseOrNull`, `stringify` and typed accessors.

