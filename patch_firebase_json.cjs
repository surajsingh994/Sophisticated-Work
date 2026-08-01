const fs = require('fs');
let data = JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
data.storage = { rules: "storage.rules" };
fs.writeFileSync('firebase.json', JSON.stringify(data, null, 2));
