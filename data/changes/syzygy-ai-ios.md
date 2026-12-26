
### Added
- `OpenAICompatibleProvider` and `OpenAICompatibleConfig`, with `URLSessionTransport` and the replaceable `AITransport`.
- `Agent`, a tool-calling loop with approval, per-tool and per-run timeouts, step and token limits, and `AgentStopReason` / `AgentStepStatus`.
- `LLMStreamEvent`; `ContentPart` and `ImageSource` (images, files, thinking); `ToolDefinition`; `ToolChoice`; `ResponseFormat`.
- `LLMRequest.timeoutMs`; `LLMResponse.parts`, `rawFinishReason` and `id`; `TokenUsage.cachedPromptTokens` and `reasoningTokens`; `FinishReason.unknown`.
- `ToolCall.invalidArguments`; `AgentTool.requiresApproval` and `timeoutMs`; `JSONValue.parse`, `stringify()` and typed accessors.

### Changed
- **BREAKING:** `LLMMessage.content` is replaced by `parts`, and `toolCalls` is no longer optional. Migration: read `message.text`; `LLMMessage(role:content:)` still works; pass `[]` instead of `nil`.
- **BREAKING:** `LLMRequest.tools` is `[ToolDefinition]` (was `[AgentTool]?`) and comes before `requestId`. Migration: `tools: agentTools.map(\.definition)`.
- **BREAKING:** `LLMResponse.toolCalls` is never `nil`. Migration: check `toolCalls.isEmpty`.
- **BREAKING:** `LLMProvider.stream` yields `LLMStreamEvent`; `LLMChunk` and `StreamContract` are removed. Migration: switch over the events (`.textDelta` carries what `chunk.content` did).
- **BREAKING:** `AIError` is a struct with `code`, `message`, `status`, `retryAfterMs` and `cause` (was an enum). Migration: `catch let error as AIError` then `switch error.code`; `authenticationFailure` is `.authentication`, `networkError` is `.network`, `providerFailure` is `.provider`, and construction is `AIError(.provider, "message")`.
- **BREAKING:** `AgentStep` is `toolCall`, `result`, `status`; `action`, `input`, `structuredInput`, `output` and `metadata` are removed. Migration: use `toolCall.name`, `toolCall.arguments`, `result.output`, `result.metadata`.
- **BREAKING:** `AgentRequest.maxSteps` now counts model calls. Migration: allow one call more than the number of tool rounds you expect.
- **BREAKING:** `SyzygyAIVersion` is removed. Migration: use `SyzygyAI.version`.
- **BREAKING:** `FinishReason` gains `unknown`. Migration: handle it in exhaustive switches.
- `AgentRequest` gains `history`, `maxTotalTokens` and `timeoutMs`; `AgentResult` gains `stopReason` and `messages`; `ToolResult` is `Equatable`.
- Minimum `syzygy-foundation-ios` is 3.5.0.

