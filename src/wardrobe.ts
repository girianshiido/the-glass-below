import {activeHero,campaignAction,equip} from './campaign.ts';
import {buy,sell,items,labels,slots,stats} from './equipment.ts';
import type {Owner,Slot} from './equipment.ts';
import type {Game} from './engine.ts';

type View='Buy'|'Sell'|'Equipment'|'Inventory';
const keys=Object.keys(labels) as (keyof typeof labels)[];
const signed=(n:number)=>n>0?'+'+n:String(n);
const bonus=(id:string)=>keys.filter(k=>items[id].bonus[k]).map(k=>signed(items[id].bonus[k]!)+' '+labels[k]).join(' · ')||'No bonus';
const button=(act:string,label:string,disabled=false,style='')=>
  `<button data-chapter="kit:${act}" class="${style}" ${disabled?'disabled':''}>${label}</button>`;

export class Wardrobe {
  shop=false;
  view:View='Equipment';
  owner:Owner='Kael';
  filter:Slot|'All'='All';
  selected='';
  notice='';
  open(shop:boolean){
    this.shop=shop;this.view=shop?'Buy':'Equipment';this.owner='Kael';
    this.filter='All';this.selected='';this.notice='';
  }
  handle(g:Game,action:string){
    const [,op,value]=action.split(':');
    this.notice='';
    if(op==='view'){this.view=value as View;this.filter='All';this.selected='';}
    if(op==='hero')this.owner=value as Owner;
    if(op==='filter'){this.filter=value as Slot|'All';this.selected='';}
    if(op==='slot'){this.view='Inventory';this.filter=value as Slot;this.selected='';}
    if(op==='list')this.selected='';
    if(op==='item'){
      this.selected=value;
      if(value!=='tonic'&&!items[value].users.includes(this.owner)){
        const compatible=g.heroes.find((h,i)=>activeHero(g,i)&&items[value].users.includes(h.name));
        if(compatible)this.owner=compatible.name;
      }
    }
    const id=this.selected;
    if(op==='buy'&&this.view==='Buy'&&this.shop){
      if(id==='tonic'){
        if(!campaignAction(g,'buy-potion'))return false;
        this.notice='Healing tonic added.';
      }else{
        if(!buy(g,id))return false;
        this.view='Inventory';this.filter='All';this.notice='Purchased · In inventory';
      }
      return true;
    }
    if(op==='sell'&&this.view==='Sell'&&this.shop&&sell(g,id)){
      this.notice=items[id].name+' sold · +'+Math.floor(items[id].price/2)+' shards';
      this.selected='';return true;
    }
    if(op==='remove'&&equip(g,this.owner,value as Slot)){
      this.notice='Moved to inventory.';return true;
    }
    if(op==='equip'&&this.view==='Inventory'&&equip(g,this.owner,items[id].slot,id)){
      this.notice=items[id].name+' equipped · '+this.owner;
      this.selected='';this.view='Equipment';return true;
    }
    if(op==='keep'){this.selected='';this.notice='Kept in inventory.';this.view='Buy';}
    return false;
  }
  render(g:Game){
    const c=g.campaign!,{worn,bag}=c.gear,owner=this.owner,kit=worn[owner],view=this.view;
    const locked=g.phase!=='explore';
    const current=stats(owner,c.level,kit,c.expedition?.courierReported);
    const tabs=(this.shop?['Buy','Sell','Equipment','Inventory']:['Equipment','Inventory'])
      .map(v=>button('view:'+v,v,false,v===view?'chosen':'')).join('');
    const heroes=g.heroes.filter((_,i)=>activeHero(g,i)).map(h=>
      button('hero:'+h.name,`<i class="character-art ${h.name.toLowerCase()}"></i>${h.name}`,false,owner===h.name?'chosen':'')).join('');
    const readout=`<div class="kit-stats"><span>ATK <b>${current.attack}</b></span><span>DEF <b>${current.guard}</b></span><span>SPD <b>${current.speed}</b></span><span>${(220/current.speed).toFixed(2)} s / hit</span></div>`;
    const body=()=>{
      if(view==='Equipment')return readout+slots.map(slot=>{
        const id=kit[slot];
        return `<div class="kit-slot">${button('slot:'+slot,`<small>${slot}</small><b>${id?items[id].name:'Empty'}</b><small>${id?bonus(id):'Browse inventory'}</small>`)}
        ${id?button('remove:'+slot,'Unequip',locked):''}</div>`;
      }).join('');
      const id=this.selected;
      if(!id){
        const filters=['All',...slots].map(k=>button('filter:'+k,k,false,this.filter===k?'chosen':'')).join('');
        const stock=view==='Buy'?Object.keys(items).filter(k=>(items[k].stage??Infinity)<=c.stage):Object.keys(bag);
        const rows=stock.filter(k=>this.filter==='All'||items[k].slot===this.filter).map(k=>{
          const item=items[k],price=view==='Buy'?item.price:Math.floor(item.price/2);
          const count=bag[k]??0;
          return button('item:'+k,`<span><b>${item.name}${count&&view!=='Buy'?' ×'+count:''}</b><small>${bonus(k)}</small><small>${item.users.length===3?'All heroes':item.users.join(' · ')}</small></span><strong>${view==='Inventory'?'›':price+' ◇'}</strong>`,false,'kit-item');
        });
        if(view==='Buy'&&this.filter==='All')rows.unshift(button('item:tonic',`<span><b>Healing tonic</b><small>Restores 80 HP · ${c.potions}/9</small></span><strong>12 ◇</strong>`,false,'kit-item'));
        return `<div class="kit-filters">${filters}</div>`+(rows.join('')||'<p class="fine">No spare items here. Unequip an item to move it into inventory.</p>');
      }
      const back=button('list','‹ Back to '+view);
      if(id==='tonic')return `<h3>Healing tonic</h3><p>Restores 80 HP · ${c.potions}/9 carried</p>${button('buy','Buy · 12 shards',g.gold<12||c.potions>=9,'chosen')}${back}`;
      const item=items[id],old=kit[item.slot],fits=item.users.includes(owner);
      const next=stats(owner,c.level,{...kit,[item.slot]:id},c.expedition?.courierReported);
      const comparison=keys.filter(k=>current[k]!==next[k]).map(k=>
        `<div class="kit-change"><span>${labels[k]}</span><b>${current[k]} → <em class="${next[k]>current[k]?'gain':'loss'}">${next[k]}</em></b></div>`).join('');
      const compare=fits?`<p>Replaces ${old?items[old].name:'empty slot'}</p>${comparison||'No stat change.'}`:'<p class="loss">'+owner+' cannot equip this item.</p>';
      const controls=view==='Buy'?button('buy','Buy · '+item.price+' shards',g.gold<item.price,'chosen')
        :view==='Sell'?button('sell','Confirm sale · '+Math.floor(item.price/2)+' shards',false,'chosen')
        :button('equip','Equip now · '+owner,!fits||locked||old===id,'chosen')+(this.shop?button('keep','Keep in inventory'):'');
      return `<div class="kit-detail"><small>${item.slot} · ${item.users.join(' / ')}</small><h3>${item.name}</h3>
        <b>${bonus(id)}</b>${view==='Sell'?'<p>In inventory ×'+bag[id]+'</p>':compare}
        <div class="kit-confirm">${controls}${back}</div></div>`;
    };
    return `<section class="kit"><nav>${tabs}</nav><div class="kit-balance"><span>${locked?'View only during combat':this.notice}</span><b>${g.gold} shards</b></div>
      ${view!=='Sell'&&this.selected!=='tonic'?'<div class="kit-heroes">'+heroes+'</div>':''}
      ${body()}${this.shop?'':'<button data-chapter="party">‹ Party</button>'}</section>`;
  }
}
