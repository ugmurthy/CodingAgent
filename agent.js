const OpenAI = require('openai');

class Agent {
  constructor(client, getUserMessage, tools) {
    this.client = client;
    this.getUserMessage = getUserMessage;
    this.tools = tools;
  }

  async run() {
    const conversation = [];
    console.log("Chat with Claude (use 'ctrl-c' to quit)");

    let readUserInput = true;
    while (true) {
      if (readUserInput) {
        const userInput = await this.getUserMessage();
        if (!userInput) break; // Assuming null/undefined on EOF
        const userMessage = { role: 'user', content: userInput };
        conversation.push(userMessage);
      }

      const message = await this.runInference(conversation);
      conversation.push(message);

      let toolResults = [];
      // Handle text content
      if (message.content && typeof message.content === 'string') {
        console.log(`\x1b[93mClaude\x1b[0m: ${message.content}`);
      }

      // Handle tool calls
      if (message.tool_calls) {
        for (const toolCall of message.tool_calls) {
          try {
            const args = JSON.parse(toolCall.function.arguments || '{}');
            const result = await this.executeTool(toolCall.id, toolCall.function.name, args);
            toolResults.push(result);
          } catch (parseError) {
            const result = {
              role: 'tool',
              tool_call_id: toolCall.id,
              content: `Failed to parse tool arguments: ${parseError.message}`,
            };
            toolResults.push(result);
          }
        }
      }

      if (toolResults.length === 0) {
        readUserInput = true;
      } else {
        readUserInput = false;
        conversation.push(...toolResults);
      }
    }
  }

  async runInference(conversation) {
    const openaiTools = this.tools.map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema,
      },
    }));

    const requestParams = {
      model: 'anthropic/claude-3-5-sonnet-20241022',
      messages: conversation,
      tools: openaiTools,
      tool_choice: 'auto',
      max_tokens: 1024,
    };

    try {
      const response = await this.client.chat.completions.create(requestParams);
      return response.choices[0].message;
    } catch (error) {
      throw new Error(`API Error: ${error.response ? error.response.status + ' ' + JSON.stringify(error.response.data) : error.message}`);
    }
  }

  async executeTool(id, name, input) {
    const tool = this.tools.find(t => t.name === name);
    if (!tool) {
      return {
        role: 'tool',
        tool_call_id: id,
        content: 'Tool not found',
      };
    }

    console.log(`\x1b[92mtool\x1b[0m: ${name}(${JSON.stringify(input)})`);
    try {
      const response = await tool.function(input);
      return {
        role: 'tool',
        tool_call_id: id,
        content: response,
      };
    } catch (error) {
      return {
        role: 'tool',
        tool_call_id: id,
        content: error.message,
      };
    }
  }
}

module.exports = Agent;
