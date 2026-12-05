// A readiness hint only. The same geometry in a mirror counts as a finished attempt.
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function limits(points,axis) {
  let min=Infinity,max=-Infinity;
  for(const p of points){min=Math.min(p[axis],min);max=Math.max(p[axis],max);}
  return [min,max];
}
const span=(points,axis)=>{const [min,max]=limits(points,axis);return max-min;};
function transformFor(points) {
  const [x,xMax]=limits(points,0),[y,yMax]=limits(points,1);
  const size=Math.max(xMax-x,yMax-y);
  return size>0?p=>[(p[0]-x)/size,(p[1]-y)/size]:()=>[0,0];
}
function collect(strokes) {
  // Ignore taps and do not bridge a gap left when a finger is lifted.
  const real=strokes.filter(stroke=>stroke.length>1&&
    stroke.slice(1).reduce((sum,p,i)=>sum+distance(stroke[i],p),0)>=12);
  const points=[], cells=new Set();
  function add(p) {
    // At most one sample from each 4-unit cell on the drawing surface.
    const cell=Math.floor(p[0]/4)+','+Math.floor(p[1]/4);
    if(!cells.has(cell)){cells.add(cell);points.push(p);}
  }
  for(const stroke of real) {
    add(stroke[0]);
    for(let i=1;i<stroke.length;i++) {
      const a=stroke[i-1],b=stroke[i],steps=Math.ceil(distance(a,b)/7);
      for(let n=1;n<=steps;n++)add(a.map((x,axis)=>x+(b[axis]-x)*n/steps));
    }
  }
  return points;
}
function hasTopBar(points) {
  const top=points.filter(p=>p[1]<=.19);
  return top.length>1&&span(top,0)>=.31;
}
function prepare(strokes,model,key) {
  const ink=collect(strokes);
  const attempted=ink.length>1&&Math.max(span(ink,0),span(ink,1))>=12;
  if(!attempted||span(ink,0)<18||span(ink,1)<30||!model.length)return {attempted};
  const input=ink.map(transformFor(ink));
  if(key==='5'&&!hasTopBar(input))return {attempted};
  // A 7 without a crossbar is also a complete way to write the digit.
  const parts=key==='7'?model.slice(0,1):model;
  const flat=parts.flat();
  if(!flat.length)return {attempted};
  const transform=transformFor(flat), guide=flat.map(transform), width=span(guide,0);
  const flip=([x,y])=>[width-x,y];
  return {attempted,input,parts,guide,mirror:guide.map(flip),all:collect(model).map(transform),flip};
}
const fraction=xs=>xs.filter(Boolean).length/xs.length;
function hits(points,shape,radius) {
  return points.map(([x,y])=>shape.some(([a,b])=>(x-a)**2+(y-b)**2<=radius**2));
}
function accuracy(data,shape,radius) {
  const found=hits(shape,data.input,radius);
  let start=0;
  let min=1;
  for(const part of data.parts){
    min=Math.min(min,fraction(found.slice(start,start+part.length)));
    start+=part.length;
  }
  return {coverage:fraction(found),partCoverage:min};
}
function ready(data,shape) {
  const {coverage,partCoverage}=accuracy(data,shape,.16);
  return coverage>=.79&&partCoverage>=.64;
}
export function readyToCompare(strokes,model,key) {
  const data=prepare(strokes,model,key);
  return Boolean(data.input&&(ready(data,data.guide)||ready(data,data.mirror)));
}
function confidence(data,shape,full) {
  const {coverage,partCoverage}=accuracy(data,shape,.105);
  const precision=fraction(hits(data.input,full,.105));
  return {coverage,partCoverage,precision,similarity:Math.min(coverage,precision)};
}
function clear(winner,other) {
  return winner.coverage>=.84&&winner.partCoverage>=.74&&winner.precision>=.82&&
    winner.similarity-other.similarity>=.15;
}
export function scoreTrace(strokes,model,key) {
  const data=prepare(strokes,model,key);
  if(!data.attempted)return {stars:0,orientation:'unknown'};
  if(!data.input||!(ready(data,data.guide)||ready(data,data.mirror)))return {stars:1,orientation:'unknown'};
  const forward=confidence(data,data.guide,data.all);
  const mirror=confidence(data,data.mirror,data.all.map(data.flip));
  if(clear(forward,mirror))return {stars:3,orientation:'forward'};
  if(clear(mirror,forward))return {stars:2,orientation:'mirror'};
  return {stars:2,orientation:'unknown'};
}
