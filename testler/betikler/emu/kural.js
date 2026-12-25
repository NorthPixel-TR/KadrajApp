/* app.js'teki rulesText'i (panelde kopyalanan kurallar) yönetici kimliği "yonetici1" ile yazdırır */
const s = require('fs').readFileSync(require('path').join(__dirname, '../../../app.js'), 'utf8');
const i = s.indexOf('let rulesText=(ids=[])=>`'), j = s.indexOf('}`;', i) + 3; const k = s.indexOf('const rulesText51=rulesText;'), m = s.indexOf(' return t};', k) + 11;
process.stdout.write(new Function(s.slice(i, j) + s.slice(k, m) + ';return rulesText(["yonetici1"])')());
