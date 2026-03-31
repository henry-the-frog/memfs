import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FileSystem } from '../src/index.js';

describe('Files', () => {
  it('should write and read', () => {
    const fs = new FileSystem();
    fs.writeFile('/hello.txt', 'Hello World');
    assert.equal(fs.readFile('/hello.txt'), 'Hello World');
  });
  it('should append', () => {
    const fs = new FileSystem();
    fs.writeFile('/log.txt', 'line1\n');
    fs.appendFile('/log.txt', 'line2\n');
    assert.equal(fs.readFile('/log.txt'), 'line1\nline2\n');
  });
  it('should overwrite', () => {
    const fs = new FileSystem();
    fs.writeFile('/f.txt', 'old');
    fs.writeFile('/f.txt', 'new');
    assert.equal(fs.readFile('/f.txt'), 'new');
  });
});

describe('Directories', () => {
  it('should create and list', () => {
    const fs = new FileSystem();
    fs.mkdir('/docs');
    fs.writeFile('/docs/readme.md', '# Hello');
    assert.deepEqual(fs.readdir('/docs'), ['readme.md']);
  });
  it('should list root', () => {
    const fs = new FileSystem();
    fs.mkdir('/src');
    fs.writeFile('/readme.md', '');
    assert.ok(fs.readdir('/').includes('src'));
    assert.ok(fs.readdir('/').includes('readme.md'));
  });
});

describe('stat', () => {
  it('should return file info', () => {
    const fs = new FileSystem();
    fs.writeFile('/test.txt', 'hello');
    const s = fs.stat('/test.txt');
    assert.equal(s.type, 'file');
    assert.equal(s.size, 5);
  });
  it('should return dir info', () => {
    const fs = new FileSystem();
    fs.mkdir('/mydir');
    assert.equal(fs.stat('/mydir').type, 'dir');
  });
});

describe('exists', () => {
  it('should check existence', () => {
    const fs = new FileSystem();
    fs.writeFile('/a.txt', '');
    assert.equal(fs.exists('/a.txt'), true);
    assert.equal(fs.exists('/b.txt'), false);
  });
});

describe('unlink', () => {
  it('should delete file', () => {
    const fs = new FileSystem();
    fs.writeFile('/temp.txt', 'temp');
    fs.unlink('/temp.txt');
    assert.equal(fs.exists('/temp.txt'), false);
  });
  it('should throw for non-empty dir', () => {
    const fs = new FileSystem();
    fs.mkdir('/dir');
    fs.writeFile('/dir/file.txt', '');
    assert.throws(() => fs.unlink('/dir'));
  });
});

describe('copy/rename', () => {
  it('should copy file', () => {
    const fs = new FileSystem();
    fs.writeFile('/a.txt', 'content');
    fs.copy('/a.txt', '/b.txt');
    assert.equal(fs.readFile('/b.txt'), 'content');
  });
  it('should rename file', () => {
    const fs = new FileSystem();
    fs.writeFile('/old.txt', 'data');
    fs.rename('/old.txt', '/new.txt');
    assert.equal(fs.readFile('/new.txt'), 'data');
    assert.equal(fs.exists('/old.txt'), false);
  });
});

describe('du', () => {
  it('should compute total size', () => {
    const fs = new FileSystem();
    fs.writeFile('/a.txt', '12345'); // 5
    fs.writeFile('/b.txt', '1234567890'); // 10
    assert.equal(fs.du('/'), 15);
  });
});
