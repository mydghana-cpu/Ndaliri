// Guards the first-use fixes of round 12 (UX). Quick: reads the page files, no database, no browser.
const {test,describe}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const index=read('public/index.html'),css=read('public/coach.css');

describe('first use (UX, round 12)',()=>{
  test('a returning visitor has a words-only way to sign in, on the first page, with a big enough tap area',()=>{
    assert.match(index,/<p class="muted guest" id="siguest">Already a member\? <a href="#signin">Sign in<\/a><\/p>/);
    assert.match(css,/#siguest a\{display:inline-block;padding:12px 6px/)});
  test('the link target is one the page already routes to',()=>{
    assert.match(index,/x==="signin"&&!inn/)});
  test('a new member is told what happens next, and that it can take a few days',()=>{
    const m=/<div id="nextstep" class="fcard2" hidden>([\s\S]*?)<\/div>\s*<\/div>/.exec(index)||/<div id="nextstep" class="fcard2" hidden>([\s\S]*?)<div class="actions">/.exec(index);assert.ok(m,'no next-step card');
    assert.match(m[1],/Your profile is ready/);assert.match(m[1],/Interested/);assert.match(m[1],/This can take a few days/);
    assert.match(index,/<a class="btn" href="#home">See people<\/a><a class="btn alt" href="#match">My matches<\/a>/)});
  test('the card shows only right after the interview, and goes away once used',()=>{
    assert.match(index,/\$\("#nextstep"\)\.hidden=!fresh;/);
    assert.match(index,/\$\("#nextstep"\)\.addEventListener\("click",e=>\{if\(e\.target\.closest\("a"\)\)\$\("#nextstep"\)\.hidden=true\}\)/)});
  test('waiting screens say how long: matching can take days, the answer window is 7 days',()=>{
    assert.match(index,/We are looking for your match\. This can take a few days\. We will text you\./);
    assert.match(index,/We are waiting for their answer, for up to 7 days\./);
    assert.match(index,/Say yes to chat here\. You have 7 days to answer\./)});
  test('the 7 days in the page match the 7 days in the matcher',()=>{
    assert.match(read('lib/matcher.js'),/proposed_at<now\(\)-interval '7 days'/)});
  test('the research script for real members exists and has the tasks',()=>{
    const t=read('UX-TEST.md');assert.match(t,/Three of five/i);assert.match(t,/think aloud/i);assert.match(t,/WhatsApp's own browser/)})});
