// Claude (Anthropic) yolu kullanılmazken köprüyü küçültmek için yer tutucu: esbuild --alias:@anthropic-ai/sdk=./tools/anthropic-stub.js
class E extends Error {}
export default class Anthropic { constructor() { throw new Error("claude_off"); } }
for (const n of ["APIError","APIConnectionError","AuthenticationError","BadRequestError","PermissionDeniedError","RateLimitError"]) Anthropic[n] = class extends E {};
