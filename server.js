// N'Daliri server. This file only starts the site and wires the parts together; the code itself lives in:
//   lib/      shared code, loaded in this order (each part may use the ones before it): core, services, plans, photos, chatcore, coachlib, matcher, migrate, funnel (compress.js is plain helpers, loaded below)
//   routes/   one file per area of the site (sign-in, account, profiles, matches, talk, photos, requests, plans, coach, admin)
// Every part is a function that takes `ctx`, the shared toolbox, and (for lib/) hands back what the later parts may use.
const express=require('express');
const E=process.env;
const ctx={};
Object.assign(ctx,require('./lib/core')(ctx));
Object.assign(ctx,require('./lib/services')(ctx));
Object.assign(ctx,require('./lib/plans')(ctx));
Object.assign(ctx,require('./lib/photos')(ctx));
Object.assign(ctx,require('./lib/chatcore')(ctx));
Object.assign(ctx,require('./lib/coachlib')(ctx));
Object.assign(ctx,require('./lib/matcher')(ctx));
Object.assign(ctx,require('./lib/migrate')(ctx));
Object.assign(ctx,require('./lib/funnel')(ctx));
const {secure,sessionCheck,pool,migrate,snapshot,listen,stopListening,runMatching,coachDigests,cancelMatchSoon,evaluate,propose,retention,followUp,suggestDigest}=ctx;

const closeGracefully=require('./lib/shutdown');
const path=require('path'),{jsonReplies,staticFiles,assetHeaders}=require('./lib/compress');
const PUB=path.join(__dirname,'public'); // anchored to this file, so the site finds its pages whatever folder it is started from
const app=express();app.set('trust proxy',1);app.disable('x-powered-by');app.use(secure);app.use(jsonReplies);app.use('/api/photo',express.json({limit:'600kb'}));app.use('/api/idcheck',express.json({limit:'2500kb'}));app.use('/api/talk/voice',express.json({limit:'1500kb'}));app.use(express.json({limit:'50kb'}));
// pages, scripts and styles come from memory, already compressed (see lib/compress.js); fonts and pictures get long cache times
app.use(staticFiles(PUB));app.use(express.static(PUB,{extensions:['html'],setHeaders:assetHeaders}));app.use('/api',sessionCheck);
ctx.app=app;
for(const r of ['auth','account','profiles','admin','matches','talk','photos','requests','plans','coach'])require('./routes/'+r)(ctx);


app.get('/healthz',async(q,s)=>{try{await pool.query('select 1');s.json({ok:true})}catch(e){s.status(503).json({ok:false})}}); // point Render's health check here
// last stop for errors: a short, safe answer instead of a stack trace (bad JSON, oversized body, anything unexpected)
app.use((e,q,s,next)=>{if(s.headersSent)return next(e);const big=e&&e.type==='entity.too.large';if(!big&&!(e&&e.status))console.error('error',e&&e.message);s.status(big?413:(e&&e.status>=400&&e.status<500?e.status:500)).json({error:big?'That file is too big.':'Something went wrong. Please try again.'})});
// ROLE decides what this process does. 'all' (the default) is the old behaviour: one process serves the site and runs the hourly jobs.
// To keep the matcher from ever slowing the site, run two Render services from the same code: ROLE=web and ROLE=worker (a Background Worker).
// Only one worker should run; the database lock makes a second one harmless but wasteful.
const ROLE=['web','worker','all'].includes(E.ROLE)?E.ROLE:'all';
const timers=[];
async function start({port=E.PORT||3000,role=ROLE,jobs=true}={}){
  await migrate();
  let srv=null;
  if(role!=='worker'){
    listen();
    srv=await new Promise((ok,bad)=>{const x=app.listen(port,()=>{console.log('N\'Daliri running ('+role+')');ok(x)});x.on('error',bad)});
  }
  if(role!=='web'&&jobs){
    timers.push(setTimeout(runMatching,30000),setInterval(runMatching,3600000),
      setInterval(()=>coachDigests().catch(e=>console.error('coach run',e.message)),(+E.COACH_EVERY_MIN||15)*60000));
  }
  return srv}
// Stop everything this process started, so tests (and Render restarts) end cleanly.
async function stop(srv){
  timers.splice(0).forEach(t=>{clearTimeout(t);clearInterval(t)});cancelMatchSoon();await stopListening();
  // open requests are finished, not cut (REVIEW.md, round 21, R10); waiting chat polls are answered at once; after 8 s anything left is cut
  if(srv)await closeGracefully(srv,{grace:+E.SHUTDOWN_GRACE_MS||8000,onClosing:()=>{for(const set of ctx.waiters.values())for(const f of [...set])f()}});
  await pool.end()}
module.exports={app,pool,ctx,start,stop,migrate,snapshot,runMatching,evaluate,propose,retention,followUp,suggestDigest};
if(require.main===module){
  start().then(srv=>{
    process.on('SIGTERM',()=>{ // finish open requests when Render restarts the site
      setTimeout(()=>process.exit(0),10000).unref();
      stop(srv).catch(()=>{}).finally(()=>process.exit(0))});
  }).catch(e=>{console.error('START FAILED',e);process.exit(1)});
}
