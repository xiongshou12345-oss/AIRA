# Aira Architecture

## Current stage
The repository currently contains a static web prototype. It does not yet connect to an AI model.

## Planned layers
1. Interface: responsive chat screen suitable for iPhone.
2. Conversation engine: a replaceable model adapter.
3. Persona: system instructions stored separately from application code.
4. Memory: user-controlled, inspectable, editable, exportable, and deletable memory.
5. Voice: speech input and spoken responses, added after text chat is stable.

## Privacy and safety
- Do not expose private model-service credentials in browser code.
- Do not expose a local model server directly to the public internet.
- Clearly indicate where conversation data is stored.
- Provide controls to clear local conversation data.
