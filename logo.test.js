import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logoUrl } from './public/logo.js';
test('accepts safe image URLs and IPFS while rejecting unsafe schemes',()=>{
 assert.equal(logoUrl('https://example.com/logo.png'),'https://example.com/logo.png');
 assert.equal(logoUrl('ipfs://bafy123/logo.png'),'https://ipfs.io/ipfs/bafy123/logo.png');
 assert.equal(logoUrl('javascript:alert(1)'),null);
 assert.equal(logoUrl('http://example.com/logo.png'),null);
 assert.equal(logoUrl('https://user:pass@example.com/logo.png'),null);
 assert.equal(logoUrl(''),null);
});
