// Stop a web server without cutting off the requests that are being answered (a message being sent, an interview reply being written).
// 1. no new connections; 2. idle connections are closed at once and again every 200 ms (a connection goes idle when its answer is sent);
// 3. anything still open after `grace` ms is cut. `onClosing` runs first, so that waiting chat polls can answer straight away.
module.exports=function closeGracefully(srv,{grace=8000,onClosing}={}){
  return new Promise(res=>{
    let t,iv;
    const idle=()=>{if(srv.closeIdleConnections)srv.closeIdleConnections()};
    srv.close(()=>{clearTimeout(t);clearInterval(iv);res()});
    try{if(onClosing)onClosing()}catch(e){console.error('shutdown',e.message)}
    idle();iv=setInterval(idle,200);
    t=setTimeout(()=>{if(srv.closeAllConnections)srv.closeAllConnections()},grace);
  })};
