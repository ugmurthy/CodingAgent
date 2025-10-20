const OpenAI = require('openai');
const readline = require('readline');
const Agent = require('./agent');
const tools = require('./tools');

if (!process.env.OPENROUTER_API_KEY) {
  console.error('Please set OPENROUTER_API_KEY environment variable');
  process.exit(1);
}

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function getUserMessage() {
  return new Promise((resolve) => {
    rl.question('\x1b[94mYou\x1b[0m: ', (input) => {
      const trimmed = input.trim();
      if (trimmed === '') resolve(null); // Empty input to exit
      resolve(trimmed);
    });
  });
}

async function main() {
  const agent = new Agent(client, getUserMessage, tools);
  try {
    await agent.run();
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    rl.close();
    process.exit(0);
  }
}

main();
