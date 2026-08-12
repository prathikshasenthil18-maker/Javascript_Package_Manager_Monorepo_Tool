const d = require("../src");
if (!String(d.run()).includes("hello")) process.exit(1);
console.log("demo-app ok");
