'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadBrowserScript(relativePath, globals) {
  const filename = path.resolve(__dirname, '..', '..', relativePath);
  const context = vm.createContext(globals);
  const script = new vm.Script(fs.readFileSync(filename, 'utf8'), { filename });

  script.runInContext(context);

  return context;
}

module.exports = loadBrowserScript;
