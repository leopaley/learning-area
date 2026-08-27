'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const FakeElement = require('./helpers/fake-element');
const loadBrowserScript = require('./helpers/load-browser-script');

const scriptPath = 'javascript/apis/video-audio/finished/custom-player.js';

function loadPlayer() {
  const media = Object.assign(new FakeElement(), {
    currentTime: 0,
    duration: 120,
    paused: true,
    pauseCalls: 0,
    playCalls: 0,
    pause() {
      this.pauseCalls++;
      this.paused = true;
    },
    play() {
      this.playCalls++;
      this.paused = false;
    }
  });
  media.setAttribute('controls', '');

  const controls = new FakeElement();
  const play = new FakeElement();
  const stop = new FakeElement();
  const rwd = new FakeElement();
  const fwd = new FakeElement();
  const timerWrapper = Object.assign(new FakeElement(), { clientWidth: 200 });
  const timer = new FakeElement();
  const timerBar = new FakeElement();
  const elements = {
    video: media,
    '.controls': controls,
    '.play': play,
    '.stop': stop,
    '.rwd': rwd,
    '.fwd': fwd,
    '.timer': timerWrapper,
    '.timer span': timer,
    '.timer div': timerBar
  };
  const intervals = [];
  const clearedIntervals = [];
  const context = loadBrowserScript(scriptPath, {
    document: {
      querySelector(selector) {
        return elements[selector];
      }
    },
    setInterval(callback, delay) {
      const interval = { callback, delay };
      intervals.push(interval);
      return interval;
    },
    clearInterval(interval) {
      clearedIntervals.push(interval);
    }
  });

  return {
    clearedIntervals,
    context,
    controls,
    fwd,
    intervals,
    media,
    play,
    rwd,
    stop,
    timer,
    timerBar
  };
}

test('initializes custom controls and toggles playback', () => {
  const player = loadPlayer();

  assert.equal(player.media.getAttribute('controls'), undefined);
  assert.equal(player.controls.style.visibility, 'visible');

  player.play.dispatch('click');
  assert.equal(player.play.getAttribute('data-icon'), 'u');
  assert.equal(player.media.playCalls, 1);

  player.play.dispatch('click');
  assert.equal(player.play.getAttribute('data-icon'), 'P');
  assert.equal(player.media.pauseCalls, 1);
});

test('rewinds and fast-forwards until playback boundaries', () => {
  const player = loadPlayer();

  player.media.currentTime = 10;
  player.rwd.dispatch('click');
  assert.equal(player.rwd.classList.contains('active'), true);
  assert.equal(player.intervals[0].delay, 200);

  player.intervals[0].callback();
  assert.equal(player.media.currentTime, 7);

  player.rwd.dispatch('click');
  assert.equal(player.rwd.classList.contains('active'), false);
  assert.equal(player.media.playCalls, 1);

  player.fwd.dispatch('click');
  assert.equal(player.fwd.classList.contains('active'), true);
  assert.equal(player.intervals[1].delay, 200);

  player.intervals[1].callback();
  assert.equal(player.media.currentTime, 10);

  player.media.currentTime = 118;
  player.intervals[1].callback();
  assert.equal(player.media.currentTime, 0);
  assert.equal(player.fwd.classList.contains('active'), false);
  assert.equal(player.play.getAttribute('data-icon'), 'P');
});

test('stops playback and formats the timer and progress bar', () => {
  const player = loadPlayer();

  player.media.currentTime = 65;
  player.media.duration = 130;
  player.media.dispatch('timeupdate');

  assert.equal(player.timer.textContent, '01:05');
  assert.equal(player.timerBar.style.width, '100px');

  player.media.currentTime = 754;
  player.media.duration = 1000;
  player.media.dispatch('timeupdate');
  assert.equal(player.timer.textContent, '12:34');

  player.stop.dispatch('click');
  assert.equal(player.media.currentTime, 0);
  assert.equal(player.media.paused, true);
});
