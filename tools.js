const fs = require('fs/promises');
const path = require('path');

// Manually define JSON schemas for tool inputs
const readFileSchema = {
  type: 'object',
  properties: {
    path: {
      type: 'string',
      description: 'The path to the file to read',
    },
  },
  required: ['path'],
};

const listFilesSchema = {
  type: 'object',
  properties: {
    path: {
      type: 'string',
      description: 'Optional path to list files from, defaults to current directory',
    },
  },
  required: [], // path is optional
};

const editFileSchema = {
  type: 'object',
  properties: {
    path: {
      type: 'string',
      description: 'The path to the file to edit',
    },
    old_str: {
      type: 'string',
      description: 'The string to search for and replace. If empty, creates a new file.',
    },
    new_str: {
      type: 'string',
      description: 'The replacement string',
    },
  },
  required: ['path', 'old_str', 'new_str'],
};

async function readFile(input) {
  const { path } = input;
  try {
    const content = await fs.readFile(path, 'utf-8');
    return content;
  } catch (error) {
    throw new Error(`Failed to read file: ${error.message}`);
  }
}

async function listFiles(input) {
  const dir = input.path || '.';
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files = entries.map(entry => {
      const fullPath = path.join(dir, entry.name);
      return entry.isDirectory() ? `${entry.name}/` : entry.name;
    });
    return JSON.stringify(files);
  } catch (error) {
    throw new Error(`Failed to list files: ${error.message}`);
  }
}

async function editFile(input) {
  const { path, old_str, new_str } = input;
  try {
    let content;
    try {
      content = await fs.readFile(path, 'utf-8');
    } catch (readError) {
      if (readError.code === 'ENOENT' && old_str === '') {
        // File doesn't exist and old_str is empty, create new file
        await fs.writeFile(path, new_str, 'utf-8');
        return 'File created successfully';
      }
      throw readError;
    }

    if (old_str === '') {
      // old_str is empty, but file exists, perhaps append or something, but for now, error
      throw new Error('old_str is empty but file already exists');
    }

    if (content.includes(old_str)) {
      content = content.replace(old_str, new_str);
      await fs.writeFile(path, content, 'utf-8');
      return 'File edited successfully';
    } else {
      throw new Error('old_str not found in file');
    }
  } catch (error) {
    throw new Error(`Failed to edit file: ${error.message}`);
  }
}

const tools = [
  {
    name: 'read_file',
    description: 'Read the contents of a file at the given path.',
    inputSchema: readFileSchema,
    required: ['path'],
    function: readFile,
  },
  {
    name: 'list_files',
    description: 'List files and directories at the given path. If no path provided, lists current directory.',
    inputSchema: listFilesSchema,
    required: [], // path is optional
    function: listFiles,
  },
  {
    name: 'edit_file',
    description: 'Edit a file by replacing old_str with new_str. If old_str is empty, creates a new file.',
    inputSchema: editFileSchema,
    required: ['path', 'old_str', 'new_str'],
    function: editFile,
  },
];

module.exports = tools;
