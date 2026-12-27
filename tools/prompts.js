// Prints the picture prompt of each topic, or of one: node tools/prompts.js [topic id]
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const { SCENES, TOPICS } = new Function(read('topics.js') + read('pictures.js') + ';return { SCENES, TOPICS }')();
const PLACE = ['Top row, first from left', 'Top row, second', 'Top row, third', 'Top row, fourth', 'Bottom row, first from left', 'Bottom row, second', 'Bottom row, third', 'Bottom row, fourth'];
const prompt = id => `Create one wide image, 2:1 (for example 2048 x 1024 pixels), divided into 8 equal square panels: 4 columns and 2 rows. Thin, straight white lines separate the panels, and every scene stays completely inside its own panel.

Style for all panels: a warm, modern editorial illustration with clean shapes, soft light and a little paper texture. Use the same colours everywhere: deep navy, sunny yellow, orange, green and light cream. One large, clear subject in the centre, a simple background, and a playful, slightly surreal idea that is understood in one second on a small phone screen.

${SCENES[id].map((s, i) => `${i + 1}. ${PLACE[i]}: ${s}.`).join('\n')}

Do not write any words, letters, numbers, labels, captions, logos or watermarks anywhere in the image. Draw correct hands and faces, and invented people of different ages who do not resemble anyone real.`;
module.exports = { prompt, TOPICS, SCENES };
if (require.main === module) for (const id of process.argv[2] ? [process.argv[2]] : Object.keys(SCENES)) console.log(`## ${TOPICS.find(t => t.id === id).t}\n\n${prompt(id)}\n`);
