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
