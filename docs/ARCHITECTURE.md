# Aira Architecture

## Current implementation
- Static mobile interface hosted by GitHub Pages.
- Browser-local inference through WebLLM and WebGPU; no model API key or inference server.
- Initial model: Qwen2.5-0.5B-Instruct-q4f16_1-MLC (small starter model; not a high-capability assistant).
- Conversation history is stored in the browser's localStorage and can be cleared from the interface.
- WebLLM downloads model assets from its model host on first use and caches them in browser storage. The first download requires internet.
- The service worker caches the app shell only; model weights use WebLLM's own browser cache.

## Device requirements and limitations
- Requires a secure HTTPS origin and a browser with WebGPU. Safari 26 on iOS 26 supports WebGPU; older iOS/Safari versions may not.
- A model's estimated memory use is not the same as total app memory. iOS may terminate a tab under memory pressure.
- Keep the page open while the model is running. Browser storage can be cleared by iOS or by the user.
- Model inference stays on-device after model assets are downloaded. Network traffic is still used to fetch the application and model files.
- This browser PWA is not a native iOS application and cannot guarantee continuous background operation.

## Planned layers
1. Interface: responsive chat screen suitable for iPhone.
2. Conversation engine: replaceable local model adapter.
3. Persona: Aira system instructions stored separately from application code.
4. Memory: user-controlled, inspectable, editable, exportable, and deletable memory.
5. Voice: speech input and spoken responses, added after text chat is stable.

## Privacy and safety
- No API credentials are embedded in the client.
- Do not expose private model-service credentials in browser code.
- Do not expose a local model server directly to the public internet.
- Clearly indicate where conversation data is stored.
- Provide controls to clear local conversation data.
