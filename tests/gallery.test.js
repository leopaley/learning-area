'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const FakeElement = require('./helpers/fake-element');
const loadBrowserScript = require('./helpers/load-browser-script');

const scriptPath = 'javascript/building-blocks/gallery/main.js';

function loadGallery() {
  const displayedImage = new FakeElement();
  const thumbBar = new FakeElement();
  const button = new FakeElement();
  const overlay = new FakeElement();
  const elements = {
    '.displayed-img': displayedImage,
    '.thumb-bar': thumbBar,
    button,
    '.overlay': overlay
  };

  button.setAttribute('class', 'dark');

  loadBrowserScript(scriptPath, {
    document: {
      createElement() {
        return new FakeElement();
      },
      querySelector(selector) {
        return elements[selector];
      }
    }
  });

  return { button, displayedImage, overlay, thumbBar };
}

test('builds thumbnails and displays the selected image', () => {
  const gallery = loadGallery();

  assert.equal(gallery.thumbBar.children.length, 5);
  assert.deepEqual(
    gallery.thumbBar.children.map(image => image.getAttribute('src')),
    [
      'images/pic1.jpg',
      'images/pic2.jpg',
      'images/pic3.jpg',
      'images/pic4.jpg',
      'images/pic5.jpg'
    ]
  );

  const selectedImage = gallery.thumbBar.children[3];
  selectedImage.onclick({ target: selectedImage });
  assert.equal(gallery.displayedImage.getAttribute('src'), 'images/pic4.jpg');
});

test('toggles the dark overlay', () => {
  const gallery = loadGallery();

  gallery.button.onclick();
  assert.equal(gallery.button.getAttribute('class'), 'light');
  assert.equal(gallery.button.textContent, 'Lighten');
  assert.equal(gallery.overlay.style.backgroundColor, 'rgba(0,0,0,0.5)');

  gallery.button.onclick();
  assert.equal(gallery.button.getAttribute('class'), 'dark');
  assert.equal(gallery.button.textContent, 'Darken');
  assert.equal(gallery.overlay.style.backgroundColor, 'rgba(0,0,0,0)');
});
