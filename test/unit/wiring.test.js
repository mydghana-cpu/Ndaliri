// Guards the way server.js is put together from lib/ and routes/ (no database needed).
// 1) every name a part takes from the shared toolbox (ctx) really exists, because a missing one would only fail when that code runs;
// 2) every route is still registered, so moving code between files can never quietly drop one.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
Object.assign(process.env,{DATABASE_URL:'postgres://nobody:nothing@127.0.0.1:1/none',SESSION_SECRET:'wiring-test-secret-wiring-test-12345',ADMIN_KEY:'wiring-test-admin-key-123',PHOTO_KEY:'wiring-test-photo-key-wiring-test-1',ANTHROPIC_API_KEY:'x',ARKESEL_API_KEY:'x'});
delete process.env.RENDER;delete process.env.NODE_ENV;
const root=path.join(__dirname,'..','..');
const srv=require(path.join(root,'server.js'));
const ROUTES=[
  "GET /api/account/export",
  "GET /api/admin/idchecks",
  "GET /api/admin/funnel",
  "GET /api/admin/hero",
  "GET /api/admin/idimage",
  "GET /api/admin/overview",
  "GET /api/admin/people",
  "GET /api/coach",
  "GET /api/coach/notes",
  "GET /api/contact",
  "GET /api/fees",
  "GET /api/match",
  "GET /api/me",
  "GET /api/next",
  "GET /api/photo/mine",
  "GET /api/pulse",
  "GET /api/plans",
  "GET /api/profile",
  "GET /api/profiles",
  "GET /api/talk",
  "GET /api/talk/photo",
  "GET /healthz",
  "POST /api/account/delete",
  "POST /api/admin/grant",
  "POST /api/admin/idcheck",
  "POST /api/admin/note",
  "POST /api/admin/sponsor",
  "POST /api/admin/report",
  "POST /api/admin/request",
  "POST /api/admin/run",
  "POST /api/admin/user",
  "POST /api/bio",
  "POST /api/chat",
  "POST /api/coach/agree",
  "POST /api/coach/chat",
  "POST /api/coach/compare",
  "POST /api/coach/interview",
  "POST /api/coach/reset",
  "POST /api/coach/share",
  "POST /api/consent",
  "POST /api/details",
  "POST /api/gender",
  "POST /api/hello",
  "POST /api/idcheck",
  "POST /api/interest",
  "POST /api/login",
  "POST /api/logout",
  "POST /api/match/answer",
  "POST /api/match/feedback",
  "POST /api/match/next",
  "POST /api/match/report",
  "POST /api/matching",
  "POST /api/otp",
  "POST /api/otp/peek",
  "POST /api/pause",
  "POST /api/photo",
  "POST /api/photo/remove",
  "POST /api/plans/request",
  "POST /api/privacy/ack",
  "POST /api/report",
  "POST /api/request",
  "POST /api/setup",
  "POST /api/signin",
  "POST /api/talk",
  "POST /api/talk/block",
  "POST /api/talk/meet",
  "POST /api/talk/voice",
  "GET /api/talk/voice",
  "POST /api/talk/number",
  "POST /api/talk/photo",
  "POST /api/verify"
];

test('every name a part takes from the shared toolbox exists',()=>{
  const missing=[];
  for(const dir of ['lib','routes'])for(const f of fs.readdirSync(path.join(root,dir)).filter(x=>x.endsWith('.js'))){
    const m=fs.readFileSync(path.join(root,dir,f),'utf8').match(/^const \{([^}]*)\}=ctx;/m);
    if(!m)continue;
    for(const n of m[1].split(',').map(x=>x.trim()).filter(Boolean))if(srv.ctx[n]===undefined)missing.push(dir+'/'+f+': '+n)}
  assert.deepEqual(missing,[])});

test('all '+ROUTES.length+' routes are registered',()=>{
  const got=[];
  for(const l of srv.app._router.stack)if(l.route)for(const m of Object.keys(l.route.methods))got.push(m.toUpperCase()+' '+l.route.path);
  assert.deepEqual(got.sort(),[...ROUTES].sort())});

test.after(()=>srv.pool.end());
