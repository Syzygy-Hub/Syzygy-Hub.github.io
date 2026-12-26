
### Breaking Changes
- **BREAKING:** Requires `syzygy_foundation_flutter` `^3.5.0`. *Migration:* update the Foundation constraint.
- **BREAKING:** `LLMMessage.content` (`String`) is replaced by `parts` (`List<ContentPart>`). *Migration:* use `LLMMessage.fromText(role, text)` and read `message.text`.
- **BREAKING:** `LLMMessage.toolCalls` is a non-null list (default empty). *Migration:* replace null checks with `isEmpty`.
- **BREAKING:** `MessageRole` values are reordered to `system`, `user`, `assistant`, `tool`. *Migration:* use names, never `index`.
- **BREAKING:** `LLMRequest.tools` is `List<ToolDefinition>` (default empty), not `List<AgentTool>?`. *Migration:* pass `tool.definition`.
- **BREAKING:** `LLMResponse(content:)` is replaced by `parts`; `content` is now read from the text parts; `toolCalls` is never null. *Migration:* construct with `parts: [TextPart(text)]` and check `toolCalls.isEmpty`.
- **BREAKING:** `FinishReason` has a new value, `unknown`. *Migration:* add a case to exhaustive switches.
- **BREAKING:** `LLMProvider.stream` returns `Stream<LLMStreamEvent>`; `LLMChunk` and `StreamContract` are removed. *Migration:* switch on the events; `StreamDone` carries the whole response.
- **BREAKING:** `AIError` is one class with a string `code`; `AuthenticationFailure`, `RateLimited`, `AINetworkError`, `InvalidRequest`, `ProviderFailure` and `Cancelled` are removed. *Migration:* catch `AIError` and compare `code` with `AIErrorCode` values.
- **BREAKING:** `AgentTool` is an abstract class to extend, with `definition` and `execute(JsonMap)`; `name`, `description`, `inputSchema`, `ToolSchema` and `ToolInput` are removed. *Migration:* `extends AgentTool` and return a `ToolDefinition`.
- **BREAKING:** `AgentStep` is now `toolCall`, `result` and `status`; `action`, `input`, `output` and `metadata` are removed. *Migration:* use `toolCall.name`, `toolCall.arguments`, `result.output`, `result.metadata`.
- **BREAKING:** `AgentRequest.maxSteps` means the maximum number of model calls. *Migration:* allow one call more than the number of tool rounds you expect.

### Added
- `OpenAICompatibleProvider` for `/chat/completions` servers, with completion, streaming and an injectable `AITransport` (`dart:io` by default; web needs a custom one)
- `Agent`, a tool-calling loop with approval, timeouts, step and token limits
- `ContentPart` (`TextPart`, `ImagePart`, `FilePart`, `ThinkingPart`), `ToolDefinition`, `ToolChoice`, `ResponseFormat`, `AICancellationToken`
- `LLMRequest.toolChoice`, `responseFormat`, `timeoutMs`, `cancellationToken`
- `LLMResponse.parts`, `rawFinishReason`, `id`; `TokenUsage.cachedPromptTokens`, `reasoningTokens`
- `ToolCall.invalidArguments`; `JsonValue.parse`, `from`, `stringify`, `toDart` and typed accessors
- `AgentRequest.history`, `maxTotalTokens`, `timeoutMs`, `cancellationToken`; `AgentResult.stopReason`, `messages`

