'use strict';

class FakeElement {
  constructor() {
    this.children = [];
    this.style = {};
    this.textContent = '';
    this._attributes = {};
    this._classes = new Set();
    this._listeners = {};
    this.classList = {
      add: className => this._classes.add(className),
      contains: className => this._classes.has(className),
      remove: className => this._classes.delete(className)
    };
  }

  addEventListener(type, listener) {
    this._listeners[type] = listener;
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  dispatch(type, event = {}) {
    return this._listeners[type].call(this, event);
  }

  focus() {
    this.focused = true;
  }

  getAttribute(name) {
    return this._attributes[name];
  }

  removeAttribute(name) {
    delete this._attributes[name];
  }

  setAttribute(name, value) {
    this._attributes[name] = value;
  }
}

module.exports = FakeElement;
