'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const FakeElement = require('./helpers/fake-element');
const loadBrowserScript = require('./helpers/load-browser-script');

const scriptPath = 'javascript/introduction-to-js-1/assessment-finished/main.js';

function loadStoryGenerator() {
  const customName = Object.assign(new FakeElement(), { value: '' });
  const randomize = new FakeElement();
  const story = new FakeElement();
  const uk = Object.assign(new FakeElement(), { checked: false });
  const math = Object.create(Math);
  math.random = () => 0;

  const context = loadBrowserScript(scriptPath, {
    document: {
      getElementById(id) {
        return { customname: customName, uk }[id];
      },
      querySelector(selector) {
        return { '.randomize': randomize, '.story': story }[selector];
      }
    },
    Math: math
  });

  return { context, customName, randomize, story, uk };
}

test('selects a deterministic random value and renders the default story', () => {
  const generator = loadStoryGenerator();

  assert.equal(generator.context.randomValueFromArray(['first', 'second']), 'first');

  generator.randomize.dispatch('click');
  assert.match(generator.story.textContent, /Willy the Goblin/);
  assert.match(generator.story.textContent, /the soup kitchen/);
  assert.match(generator.story.textContent, /spontaneously combusted/);
  assert.match(generator.story.textContent, /Bob/);
  assert.match(generator.story.textContent, /94 fahrenheit/);
  assert.equal(generator.story.style.visibility, 'visible');
});

test('uses a custom name and converts measurements for UK readers', () => {
  const generator = loadStoryGenerator();

  generator.customName.value = 'Leonardo';
  generator.uk.checked = true;
  generator.randomize.dispatch('click');

  assert.match(generator.story.textContent, /Leonardo/);
  assert.match(generator.story.textContent, /34 centigrade/);
  assert.match(generator.story.textContent, /21 stone/);
  assert.doesNotMatch(generator.story.textContent, /Bob|94 fahrenheit|300 pounds/);
});
