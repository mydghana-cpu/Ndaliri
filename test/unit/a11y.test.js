// Accessibility guards that need no browser and no database (round 10).
// 1) the colour pairs the pages really use keep their contrast, in both light and dark;
// 2) the few markup rules a screen reader depends on stay in place.
// The full browser check (focus, keyboard, axe) is in test/a11y and is run by hand.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','..','public','index.html'),'utf8');
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
const vars=src=>Object.fromEntries([...src.matchAll(/--([a-z-]+):(#[0-9A-Fa-f]{6})/g)].map(m=>[m[1],m[2].toUpperCase()]));
const light={...vars(html.split('\n').find(l=>l.startsWith(':root{--bg'))),...vars(html.split('\n').find(l=>l.startsWith(':root{--heart')).split('@media')[0]),...vars(html.split('\n').find(l=>l.startsWith(':root{--edge')).split('@media')[0])};
const darkLine=s=>s.split('\n').find(l=>l.startsWith(':root[data-theme="dark"]{--bg'));
const dark={...light,...vars(darkLine(html)),heart:'#FF7AAB',edge:'#8A79B8'};
// the dark values in the media query must match the data-theme ones
test('the dark palette in the media query and the dark switch agree',()=>{
  const q=vars(html.split('\n').find(l=>l.startsWith('@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg')));
  for(const k of Object.keys(q))assert.equal(q[k],dark[k],k);
  assert.equal(vars(html.match(/:root\{--edge:#7A6E96\}@media[^\n]*/)[0].split('@media')[1]).edge,dark.edge);
});
for(const [name,t] of [['light',light],['dark',dark]]){
  test(name+': text colours reach 4.5:1 on the backgrounds they sit on',()=>{
    for(const [fg,bgc] of [['text','bg'],['text','surface'],['muted','bg'],['muted','surface'],['accent','bg'],['accent','surface'],['danger','bg'],['danger','surface'],['heart','bg'],['heart','surface'],['text','line'],['muted','line']])
      assert.ok(ratio(t[fg],t[bgc])>=4.5,`${name}: ${fg} on ${bgc} is ${ratio(t[fg],t[bgc]).toFixed(2)}`);
    assert.ok(ratio(t['on-accent'],t.accent)>=4.5,'on-accent on accent');
    assert.ok(ratio(t['on-pop'],t.pop)>=4.5,'on-pop on pop');
  });
  test(name+': form field borders and the focus ring reach 3:1',()=>{
    for(const bgc of ['bg','surface']){assert.ok(ratio(t.edge,t[bgc])>=3,`${name}: edge on ${bgc}`);assert.ok(ratio(t.accent,t[bgc])>=3,`${name}: focus ring on ${bgc}`)}
  });
}
test('the locked-photo tiles keep a fixed dark gradient with white text in both themes',()=>{
  assert.match(html,/\.ph\.locked,\.ph\.veil\{background:linear-gradient\(135deg,#6B2BE0,#C2185B\)\}/);
  assert.ok(ratio('#FFFFFF','#6B2BE0')>=4.5&&ratio('#FFFFFF','#C2185B')>=4.5);
});
test('the chat header (purple in both themes) gets a white focus ring',()=>{
  assert.match(html,/\.wahead :focus-visible\{outline-color:#fff\}/);assert.ok(ratio('#FFFFFF','#6B2BE0')>=3);
});
test('every screen has one page heading and the title and current tab are kept up to date',()=>{
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
  assert.match(html,/<h1 id="vt" class="sr" tabindex="-1"><\/h1>/);
  assert.ok(!/toggleAttribute\("aria-current"/.test(html),'an empty aria-current is ignored by screen readers; use "page"');
  assert.match(html,/setAttribute\("aria-current","page"\)/);
});
test('the people list is not one big live region, and the chat log goes live only after its first load',()=>{
  assert.ok(!/id="plist"[^>]*aria-live/.test(html));
  assert.ok(!/class="chat"[^>]*aria-live/.test(html));
  assert.match(html,/id="plive" class="sr" role="status"/);
});
test('chat messages say who sent them, and the open chat switches off what is behind it',()=>{
  assert.match(html,/who\.textContent=x\.mine\?"You: ":m\.name\+": "/);
  assert.match(html,/e\.inert=on/);
  assert.ok(!/setAttribute\("aria-label","(Sent|Read)"\)/.test(html),'aria-label on a plain span is not reliably read');
});
test('no page uses an empty or "#" link as a button, and every image has alt or is hidden',()=>{
  for(const f of fs.readdirSync(path.join(__dirname,'..','..','public')).filter(f=>f.endsWith('.html'))){
    const h=fs.readFileSync(path.join(__dirname,'..','..','public',f),'utf8');
    assert.ok(!/<a [^>]*href="#"[^>]*>/.test(h),f+': link to "#"');
    for(const m of h.matchAll(/<img\b[^>]*>/g))assert.ok(/\balt=/.test(m[0]),f+': image without alt '+m[0].slice(0,60));
    assert.match(h,/<html lang="[a-z-]+"/,f+': lang');
  }
});

test('the invitation shown on an empty list uses a level-2 heading under the page title, not a level-4 one (round 22)',()=>{
  assert.match(html,/invitePrompt\(box\)\{[^}]*el\(d,"h2","","More people are on the way"\)/);
  assert.ok(!/el\(d,"h4"/.test(html));assert.match(html,/\.fcard2 h2\{/)});

test('the marriage tap-choices are named by their question, and the greyed-out option says why (round 22)',()=>{
  assert.match(html,/lb\.id="mql"\+\(\+\+mqN\)/);assert.match(html,/g\.setAttribute\("aria-labelledby",lb\.id\)/);
  assert.match(html,/if\(o\[2\]\)make\(b,"span"," \(not available when you are married\)","sr"\)/)});

test('admin tables: no empty column heading, and a table that scrolls sideways can be reached by keyboard; headings start at level 2 (round 22)',()=>{
  const admin=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','..','public','admin.html'),'utf8');
  assert.match(admin,/if\(!h\)c\.append\(el\("span","Group","vh"\)\)/);
  assert.match(admin,/w\.tabIndex=0;w\.setAttribute\("role","region"\);w\.setAttribute\("aria-label",cap\)/);
  // round 28: the only level-3 headings are the Urgent / Waiting groups directly under the "Reports" h2 (class rg); any other h3 would skip a level
  assert.ok(!/el\("h3"(?![^;]*"rg)/.test(admin));assert.match(admin,/h2\.gh\{/)});
