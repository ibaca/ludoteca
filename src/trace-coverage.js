// A readiness hint only. The same geometry in a mirror counts as a finished attempt.
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const span=(points,axis)=>Math.max(...points.map(p=>p[axis]))-Math.min(...points.map(p=>p[axis]));

function normalize(points) {
  const x=Math.min(...points.map(p=>p[0])), y=Math.min(...points.map(p=>p[1]));
  const size=Math.max(span(points,0),span(points,1));
  return points.map(p=>[(p[0]-x)/size,(p[1]-y)/size]);
}
function fill(points) {
  const samples=[points[0]];
  for(let i=1;i<points.length;i++){
    const a=points[i-1], b=points[i], steps=Math.ceil(distance(a,b)/7);
    for(let n=1;n<=steps;n++)samples.push(a.map((x,axis)=>x+(b[axis]-x)*n/steps));
  }
  return samples;
}
function hasTopBar(points) {
  const top=points.filter(p=>p[1]<=.19);
  return top.length>1&&span(top,0)>=.31;
}
export function readyToCompare(strokes,model,key) {
  // Ignore taps and do not bridge a gap left when a finger is lifted.
  const real=strokes.filter(stroke=>stroke.length>1&&
    stroke.slice(1).reduce((sum,p,i)=>sum+distance(stroke[i],p),0)>=12);
  if(!real.length||!model.length)return false;
  const ink=real.flatMap(fill);
  if(span(ink,0)<18||span(ink,1)<30)return false;
  const input=normalize(ink);
  if(key==='5'&&!hasTopBar(input))return false;
  // A 7 without a crossbar is also a complete way to write the digit.
  const parts=key==='7'?model.slice(0,1):model;
  const guide=normalize(parts.flat());
  const width=span(guide,0);
  const hits=shape=>shape.map(point=>input.some(p=>distance(point,p)<=.16));
  const enough=shape=>{
    const found=hits(shape);
    return found.filter(Boolean).length/found.length>=.79&&
      // Avoid announcing a multi-stroke glyph when one part was never drawn.
      parts.every((part,i)=>{
        const start=parts.slice(0,i).reduce((n,p)=>n+p.length,0);
        return found.slice(start,start+part.length).filter(Boolean).length/part.length>=.64;
      });
  };
  return enough(guide)||enough(guide.map(([x,y])=>[width-x,y]));
}
