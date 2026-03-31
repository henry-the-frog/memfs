// memfs.js — In-memory file system

class INode {
  constructor(type, name) {
    this.type = type; // 'file' | 'dir'
    this.name = name;
    this.content = type === 'file' ? '' : null;
    this.children = type === 'dir' ? new Map() : null;
    this.created = Date.now();
    this.modified = Date.now();
    this.size = 0;
  }
}

export class FileSystem {
  constructor() {
    this._root = new INode('dir', '/');
  }

  // Resolve path to node
  _resolve(path) {
    const parts = path.split('/').filter(Boolean);
    let current = this._root;
    for (const part of parts) {
      if (!current.children?.has(part)) return null;
      current = current.children.get(part);
    }
    return current;
  }

  _resolveParent(path) {
    const parts = path.split('/').filter(Boolean);
    const name = parts.pop();
    let current = this._root;
    for (const part of parts) {
      if (!current.children?.has(part)) return { parent: null, name };
      current = current.children.get(part);
    }
    return { parent: current, name };
  }

  // Create directory
  mkdir(path) {
    const { parent, name } = this._resolveParent(path);
    if (!parent || parent.type !== 'dir') throw new Error(`Parent not found: ${path}`);
    if (parent.children.has(name)) throw new Error(`Already exists: ${path}`);
    parent.children.set(name, new INode('dir', name));
    return this;
  }

  // Create/overwrite file
  writeFile(path, content) {
    const { parent, name } = this._resolveParent(path);
    if (!parent || parent.type !== 'dir') throw new Error(`Parent not found: ${path}`);
    const node = parent.children.get(name) || new INode('file', name);
    node.content = content;
    node.size = content.length;
    node.modified = Date.now();
    parent.children.set(name, node);
    return this;
  }

  // Read file
  readFile(path) {
    const node = this._resolve(path);
    if (!node) throw new Error(`Not found: ${path}`);
    if (node.type !== 'file') throw new Error(`Not a file: ${path}`);
    return node.content;
  }

  // Append to file
  appendFile(path, content) {
    const node = this._resolve(path);
    if (!node) return this.writeFile(path, content);
    node.content += content;
    node.size = node.content.length;
    node.modified = Date.now();
    return this;
  }

  // List directory
  readdir(path = '/') {
    const node = this._resolve(path);
    if (!node || node.type !== 'dir') throw new Error(`Not a directory: ${path}`);
    return [...node.children.keys()];
  }

  // File/dir info
  stat(path) {
    const node = this._resolve(path);
    if (!node) throw new Error(`Not found: ${path}`);
    return { type: node.type, name: node.name, size: node.size, created: node.created, modified: node.modified };
  }

  // Check existence
  exists(path) { return this._resolve(path) !== null; }

  // Delete file or empty dir
  unlink(path) {
    const { parent, name } = this._resolveParent(path);
    if (!parent) throw new Error(`Not found: ${path}`);
    const node = parent.children.get(name);
    if (!node) throw new Error(`Not found: ${path}`);
    if (node.type === 'dir' && node.children.size > 0) throw new Error(`Directory not empty: ${path}`);
    parent.children.delete(name);
    return this;
  }

  // Copy file
  copy(src, dest) {
    const content = this.readFile(src);
    return this.writeFile(dest, content);
  }

  // Move/rename
  rename(src, dest) {
    this.copy(src, dest);
    return this.unlink(src);
  }

  // Recursive size
  du(path = '/') {
    const node = this._resolve(path);
    if (!node) return 0;
    if (node.type === 'file') return node.size;
    let total = 0;
    for (const child of node.children.values()) {
      total += child.type === 'file' ? child.size : this.du(path + '/' + child.name);
    }
    return total;
  }
}
