// Round 21 follow-ups: jimp removed, "also reported by N others" on the admin page, privacy notice names the two matching answers.
const {test,describe}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');

describe('round 21 follow-ups',()=>{
  test('jimp is gone from the package list, the lock file and the photo code',()=>{
    assert.ok(!('jimp' in (JSON.parse(read('package.json')).dependencies||{})));
    assert.ok(!/node_modules\/jimp\b/.test(read('package-lock.json')));
    assert.ok(!/jimp/i.test(read('lib/photos.js')));assert.ok(!/stamp\(/.test(read('lib/photos.js')))});
  test('the photo helpers the rest of the site uses are still exported',()=>{
    const src=read('lib/photos.js'),ret=src.slice(src.lastIndexOf('return {'));
    for(const n of ['openPhoto','sealOldPhotos','PHOTO_SECS','jpegSize','checkPhoto','sealPhoto','forgetShares','idJpeg','sendPhoto','openChat'])assert.ok(ret.includes(n),n)});
  test('the admin page shows "Also reported by N other members" from the overview counts, before the person line',()=>{
    const a=read('public/admin.html');
    assert.match(a,/data\.repcount/);assert.match(a,/"Also reported by "\+more\+\(more===1\?" other member":" other members"\)/);
    assert.ok(a.indexOf('Also reported by')<a.indexOf('c.append(person(r.who))'));
    assert.match(read('routes/admin.js'),/s\.json\(\{[^}]*\breports,repcount,/)});
  test('the privacy notice says the AI reads the children and marriage-timing answers when it rates a pair',()=>{
    const i=read('public/index.html');
    assert.match(i,/whether you want children and when you hope to marry, with those of others to pick profiles/);
    assert.match(i,/the AI service reads them when it rates a pair/)});
});
