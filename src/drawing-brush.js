// MIT p5.brush 3.3.2 standalone, loaded only when entering the drawing workshop.
// GPU is never attached to the DOM. Only committed brush texture is blitted
// to bounded 2D layers; live input uses an immediate SVG path plus adaptive
// texture rendered into a clipped 2D preview, never the raw GPU element.
const importBrush=()=>import('../vendor/p5-brush-3.3.2.esm.js');
let enginePromise, gpu, sizedWidth=0,sizedHeight=0,disabled=false,tested=false,owner;
export const brushStyle=profile=>profile?.drawingBrushStyle==='natural'?'natural':'fast';
export const brushStyleOptions=profile=>'<option value="fast"'+(brushStyle(profile)==='fast'?' selected':'')+'>Fluido</option><option value="natural"'+(brushStyle(profile)==='natural'?' selected':'')+'>Natural (P5)</option>';
export const naturalTools=Object.freeze({
  pencil:{brush:'2B',color:'#354c79',weight:4},
  color:{brush:'crayon',weight:7},
  shadow:{brush:'pastel',weight:4}
});
export const linePath=points=>'M'+points.map(p=>p.slice(0,2).join(' ')).join(' L')+' l.01 0';
export function penPressure(event){
  return event.pointerType==='pen'&&Number.isFinite(event.pressure)?Math.round(Math.max(0,Math.min(1,event.pressure))*100)/100:.5;
}
export function naturalPressure(p){return .35+1.15*(Number.isFinite(p)?Math.min(1,Math.max(0,p)):.5);}
export function brushPoints(points,box,w,h){
  const scale=Math.min(w/box.width,h/box.height),offsetX=(w-box.width*scale)/2,offsetY=(h-box.height*scale)/2;
  const samples=points.map(([x,y,p])=>[(x-box.x)*scale+offsetX,(y-box.y)*scale+offsetY,naturalPressure(p)]);
  if(samples.length===1){const [x,y,p]=samples[0];samples.push([x+.8,y,p]);}
  return {samples,scale};
}
function seedFor(stroke){
  const [x,y]=stroke.points[0];
  return Math.round((x+420)*109+(y+380)*17);
}
async function engine(){
  if(disabled)return null;
  try{
    if(!gpu){
      gpu=document.createElement('canvas');
      gpu.className='drawing-natural-live';gpu.hidden=true;gpu.setAttribute('aria-hidden','true');
      gpu.addEventListener('webglcontextlost',event=>{event.preventDefault();disabled=true;owner?.fail();});
    }
    enginePromise??=importBrush();
    return await enginePromise;
  }catch{disabled=true;return null;}
}
function outputCanvas(doc,cls){
  const canvas=doc.createElement('canvas');canvas.className=cls;canvas.setAttribute('aria-hidden','true');return canvas;
}
export function createNaturalRenderer(svg,{lines,paint,coloring,activeStroke=()=>null,enabled=true}){
  const paper=svg.parentElement,doc=svg.ownerDocument,paintCanvas=outputCanvas(doc,'drawing-natural-paint'),inkCanvas=outputCanvas(doc,'drawing-natural-ink'),liveCanvas=outputCanvas(doc,'drawing-natural-preview');
  paper.dataset.renderer='svg';
  if(!enabled)return {redraw(){},preview(){},commit(){},dispose(){}};
  paper.append(paintCanvas,inkCanvas,liveCanvas);
  const paintCtx=paintCanvas.getContext('2d'),inkCtx=inkCanvas.getContext('2d'),liveCtx=liveCanvas.getContext('2d');
  let brush,disposed=false,ready=false,w=0,h=0,box,activePath,raf=0,pending=null,lastFrame=0,slowFrames=0,liveEnabled=true;
  const clearFrame=()=>{if(raf)cancelAnimationFrame(raf);raf=0;pending=null;activePath?.classList.remove('drawing-active');activePath=null;liveCtx?.clearRect(0,0,w,h);delete paper.dataset.livePreview;};
  const fail=error=>{if(error)console.warn('[Ludoteca pinceles]',String(error.message||error));ready=false;disabled=true;clearFrame();paper.dataset.renderer='svg';if(owner===api){gpu?.remove();owner=null;}};
  const api={fail,redraw,preview,commit,dispose};
  paper.dataset.renderer='svg';
  function measure(){
    const rect=svg.getBoundingClientRect();
    const cw=Math.max(1,rect.width-4),ch=Math.max(1,rect.height-4);
    // Keep GPU and blits bounded on tablets, irrespective of Retina DPR.
    const density=Math.min(1,1200/cw,900/ch);
    const nw=Math.max(1,Math.round(cw*density)),nh=Math.max(1,Math.round(ch*density));
    if(nw===w&&nh===h&&box?.x===svg.viewBox.baseVal.x&&box?.y===svg.viewBox.baseVal.y&&box?.width===svg.viewBox.baseVal.width&&box?.height===svg.viewBox.baseVal.height)return false;
    w=nw;h=nh;
    const {x,y,width,height}=svg.viewBox.baseVal;box={x,y,width,height};
    if(sizedWidth!==w||sizedHeight!==h){gpu.width=w;gpu.height=h;brush.load(gpu);sizedWidth=w;sizedHeight=h;}
    paintCanvas.width=inkCanvas.width=liveCanvas.width=w;paintCanvas.height=inkCanvas.height=liveCanvas.height=h;
    return true;
  }
  function draw(stroke,isPaint){
    if(!stroke?.points?.length)return;
    const tool=naturalTools[isPaint?stroke.tool:'pencil']||naturalTools.pencil;
    const {samples,scale}=brushPoints(stroke.points,box,w,h);
    brush.seed(seedFor(stroke));brush.noiseSeed(seedFor(stroke));
    brush.set(tool.brush,isPaint?stroke.color:tool.color,Math.max(.35,tool.weight*scale));
    brush.spline(samples,.16);
  }
  function begin(){
    brush.clear();brush.push();brush.translate(-w/2,-h/2);brush.noField();brush.noFill();brush.noHatch();
  }
  function finish(){brush.pop();brush.render();}
  function pass(strokes,isPaint,context,reset=false){
    begin();
    try{for(const stroke of strokes)draw(stroke,isPaint);}finally{finish();}
    if(context){if(reset)context.clearRect(0,0,w,h);context.drawImage(gpu,0,0);}
    brush.clear();
  }
  function redraw(force=false){
    if(!ready||disposed||owner!==api)return;
    try{
      const changed=measure();if(!force&&!changed)return;
      clearFrame();const active=activeStroke();pass(coloring?paint.filter(l=>l!==active):[],true,paintCtx,true);pass(lines.filter(l=>l!==active),false,inkCtx,true);if(active)preview(active,active.tool?active.tool!=='pencil':coloring);
    }catch(error){fail(error);}
  }
  function renderLive(){
    raf=0;if(!ready||disposed||!pending||!liveEnabled||owner!==api)return;
    const began=performance.now();lastFrame=began;
    try{
      // The WebGL surface is offline. Only its clipped 2D copy is visible.
      pass([pending.stroke],pending.isPaint,liveCtx,true);
      // Do not repeatedly submit expensive spline passes on a slow device.
      if(performance.now()-began>55)slowFrames++;else slowFrames=0;
      if(slowFrames>=2){liveEnabled=false;liveCtx.clearRect(0,0,w,h);delete paper.dataset.livePreview;return;}
      paper.dataset.livePreview='natural';
    }catch(error){liveEnabled=false;liveCtx.clearRect(0,0,w,h);delete paper.dataset.livePreview;console.warn('[Ludoteca pinceles]',String(error.message||error));}
  }
  function preview(stroke,isPaint){
    if(!ready||disposed||owner!==api)return;
    // Immediate visible path is retained even if the driver never produces a
    // valid live frame. Texture is composited below it at no more than 30 fps.
    const path=svg.querySelector(isPaint?'.drawing-paint':'.drawing-ink')?.lastElementChild;
    if(path!==activePath){clearFrame();activePath=path;activePath?.classList.add('drawing-active');}
    if(!liveEnabled||!liveCtx)return;
    pending={stroke,isPaint};
    if(!raf)raf=requestAnimationFrame(()=>{if(performance.now()-lastFrame<30)raf=requestAnimationFrame(renderLive);else renderLive();});
  }
  function commit(stroke,isPaint){
    if(!ready||disposed||owner!==api)return;
    clearFrame();
    try{pass([stroke],isPaint,isPaint?paintCtx:inkCtx);}catch(error){fail(error);}
  }
  function dispose(){
    disposed=true;clearFrame();paintCanvas.remove();inkCanvas.remove();liveCanvas.remove();paper.dataset.renderer='svg';
    if(owner===api){gpu?.remove();owner=null;}
  }
  if(paintCtx&&inkCtx&&liveCtx)engine().then(loaded=>{
    if(!loaded||disposed||disabled||!svg.isConnected)return;
    brush=loaded;owner=api;
    try{
      paper.dataset.coloring=String(coloring);
      ready=true;measure();
      // Verify a real rendered mark, rather than only the presence of WebGL2.
      if(!tested){
        const probe=[box.x+box.width*.3,box.y+box.height*.4,.65];
        pass([{points:[probe,[probe[0]+box.width*.2,probe[1],.65]]}],false,inkCtx,true);
        const pixels=inkCtx.getImageData(0,0,w,h).data;
        let visible=0,transparent=0;for(let i=3;i<pixels.length;i+=4){if(pixels[i]>15)visible++;else if(pixels[i]===0)transparent++;}
        if(!visible||transparent<=visible)throw new Error('Opaque or empty brush output');
        pass([],false,inkCtx,true);
        const blank=inkCtx.getImageData(0,0,w,h).data;
        if(blank.some((value,i)=>i%4===3&&value>0))throw new Error('Opaque blank brush output');
        tested=true;
      }
      redraw(true);
      if(ready)paper.dataset.renderer='p5';
    }catch(error){fail(error);}
  });
  return api;
}
