import {bearing,cycleMark,symbols} from './field-map.ts';
import type {Chart,Landmark,SymbolKind} from './field-map.ts';
import {drawMap,markerAt} from './map-art.ts';

export function mountChart(body:HTMLElement,chart:Chart,objective:string){
  const kinds=(Object.keys(symbols) as SymbolKind[]).filter(k=>chart.marks.some(m=>m.kind===k));
  const buttons=kinds.map(k=>{
    const [label,color,path]=symbols[k],count=chart.marks.filter(m=>m.kind===k).length;
    return `<button data-mark="${k}" style="--ink:${color}" aria-pressed="false">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${path}"/></svg>
      ${label}${count>1?'<small>×'+count+'</small>':''}</button>`;
  }).join('');
  body.innerHTML=`<section class="field-chart">
    <div class="chart-sheet"><canvas id="full-map" role="img" aria-label="Discovered terrain and landmarks. Use the legend to inspect locations."></canvas></div>
    <div class="chart-details">
      <header><span><b>↑</b> North</span><span>${chart.percent}% explored</span></header>
      <p class="chart-focus" role="status"></p>
      <nav aria-label="Locate on map">${buttons}</nav>
    </div></section>`;
  const canvas=body.querySelector('canvas')!,focus=body.querySelector<HTMLElement>('.chart-focus')!;
  const controls=Array.from(body.querySelectorAll<HTMLButtonElement>('[data-mark]'));
  let current:Landmark|undefined;
  let hits:ReturnType<typeof drawMap>=[];
  const paint=()=>{hits=drawMap(canvas,chart,true,current);};
  function select(m?:Landmark){
    current=m;
    for(const b of controls)b.setAttribute('aria-pressed',String(m?.kind===b.dataset.mark));
    focus.replaceChildren();
    if(m){
      const peers=chart.marks.filter(p=>p.kind===m.kind);
      const note=document.createElement('small');
      const count=peers.length>1?' '+(peers.indexOf(m)+1)+' / '+peers.length:'';
      note.textContent=symbols[m.kind][0]+count+' · '+bearing(chart.party,m);
      note.style.color=symbols[m.kind][1];
      focus.append(note,m.label);
    }else focus.textContent=objective;
    paint();
  }
  for(const button of controls)button.onclick=()=>{
    const kind=button.dataset.mark as SymbolKind,next=cycleMark(chart.marks,kind,current);
    select(next===current?undefined:next);
  };
  canvas.onclick=e=>{
    const bounds=canvas.getBoundingClientRect();
    const next=markerAt(hits,e.clientX-bounds.left,e.clientY-bounds.top,current);
    select(next===current?undefined:next);
  };
  select();
  return paint;
}
