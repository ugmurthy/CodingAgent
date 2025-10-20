# Implementation Plan: Building a CLI Coding Agent in JavaScript/Node.js (Using OpenRouter)

Based on the article "How to Build an Agent" (originally in Golang), this plan translates the concept to JavaScript/Node.js using OpenRouter for Claude access. The agent is a conversational CLI tool that uses tools to read, list, and edit files.

## Key Architectural Differences (Golang → JavaScript with OpenRouter)
- **Language/Async Handling**: Golang is synchronous; Node.js uses `async/await` for API calls and file operations.
- **SDK**: Use `openai` npm package with `baseURL` set to `'https://openrouter.ai/api/v1'` for OpenRouter compatibility.
- **Tool Schemas**: Use `jsonschema` npm package to define input schemas.
- **File Operations**: Use Node.js `fs/promises` for async file I/O.
- **CLI Input**: Use `readline` for stdin handling.
- **Environment**: Set `OPENROUTER_API_KEY` as env var.
- **Tool Execution**: Async loop with tool detection and execution.
- **Boilerplate**: Less type-heavy in JS; focus on objects, functions, and JSON.

## High-Level Overview
The agent will:
- Maintain a conversation with Claude via OpenRouter.
- Provide tools for file operations (read, list, edit).
- Detect tool requests, execute them, and feed results back.
- Run as a CLI tool via stdin/stdout.

## Step-by-Step Implementation Plan

1. **Project Setup (High Priority)**
   - Initialize Node.js project with `pnpm init -y`.
   - Create structure: `index.js`, `agent.js`, `tools.js`, `package.json`.
   - Add `.gitignore`.

2. **Install Dependencies (High Priority)**
   - `pnpm add openai` (for OpenRouter API).
   - `pnpm add jsonschema` (for tool schemas).
   - Built-ins: `fs/promises`, `readline`, `path`.

3. **Create Agent Class (High Priority)**
   - `Agent` class in `agent.js`: constructor with OpenAI client, getUserMessage, tools.
   - `run()` method: async conversation loop.
   - In `index.js`: Instantiate OpenAI client with OpenRouter baseURL and API key.

4. **Implement Core Tools (High Priority)**
   - Tools in `tools.js`: read_file, list_files, edit_file.
   - Use `jsonschema` for input parameters.
   - Async functions for execution.

5. **Handle Tool Calls in Conversation Loop (High Priority)**
   - Detect `tool_calls` in response.
   - Execute tools, append results to conversation.

6. **Add CLI Interface (High Priority)**
   - Use `readline` for user input.
   - Colorize output with ANSI codes.

7. **Test Basic Functionality (Medium Priority)**
   - Test file ops and tool calls.

8. **Add Error Handling (Medium Priority)**
   - Handle API and file errors.

9. **Optimize and Refine (Low Priority)**
   - Add more tools, refine descriptions.

## Prerequisites
- Node.js 18+.
- OpenRouter API key as `OPENROUTER_API_KEY`.
- Model: `anthropic/claude-3.7-sonnet`.

## Expected Code Volume
~400 lines across 3-4 files.
