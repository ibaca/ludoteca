// Home-only update. Never clear localStorage or delete caches. The current
// release remains usable offline, even if the new worker cannot install.
export async function refreshRelease(workers,reload,{timeout=8000}={}){
  let timer,listener,finished=false;
  const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);workers?.removeEventListener?.('controllerchange',listener);reload();};
  if(!workers?.getRegistration){finish();return;}
  listener=finish;
  workers.addEventListener('controllerchange',listener);
  timer=setTimeout(finish,timeout);
  try{
    const registration=await workers.getRegistration();
    if(!registration){finish();return;}
    if(registration.waiting){registration.waiting.postMessage({type:'LUDOTECA_ACTIVATE_UPDATE'});return;}
    await registration.update();
    if(finished)return;
    if(registration.waiting){registration.waiting.postMessage({type:'LUDOTECA_ACTIVATE_UPDATE'});return;}
    const installing=registration.installing;
    if(!installing){finish();return;}
    const check=()=>{
      if(finished)return;
      if(registration.waiting)registration.waiting.postMessage({type:'LUDOTECA_ACTIVATE_UPDATE'});
      else if(installing.state==='redundant'||installing.state==='activated')finish();
    };
    installing.addEventListener('statechange',check);
    check();
  }catch{finish();}
}

// A static deployment has a content-addressed build ID and a tiny uncached
// release.json. Check on open, foreground, reconnect and once a minute while
// visible. The service worker prepares the new cache but never forces a reload.
export const releaseId=url=>new URL(url).searchParams.get('v');
export const validRelease=value=>typeof value==='string'&&/^[a-f0-9]{12}$/.test(value);
export async function fetchRelease(fetcher=globalThis.fetch,now=Date.now){
  const url=new URL('../release.json',import.meta.url);url.searchParams.set('check',String(now()));
  const response=await fetcher(url.href,{cache:'no-store'});
  if(!response.ok)return null;
  const {version}=await response.json();
  return validRelease(version)?version:null;
}
export function watchRelease({workers,localVersion=releaseId(import.meta.url),fetchVersion=fetchRelease,onAvailable,
  target=globalThis.window,visibility=globalThis.document,intervalMs=60000,now=Date.now,minCheckMs=15000}={}){
  let disposed=false,inflight=false,last=-Infinity,registration,installing,notified=false;
  const notify=()=>{if(!disposed&&!notified){notified=true;onAvailable?.();}};
  const workerState=()=>{if(workers?.controller&&registration?.waiting)notify();};
  const watchInstalling=()=>{
    installing?.removeEventListener?.('statechange',workerState);
    installing=registration?.installing;
    installing?.addEventListener?.('statechange',workerState);
    workerState();
  };
  const observe=reg=>{
    if(reg!==registration){
      registration?.removeEventListener?.('updatefound',watchInstalling);
      registration=reg;
      registration?.addEventListener?.('updatefound',watchInstalling);
    }
    watchInstalling();
  };
  async function check(force=false){
    if(disposed||inflight||visibility?.hidden||(!force&&now()-last<minCheckMs))return;
    inflight=true;last=now();
    try{
      await Promise.allSettled([
        (async()=>{const remote=await fetchVersion();if(validRelease(localVersion)&&validRelease(remote)&&remote!==localVersion)notify();})(),
        (async()=>{if(!workers?.getRegistration)return;const reg=await workers.getRegistration();if(disposed)return;observe(reg);if(reg&&!reg.waiting){await reg.update();if(!disposed)watchInstalling();}})()
      ]);
    }finally{inflight=false;}
  }
  const foreground=()=>{void check();};
  const timer=setInterval(foreground,intervalMs);
  target?.addEventListener?.('focus',foreground);
  target?.addEventListener?.('online',foreground);
  target?.addEventListener?.('pageshow',foreground);
  visibility?.addEventListener?.('visibilitychange',foreground);
  void check(true);
  return {check,dispose(){
    disposed=true;clearInterval(timer);
    target?.removeEventListener?.('focus',foreground);target?.removeEventListener?.('online',foreground);
    target?.removeEventListener?.('pageshow',foreground);visibility?.removeEventListener?.('visibilitychange',foreground);
    registration?.removeEventListener?.('updatefound',watchInstalling);installing?.removeEventListener?.('statechange',workerState);
  }};
}
