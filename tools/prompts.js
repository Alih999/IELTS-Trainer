// Prints the picture prompt of each topic, or of one: node tools/prompts.js [topic id]
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { SCENES, TOPICS, prompt } = new Function(read('topics.js') + read('pictures.js') + ';return { SCENES, TOPICS, prompt: sheetPrompt }')();
for (const id of process.argv[2] ? [process.argv[2]] : Object.keys(SCENES)) console.log(`## ${TOPICS.find(t => t.id === id).t}\n\n${prompt(id)}\n`);
