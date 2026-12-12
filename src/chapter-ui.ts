import {CISTERN_STAGE,pipeSignal} from './cistern-world.ts';
import {HARBOUR_STAGE,beaconLit} from './harbour-world.ts';
import {ASSIZE_STAGE} from './assize-world.ts';
import {WEST_STAGE} from './west-weir.ts';
import {SKY_STAGE} from './observatory-world.ts';
import {MINT_STAGE} from './mint-world.ts';
import {CAPITAL_STAGE} from './capital-world.ts';
import {burnersLit,cryptAccess,lowWater} from './expedition-state.ts';
import {campaignAction,campaignObjective,MAX_LEVEL,xpNeeded,ESTUARY_STAGE,activeHero,companion,partyNeedsRest,REST_COST} from './campaign.ts';
import {ARCHIVE_STAGE} from './root-archive.ts';
import {MERIDIAN_STAGE,MERIDIAN_ORDER} from './meridian-world.ts';
import {WICKGLASS_STAGE} from './wickglass-world.ts';
import {PILINGS_STAGE} from './pilings-world.ts';
import {RIVER_STAGE} from './river-world.ts';
import type {Sound} from './audio-state.ts';
import type {Zone} from './campaign.ts';
import {skillPower,SKILLS,partySkills} from './engine.ts';
import type {Game} from './engine.ts';
export const ZONE_NAMES:Record<Zone,string>={village:'Greyhaven',road:'Old Pine Road',glassworks:'The Silent Glassworks',crypts:'The Glass Crypts',estuary:'Saltreach',lockworks:'The Drowned Lock',annealing:'The Annealing Wing',warehouse:'The Bonded Warehouse',river:'Mudlark Reach',pilings:'White Pilings',wickglass:'Wickglass',meridian:'The Bell Meridian',rootarchive:'The Root Archive',capital:'The Crown Ward',mint:'The Crown Mint',observatory:'The Royal Observatory',westweir:'The West Weir',assize:'The Last Assize',harbour:'Gullhook Harbour',cistern:'The Singing Cistern'};
const mark=(letter:string)=>{const frame:Record<string,number>={E:0,M:1,T:2,L:3};return `<span class="speaker-seal character-art ${letter==='K'?'kael':letter==='L'?'lys':letter==='N'?'neris':'resident'}" style="--portrait:${frame[letter]??0}" aria-hidden="true"></span>`;};
export class ChapterUI{
 constructor(private root:HTMLElement,private get:()=>Game,private changed:()=>void,private show:(title:string,html:string)=>void,private play:(sound:Sound)=>void){
 root.addEventListener('click',e=>{const action=(e.target as Element).closest<HTMLElement>('[data-chapter]')?.dataset.chapter;if(action)this.action(action);});
 document.getElementById('dialog-body')!.addEventListener('click',e=>{const el=(e.target as Element).closest<HTMLElement>('[data-chapter]');if(el&&!el.hasAttribute('disabled'))this.action(el.dataset.chapter!);});
 }
 render(){this.root.hidden=true;}
 action(action:string,origin?:Game['position']){const g=this.get(),c=g.campaign;if(!c)return;
 if(action==='walk'){this.close();g.message='';this.changed();return;}
 if(action==='furnace'){this.close();g.message='Approach the Watcher in the centre of the furnace hall.';this.changed();return;}
 if(action==='region'){this.region();return;}
 if(action==='journal'){this.journal();return;}
 if(action==='party'){this.party();return;}
 if(action==='report-courier'&&campaignAction(g,action)){
   this.changed();
   this.show('The courier’s last run',this.dialogue('E','“I thought he had taken their money. The ledger says he tried to return the names. He put his stamp on the order so the blame would be his alone.”')
     +'<p class="reward-line">Courier’s seal · +4 maximum MP for the party</p><button class="secondary" data-chapter="elara">Continue speaking with Elara</button>');
   return;
 }
 if(action==='return-lantern'&&campaignAction(g,action)){this.changed();this.neris(true);return;}
 if(action==='open-river-gate'&&campaignAction(g,action)){
   g.message='The grille lifts. Follow the stone causeway east to the archive.';
   this.changed();
   return;
 }
 if(action==='river-letters'&&campaignAction(g,action)){
   this.changed();
   this.show('The stranded mail',this.dialogue('N','“Those seals belong to Saltreach. I’ll see the letters into the right hands when we’re back at the boathouse.”')+'<button class="primary" data-chapter="walk">Take the mail bundle</button>');
   return;
 }
 if(action==='return-river-letters'&&campaignAction(g,action)){
   this.changed();
   this.interior('neris','The letters come home',this.dialogue('N','“A winter’s worth of news. I know which doors to knock on.”')+'<p class="reward-line">+35 shards · Up to 2 healing tonics</p><button class="secondary" data-chapter="neris">Speak with Neris</button>');
   return;
 }
 if(action==='river-register'){
   const completed=campaignAction(g,action);
   if(completed)this.changed();
   this.show('The register of names',
     '<blockquote class="story-quote">M. Venn. Released to the White Pilings. Transfer received. Name retained.</blockquote>'
     +'<p class="dialog-intro">Tucked between the pages is a strip of cloth tied in Lys’s knot. In her hand, it reads: “I found the barge empty. He was here. I took the north channel.”</p>'
     +this.dialogue('N','“The White Pilings mark the mouth of a canal. It hasn’t been on a chart in years. My father used to take me there.”')
     +(completed?'<p class="reward-line">Chapter III complete · +45 shards · +75 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Look for the north landing</button>');
   return;
 }
 if(action==='lys-pilings'){
   if(campaignAction(g,action)){
     this.changed();
     this.show('Chapter IV · The White Pilings',
       this.dialogue('L','“Merrin made it this far. I found his knife wedged into the grille. He leaves it when he needs both hands but means to come back.”')
       +this.dialogue('N','“The old siphon has two counterweights, one on each bank of the cut. Lift both and we can get inside.”')
       +'<button class="primary" data-chapter="walk">Follow the causeways</button>');
   }else this.show('Lys',this.dialogue('L',c.stage>=PILINGS_STAGE.complete
     ?'“I’ll see those people home. Find Merrin before the bell puts him back to work.”'
     :'“I’ll keep the lantern lit. Try the stone tracks north and south of the camp.”'));
   return;
 }
 if(action==='northRatchet'||action==='southRatchet'){
   if(campaignAction(g,action))this.changed();
   return;
 }
 if(action==='pilings-camp'){
   this.show('The lantern camp',this.dialogue('N','“The boards are dry. We can make a fire here.”')+this.restOption());
   return;
 }
 if(action==='pilings-stock'){
   if(campaignAction(g,action)){
     this.changed();
     this.show('The keeper’s supplies','<p class="reward-line">Up to 2 healing tonics</p>');
   }
   return;
 }
 if(action==='pilings-memory'){
   const completed=campaignAction(g,action);
   if(completed)this.changed();
   this.show('The witness cylinder',
     '<p class="dialog-intro">The cylinder turns, and a man’s voice rises between the strokes of a distant bell.</p>'
     +'<blockquote class="story-quote">“They took three names out of the book before they asked me to speak. I am recording them here. The people they belong to are still in the settling rooms. If someone finds this, tell Lys I took the night barge to Wickglass. Tell her I went by choice.”</blockquote>'
     +this.dialogue('N','“Those settling rooms are under the camp. I’ll tell Lys where to look. Wickglass is past the next tide lock.”')
     +(completed?'<p class="reward-line">Chapter IV complete · +70 shards · +95 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Take the east passage</button>');
   return;
 }
 if(action==='merrin'){
   if(campaignAction(g,action)){
     this.changed();
     this.show('Chapter V · The Unwritten Names',
       '<blockquote class="story-quote">“You have my recording. Good. They used the names as moulds. Once the bell rings, nobody outside Wickglass will remember the people they took.”</blockquote>'
       +this.dialogue('N','“We can bring the names back through the bell itself. To get inside, fetch the seal from the night register in the north office, or drain the service tunnel from the south sluice.”')
       +'<button class="primary" data-chapter="walk">Choose a way into the foundry</button>');
   }else this.show('Merrin',`<p class="dialog-intro">${c.stage>=WICKGLASS_STAGE.complete?'“Lys will bring the survivors back to Greyhaven. I’m going with her. Someone has to learn their names again.”':'“The two routes meet at the casting floor. Keep enough strength for the Cantor.”'}</p>`);
   return;
 }
 if(action==='wickglass-ledger'||action==='wickglass-sluice'){
   if(campaignAction(g,action))this.changed();
   return;
 }
 if(action==='wickglass-rest'){
   this.show('The watch shelter',this.dialogue('N','“We can rest here before we go into the foundry.”')+this.restOption());
   return;
 }
 if(action==='wickglass-names'){
   const completed=campaignAction(g,action);
   if(completed)this.changed();
   this.show('The Unwritten Names',
     '<p class="dialog-intro">Kael seats the witness cylinder in the bell’s mould. The names come back one by one. At the fourth stroke, he hears his own voice reciting a name he still cannot remember.</p>'
     +this.dialogue('N','“Merrin got three of them out. There were four lines in that mould. Look at the date on the last one. Whoever signed it knew you before you came to Greyhaven.”')
     +(completed?'<p class="reward-line">Chapter V complete · +95 shards · +125 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Look for the service lift</button>');
   return;
 }
 if(action==='lys-meridian'){
   this.show('Chapter VI · The Last Witness',this.dialogue('L','“Merrin is taking the survivors home. I stayed to hear what the bell remembers about you. There’s an inscription by the bridge. It tells the keepers how to wake the old resonators.”'));
   return;
 }
 if(action==='meridian-inscription'){
   this.show('The keeper’s inscription','<blockquote class="story-quote">Let bronze call the living. Let glass answer with their names. Let stone keep what remains.</blockquote><p class="dialog-intro">The bronze bell stands on the south terrace. The glass chimes hang on the north terrace. The stone drum waits by the bridge.</p>');
   return;
 }
 const resonator=MERIDIAN_ORDER.find(id=>id===action);
 if(resonator){
   if(campaignAction(g,resonator)){
     this.play(resonator);
     this.changed();
   }
   return;
 }
 if(action==='meridian-rest'){
   this.show('The watchfire',this.dialogue('N','“The old keepers left dry wood under the bench.”')+this.restOption());
   return;
 }
 if(action==='meridian-tablet'){
   const found=campaignAction(g,action);
   if(found)this.changed();
   this.show('The erased duty roster','<blockquote class="story-quote">Kael Vey, keeper of the fourth bell. Record amended by his own hand. Names released without leave.</blockquote>'+(found?'<p class="reward-line">+85 XP</p>':''));
   return;
 }
 if(action==='meridian-memory'||action==='meridian-keep'||action==='meridian-return-memory'){
   if(action!=='meridian-memory'&&campaignAction(g,action))this.changed();
   const ending=c.expedition?.meridianEnding;
   if(ending){
     this.show('The Last Witness',
       (ending==='return'
         ?this.dialogue('K','“The bell can have the power back. My name is mine.”')+this.dialogue('L','“Kael Vey. I’ll tell Merrin who opened the doors.”')
         :this.dialogue('K','“I’ll carry what I took. Someone should remember the faces the bell hid.”')+this.dialogue('N','“Then when you hear it ring again, tell us. No more keeping watch alone.”'))
       +'<p class="reward-line">Chapter VI complete</p><button class="primary" data-chapter="walk">Return to the watchfire</button>');
     return;
   }
   this.show('The last mirror',
     '<p class="dialog-intro">The mirror remembers Kael Vey, keeper of the fourth bell. To release the first prisoners, he fed the bell his own name. The bargain left him with the power to hear stolen names, and with no memory of how he had acquired it.</p>'
     +this.dialogue('L','“You’ve heard your name now. You can give up the power that came with it, or carry it and remember every name it has taken.”')
     +'<button class="primary" data-chapter="meridian-return-memory">Give up the power</button><button class="secondary" data-chapter="meridian-keep">Keep carrying the names</button>');
   return;
 }
 if(action==='cistern-bridge'||action==='cistern-recall'){
   if(campaignAction(g,action)){
     this.play('gate');
     g.message=c.expedition?.bridgeAcross?'East and west galleries connected.':'North and south galleries connected.';
     this.changed();
   }
   return;
 }
 if(action==='cistern-book'){
   const found=campaignAction(g,action);
   if(found){this.play('reward');this.changed();}
   this.show('The pump log',
     '<blockquote class="story-quote">The old organ can repeat a man’s last words. Never open a lock for a voice alone. Strike the pipe and let the worker finish the count. Seven knocks between the two of you. — Iva, night shift</blockquote>'
     +this.dialogue('N','“Her name is on both boat lists. Each crew thought she was aboard the other boat.”')
     +(found?'<p class="reward-line">Brass tapping key · +120 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Leave the pump room</button>');
   return;
 }
 if(action==='cistern-pipes'){
   const {call,replies}=pipeSignal(c.expedition?.firstBeacon);
   if(c.stage>=CISTERN_STAGE.answered){
     this.show('The speaking pipes','<p class="dialog-intro">The north sluice stands open. The pipes are quiet.</p>');
   }else if(!c.expedition?.pumpLog){
     this.show('The speaking pipes',this.dialogue('N','“Three voices, all saying the same thing. We need the tapping key. Try the pump room at the end of the east gallery.”'));
   }else{
     this.play('meridian-bronze');
     this.show('The speaking pipes',
       '<p class="dialog-intro">Kael taps '+call+' times. Three voices call out in unison. “Please. I’m still down here.” Then the replies come back through the metal.</p>'
       +'<p class="fine">Pump log · Seven knocks between the two of you.</p>'
       +replies.map((n,i)=>'<button class="secondary" data-chapter="pipe-'+n+'">'+['Copper','Iron','Lead'][i]+' · '+n+' knocks</button>').join(''));
   }
   return;
 }
 if(action.startsWith('pipe-')){
   if(campaignAction(g,action)){
     this.play('gate');this.changed();
     this.show('The twenty-eighth voice',
       '<p class="dialog-intro">“I’ve been tapping for two days. Whoever you are, please tell my husband it’s his turn to make supper.”</p>'
       +this.dialogue('K','“The north gate is up. Keep talking, Iva. We’ll follow your voice.”')
       +'<p class="reward-line">North gallery opened · +160 XP</p><button class="primary" data-chapter="walk">Return to the bridge</button>');
   }else{
     this.play('meridian-stone');
     this.show('An echo','<p class="dialog-intro">The pipe repeats the same plea, down to the catch in her breath.</p><button class="primary" data-chapter="cistern-pipes">Listen again</button>');
   }
   return;
 }
 if(action==='cistern-felt'){
   const found=campaignAction(g,action);
   if(found){this.play('gate');this.changed();}
   this.show('The felt damper',
     '<p class="dialog-intro">A thick strip of felt settles across the bass pipes. For the first time, Kael can hear the water under his feet.</p>'
     +(found?'<p class="reward-line">Full Organ weakened · +175 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Leave the workshop</button>');
   return;
 }
 if(action==='cistern-iva'&&campaignAction(g,action)){
   this.play('gate');this.changed();
   this.show('The air lock',
     '<p class="dialog-intro">A woman in a soaked work coat squeezes through the hatch. She has a dented spoon in one hand. The handle has snapped clean off.</p>'
     +this.dialogue('N','“Was that what we heard through the fountain?”')
     +'<p class="dialog-intro">“I tried my ring first. It went straight through the grate.” She pockets the spoon. “I’d like to go home now.”</p>'
     +'<button class="primary" data-chapter="walk">Lead Iva to the south stair</button>');
   return;
 }
 if(action==='harbour-rest'){
   this.show('Chapter XIII · The Lantern Run',
     this.dialogue('N','“Two boats out there. My father’s old tug to the west, a skiff full of glassworkers to the east. Those lights in the water are the wyrm’s eyes. They’ll steer straight for them.”')
     +this.dialogue('K','“The outer span still stands. We can reach both lights without coming back through here.”')
     +'<p class="fine">The first boat in can help. The tug will break the wave. The glassworkers can shield your MP.</p>'+this.restOption());
   return;
 }
 if(action==='harbour-west'||action==='harbour-east'){
   const west=action==='harbour-west',side=west?'west':'east';
   const lit=beaconLit(side,c.expedition?.firstBeacon,c.stage);
   if(!lit){
     this.show(west?'West beacon':'East beacon',
       this.dialogue('N',west?'“The tug’s still towing a breakwater net. Bring her in first and she’ll take the worst of the wave.”':'“The glassworkers know how to turn the black tide. Bring them in first and it won’t drain our magic.”')
       +'<p class="reward-line">'+(c.expedition?.firstBeacon?'The second light will open the south pier.':west?'West first · Weaker Keelbreaker':'East first · No MP drain from Black Tide')+'</p>'
       +'<button class="primary" data-chapter="light-'+side+'">Light the beacon</button><button class="secondary" data-chapter="walk">Leave it dark</button>');
     return;
   }
   this.show('The beacon',this.dialogue('N','“That crew is safe.”')+'<p class="fine">'+campaignObjective(g)+'</p>');
   return;
 }
 if(action==='light-west'||action==='light-east'){
   const west=action==='light-west';
   if(!campaignAction(g,west?'harbour-west':'harbour-east'))return;
   this.play('gate');this.changed();
   this.show('The Lantern Run',
     '<p class="dialog-intro">'+(west?'A rusty tug answers with two short blasts. On the wheelhouse roof, a boy waves a coat twice his size.':'The skiff turns into the channel. The glassworkers raise their mirrors one by one until the whole boat shines.')+'</p>'
     +(c.stage===HARBOUR_STAGE.lit?this.dialogue('N','“Both crews are in. They’ve lifted the boom. Look at the end of the south pier, Kael. It’s coming up.”'):'')
     +'<button class="primary" data-chapter="walk">Back to the pier</button>');
   return;
 }
 if(action==='harbour-wreck'){
   const found=campaignAction(g,action);
   if(found){this.play('reward');this.changed();}
   this.show('The wreck of the Linnet',
     '<p class="dialog-intro">Inside a tobacco tin lies a child’s drawing of a red tug. A little girl stands on the roof, waving a coat twice her size.</p>'
     +this.dialogue('N','“That was my first crossing. Father always said he’d lost this.”')
     +(found?'<p class="reward-line">Drawing recovered · +35 shards · +155 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Leave the wreck</button>');
   return;
 }
 if(action==='assize-lys'){
   this.show('Chapter XII · The Last Assize',
     this.dialogue('L',c.expedition?.westEnding==='record'
       ?'“The clerks read your testimony. They raised the grille on the north gallery so we can reach the hearing chamber.”'
       :'“I have the families’ pages. Merrin opened the south service passage to keep them away from the public gallery.”')
     +this.dialogue('N','“The Marshal has put the chamber under an emergency order. It means he can shut the court and seize every copy. If we disconnect the auxiliary cord in the south belfry, his bell will have less power.”')
     +'<button class="primary" data-chapter="walk">Leave the stair</button>');
   return;
 }
 if(action==='assize-rest'){
   this.show('The stair refuge',this.dialogue('N','“The clerks leave this room unlatched. We can rest here.”')+this.restOption());
   return;
 }
 if(action==='assize-cord'){
   const cut=campaignAction(g,action);
   if(cut){this.play('gate');this.changed();}
   this.show('The auxiliary cord',
     '<p class="dialog-intro">The auxiliary cord falls slack. The bell in the chamber gives a single dull note.</p>'
     +(cut?'<p class="reward-line">+145 XP · The Marshal’s Toll can now be interrupted</p>':'')
     +'<button class="primary" data-chapter="walk">Leave the belfry</button>');
   return;
 }
 if(action==='assize-order'){
   const lifted=campaignAction(g,action);
   if(lifted){this.play('reward');this.changed();}
   this.show('Chapter XII · The Last Assize',
     '<p class="dialog-intro">Kael tears the emergency order from its brass frame. The locks let go. From the gallery he hears the clerks call the first witness by name.</p>'
     +this.dialogue('L',c.expedition?.westEnding==='record'
       ?'“They kept your signed account with the case. The families can speak for themselves when they’re ready.”'
       :'“The families have their pages. The clerks opened the hearing on the strength of the Marshal’s own order.”')
     +(c.expedition?.westCovenant?this.dialogue('K','“The original covenant is with the clerk. Let them read it aloud, all of it this time.”'):'')
     +this.dialogue('N','“Two of the witness boats missed the tide. The harbour lights are out. Come through the south door with me.”')
     +(lifted?'<p class="reward-line">Chapter XII complete · +250 shards · +350 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Leave the hearing chamber</button>');
   return;
 }
 if(action==='west-merrin'){
   this.show('Chapter XI · What the River Keeps',
     '<blockquote class="story-quote">The conduit is still carrying whole lives toward the holding chamber. I traced it to a pump valve above the flooded gallery. The gate will open when the water falls. — Merrin</blockquote>'
     +this.dialogue('N','“I can hear the pump from here. We’ll find it in the north alcove.”')
     +'<button class="primary" data-chapter="walk">Follow the conduit</button>');
   return;
 }
 if(action==='west-rest'){
   this.show('The pump shelter',this.dialogue('N','“There’s dry timber and a place to sit. We have time.”')+this.restOption());
   return;
 }
 if(action==='west-drain'){
   if(campaignAction(g,action)){
     this.play('gate');
     g.message='The water recedes. The lower gallery is open.';
     this.changed();
   }
   return;
 }
 if(action==='west-covenant'){
   const found=campaignAction(g,action);
   if(found){this.play('reward');this.changed();}
   this.show('The original covenant',
     '<blockquote class="story-quote">If the Weir fails, let the flood take the lower wards before one child is charged for its upkeep. I offer my remaining years in surety. — Kael of Greyhaven</blockquote>'
     +this.dialogue('K',c.expedition?.skyContract
       ?'“The copy at the observatory left the second sentence intact. They struck out the first.”'
       :'“I signed to buy the ward time. They used my signature to make everyone a debtor.”')
     +(found?'<p class="reward-line">+135 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Take the covenant</button>');
   return;
 }
 if(action==='west-release'){
   const ending=c.expedition?.westEnding;
   this.show('The final register',ending
     ?'<p class="dialog-intro">'+(ending==='record'
       ?'The court received Kael’s signed account. The personal pages have gone back to the families.'
       :'The personal pages are on their way home. Nothing remains in the chamber that can tax another life.')+'</p>'
     :this.dialogue('N','“Shut the sluice for good. Then decide who should keep the pages.”')
       +'<button class="primary" data-chapter="west-copy">Send Kael’s testimony to the court</button>'
       +'<button class="secondary" data-chapter="west-close">Return the pages privately</button>');
   return;
 }
 if((action==='west-copy'||action==='west-close')&&campaignAction(g,action)){
   this.play('reward');this.changed();
   this.show('Chapter XI · What the River Keeps',
     '<p class="dialog-intro">The spokes turn once. The channel runs clear, carrying no voices this time.</p>'
     +this.dialogue('K',action==='west-copy'
       ?'“Put my account in the court record. The families keep their own pages. I’ll answer for mine.”'
       :'“Bring each page to the person whose name it bears. They decide what anyone else gets to read.”')
     +'<p class="reward-line">Chapter XI complete · +230 shards · +320 XP</p>'
     +'<button class="primary" data-chapter="walk">Look for the court stair</button>');
   return;
 }
 if(action==='sky-log'){
   this.show('Chapter X · The Borrowed Years',
     '<blockquote class="story-quote">The Crown is where the first years were counted. The Needle is where they were sent. If the dome must be opened, point the transit lens back towards the Harbour, where the people who lost those years live.</blockquote>'
     +this.dialogue('N','“Look for the lens on the north terrace. Beyond it we can see where those shipments ended up.”')
     +'<button class="primary" data-chapter="walk">Continue to the terrace</button>');
   return;
 }
 if(action==='sky-rest'){
   this.show('The keeper’s shelter',this.dialogue('N','“The keeper left enough oil for one more watch.”')+this.restOption());
   return;
 }
 if(action==='sky-lens'||action.startsWith('sky-aim-')){
   if(action==='sky-aim-harbour'&&campaignAction(g,action)){this.play('gate');this.changed();}
   this.show('The transit lens',c.expedition?.skyLens
     ?'<p class="dialog-intro">The beam settles on the Harbour. The lock on the dome retracts.</p><button class="primary" data-chapter="walk">Enter the dome</button>'
     :(action==='sky-lens'?'':'<p class="dialog-intro">The lens glows, but the lock holds.</p>')
       +'<p class="dialog-intro">Three bearings are cut into the brass collar.</p>'
       +'<button class="secondary" data-chapter="sky-aim-crown">The Crown</button>'
       +'<button class="secondary" data-chapter="sky-aim-needle">The Needle</button>'
       +'<button class="secondary" data-chapter="sky-aim-harbour">The Harbour</button>');
   return;
 }
 if(action==='sky-contract'){
   const found=campaignAction(g,action);
   if(found){this.play('reward');this.changed();}
   this.show('The sealed contract',
     '<blockquote class="story-quote">Let the bearer’s years be held in trust until the West Weir can be opened. Witnessed by Kael of Greyhaven.</blockquote>'
     +this.dialogue('K','“The last stroke on the signature turns back on itself. I still write it that way.”')
     +(found?'<p class="reward-line">+125 XP</p>':'')+'<button class="primary" data-chapter="walk">Take the contract</button>');
   return;
 }
 if(action==='sky-release'){
   const closed=campaignAction(g,action);
   if(closed){this.play('reward');this.changed();}
   this.show('Chapter X · The Borrowed Years',
     '<p class="dialog-intro">Kael turns the wheel towards the Harbour. One name after another clears from the dial, and lights come on along the coast. At the far end of the chart, one black mark stays fixed above the West Weir.</p>'
     +this.dialogue('N','“The people we came for have their years back. But something at the Weir is still drawing from the machine.”')
     +(closed?'<p class="reward-line">Chapter X complete · +200 shards · +285 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Look for the northeast hatch</button>');
   return;
 }
 if(action==='mint-merrin'){
   this.show('Chapter IX · The Price of a Name',
     '<blockquote class="story-quote">'+(c.expedition?.capitalVerdict==='public'
       ?'The workers read the docket. They opened the north grille before their shift and left the keys in the lock.'
       :'The original orders are safe. I paid a boatman to leave the south service grille open. The guards are still watching the north entrance.')
       +' Look for the smelting hall. Everything the court collected went there. — Merrin</blockquote>'
       +'<button class="primary" data-chapter="walk">Follow the rails</button>');
   return;
 }
 if(action==='mint-rest'){
   this.show('The watch room',this.dialogue('N','“We can rest while the next furnace is still cold.”')+this.restOption());
   return;
 }
 if(action==='mint-ledger'){
   const found=campaignAction(g,action);
   if(found){this.play('reward');this.changed();}
   this.show('The wage ledger','<blockquote class="story-quote">The old wages were paid in coin. The new wages shall be paid in years. The difference is remitted to the Astronomer’s Office.</blockquote>'
     +this.dialogue('K','“The missing names are written beside the amounts. Someone is keeping accounts.”')
     +(found?'<p class="reward-line">+100 XP</p>':'')+'<button class="primary" data-chapter="walk">Take the ledger</button>');
   return;
 }
 if(action==='mint-crucible'){
   const closed=campaignAction(g,action);
   if(closed){this.play('reward');this.changed();}
   this.show('Chapter IX · The Price of a Name',
     '<p class="dialog-intro">The feeder stops. Coins ring against the floor, then the voices caught inside them fall quiet. On the last tray, Kael finds a delivery stamp for the royal observatory.</p>'
     +this.dialogue('N','“The Mint paid for the transfers. Someone at the observatory asked for the years they took.”')
     +(closed?'<p class="reward-line">Chapter IX complete · +170 shards · +240 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Look for the northeast door</button>');
   return;
 }
 if(action==='lys-capital'){
   if(!origin)return;
   const met=campaignAction(g,action,origin);
   if(met)this.changed();
   this.show(met?'Chapter VIII · The Public Docket':'Lys in the Crown Ward',
     this.dialogue('L',c.stage>=CAPITAL_STAGE.magistrateDefeated
       ?'“Merrin is waiting at the east quay. I’ll tell him what we did here.”'
       :'“Merrin was the fourth name on your roll. He came back to the capital to get the court’s copy of the orders. He made it out through the east quay, but I stayed. I saw who signed them.”')
     +this.dialogue('N','“We can make the court reopen the case with a copy of the order and your testimony.”')
     +'<button class="primary" data-chapter="walk">Return to the street</button>');
   return;
 }
 if(action==='capital-rest'){
   this.show('The safehouse',this.dialogue('N','“Lys left a lamp burning. We can rest here.”')+this.restOption());
   return;
 }
 if(action==='capital-orders'){
   const found=campaignAction(g,action);
   if(found){this.play('reward');this.changed();}
   this.show('The countersigned orders',
     '<blockquote class="story-quote">The Office of the Gilt Magistrate confirms custody. Deliver all four witnesses to the Crown Mint. Strike every name from the public record.</blockquote>'
     +this.dialogue('K',c.expedition?.archiveTransferList
       ?'“The copy from the Root Archive has the same docket number. We can match every order to a witness.”'
       :'“These are the orders for Greyhaven. The court’s own seal is still on the wax.”')
     +'<button class="primary" data-chapter="walk">Take the court copy</button>');
   return;
 }
 if(action==='capital-docket'){
   const verdict=c.expedition?.capitalVerdict;
   this.show('The public docket',
     verdict?'<p class="dialog-intro">'+(verdict==='public'
       ?'The court’s signed orders are on the public docket. A second copy has reached the east quay.'
       :'The orders are filed under seal. Lys holds the only key.')+'</p>'
       :this.dialogue('L','“The people we brought home are safe for tonight. Publish the names and they can claim their houses and wages in the morning. The Mint will know where to find them.”')
       +this.dialogue('N','“If we seal the evidence, we have time to get them away. We’ll have to find another way to give them their lives back.”')
       +'<button class="primary" data-chapter="capital-public">Publish the orders and names</button><button class="secondary" data-chapter="capital-sealed">Seal the witnesses’ names</button>');
   return;
 }
 if((action==='capital-public'||action==='capital-sealed')&&campaignAction(g,action)){
   this.play('reward');this.changed();
   this.show('Chapter VIII · The Public Docket',
     '<p class="dialog-intro">'+(action==='capital-public'
       ?'Copies of the docket are already out on the street. The Crown Mint sends guards to collect them, but the first copies have made it across the ward.'
       :'Lys locks the witness list in the court casket and takes the key. By the time the Mint’s guards reach the ward, the witnesses’ boat is out on the river.')+'</p>'
     +this.dialogue('N','“The Magistrate signed the orders, but the Mint paid for every transfer. I’d like to know what they were buying.”')
     +'<p class="reward-line">Chapter VIII complete · +150 shards · +200 XP</p><button class="primary" data-chapter="walk">Look for the northeast door</button>');
   return;
 }
 if(action==='archive-echo'||action==='archive-affidavit'){
   const oath=action==='archive-echo';
   const opened=campaignAction(g,action);
   if(opened){this.play('gate');this.changed();}
   const matching=oath===(c.expedition?.meridianEnding==='keep');
   this.show(oath?'The listening door':'The witness counter',
     matching?(oath
       ?this.dialogue('K','“I name the person before the debt.” The bell answers in Kael’s voice. The seal lifts.')
       :'<p class="dialog-intro">Merrin’s statement slides into the register. One by one, three impressions glow beside the signatures. The seal lifts.</p>')
       :'<p class="dialog-intro">The seal stays dark. The other approach offers a different way in.</p>');
   return;
 }
 if(action==='archive-shelf'){
   const found=campaignAction(g,action);
   if(found)this.changed();
   this.show('The original transfer list',
     '<blockquote class="story-quote">Duplicate sent to the capital. Request for release refused. Original retained by the Root Archive.</blockquote>'
     +(found?'<p class="reward-line">+95 XP</p>':''));
   return;
 }
 if(action==='archive-roll'){
   const restored=campaignAction(g,action);
   if(restored){this.play('reward');this.changed();}
   this.show('The living roll',
     '<p class="dialog-intro">Kael returns the names to the register. Beside each one, the archive writes a place where its owner may be found. Three names lead back to Greyhaven. A fourth points to the capital.</p>'
     +this.dialogue('N','“The people we brought home can give evidence now. This book says who ordered the transfers.”')
     +(restored?'<p class="reward-line">Chapter VII complete · +130 shards · +175 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Look for the east passage</button>');
   return;
 }
 if(action==='elara-archive'){
   if(campaignAction(g,action)){
     this.changed();
     this.show('Chapter VII · The Living Roll',this.dialogue('E',c.expedition?.meridianEnding==='keep'
       ?'“The old door beside the council hall opens into our archive. Go north at the first stair. The listening door will recognise the oath you still carry.”'
       :'“Merrin brought three signed statements. Take them into the archive through the old door beside the council hall. Use the south counter. Its seal answers to living witnesses.”')
       +'<button class="primary" data-chapter="walk">Find the old door</button>');
   }
   return;
 }
 if(action==='elara'){
 if(c.stage>=CISTERN_STAGE.rescued){
   const done=campaignAction(g,action,origin);
   if(done){this.play('reward');this.changed();}
   this.show('Chapter XIV · The Twenty-Eighth Chair',
     this.dialogue('E','“We had two names for her. Her maiden name on the tug’s list, her married name on the skiff’s. I crossed one out and thought I’d done a good day’s work.”')
     +'<p class="dialog-intro">Iva pulls up a chair. Her husband pushes a bowl across the table and waits until she has finished the first spoonful before he asks where she has been.</p>'
     +this.dialogue('K',c.expedition?.westEnding==='record'?'“We’ll add her words to mine at the hearing. In her own hand.”':'“She can decide which name goes on her page. Or keep them both.”')
     +(done?'<p class="reward-line">Chapter XIV complete · +280 shards · +390 XP</p>':'')
     +'<button class="primary" data-chapter="walk">Leave the table</button>');
   return;
 }
 if(c.stage>=HARBOUR_STAGE.complete){
   this.show('Chapter XIV · The Twenty-Eighth Chair',
     this.dialogue('E','“I counted twenty-seven voices at supper. Then a twenty-eighth joined in, through the fountain. She knew the verse we used to sing on the night shift.”')
     +this.dialogue('N','“The old pump crews kept a log in the east gallery. Turn the bridge at its centre to reach it.”')
     +'<button class="primary" data-chapter="walk">Find the hatch south of the fountain</button>');
   return;
 }
 if(c.stage>=HARBOUR_STAGE.home){
   const completed=campaignAction(g,action,origin);
   if(completed){this.play('reward');this.changed();}
   this.show('Chapter XIII · The Lantern Run',
     this.dialogue('E','“I set two places for the witnesses. You brought me twenty-seven people and a dog. Mara’s gone to borrow every chair in the village.”')
     +this.dialogue('N',c.expedition?.harbourWreck?'“That boy on the tug asked me if I’d ever been to sea. I showed him the drawing. He wants to keep it in the wheelhouse.”':'“The boy on the tug asked me if I’d ever been to sea. I let him teach me how to tie a bowline.”')
     +this.dialogue('K',c.expedition?.westEnding==='record'?'“Let the court have my account. I’d like to hear theirs over supper.”':'“I’ll put the pages on the table. They can take theirs home after supper.”')
     +(completed?'<p class="reward-line">Chapter XIII complete · +260 shards · +360 XP</p>':'')
     +'<button class="primary" data-chapter="elara">Listen to the fountain</button>');
   return;
 }
 if(c.stage>=ARCHIVE_STAGE.complete){
   this.show('Elara in Greyhaven',this.dialogue('E','“Three households have their names back. We’ll take the living roll to the council tomorrow.”')
     +(c.expedition?.archiveTransferList?this.dialogue('E','“The original orders bear the capital’s seal. Keep a copy with you when you travel.”'):''));
   return;
 }
 if(c.stage>=ARCHIVE_STAGE.briefed){
   this.show('Elara in Greyhaven',this.dialogue('E','“The archive door is at the front of the council hall, just to my right. Bring the living roll back into use.”'));
   return;
 }
 if(c.stage>=MERIDIAN_STAGE.complete){
   const evidence=c.expedition?.meridianRoster
     ?this.dialogue('E','“Your name is still on the roster, under the scraping. We’ll show them the line you struck out and the names you put back.”'):'';
   this.show('Elara in Greyhaven',this.dialogue('E',c.expedition?.meridianEnding==='return'
     ?'“The survivors said the bell stopped calling their names. They remember who let them out.”'
     :'“Merrin said you remembered the fourth bell. If it calls again, come to us before you answer.”')+evidence
     +this.dialogue('E','“Names returned by the bell still need a place in the living roll. The original lies beneath our council hall.”')
     +'<button class="primary" data-chapter="elara-archive">Ask about the Root Archive</button>');
   return;
 }

 const report=c.expedition?.ledger&&!c.expedition.courierReported
   ?'<button class="secondary" data-chapter="report-courier">Show her the courier’s ledger</button>':'';

 if(c.stage>=ESTUARY_STAGE.rumor){
   const rumor=c.stage===ESTUARY_STAGE.rumor;
   const line=rumor
     ? '“Two short notes, then one long. That was how my brother called me home.”'
     : '“The coast road branches north from the pines. Neris keeps the boathouse at Saltreach.”';
   const invitation=rumor
     ? this.dialogue('L',line)+this.dialogue('E','“Then ask Neris. Take the side trail north from the first clearing. The old tollgate controls the bridge across the inlet. Follow the causeway on the far side to Saltreach.”')
     : this.dialogue('E',line);
   this.show('Elder Elara',invitation+(rumor?'<button class="primary" data-chapter="follow-bell">Follow the bell</button>':'')+report);
   return;
 }

 const lines=[`“My husband forgot our daughter's name yesterday. This morning, I forgot his face. The old road is full of things made of glass. Clear it, and find what happened to our courier.”`, `“Three creatures haunt the Old Pine Road. Bring light back to the path, Kael. Then we can reach the glassworks.”`, `“The courier's satchel was empty? Then the memories are being carried somewhere else. Take this payment. Lys went to the glassworks before dawn. Please find her.”`, `“Lys knew the old furnaces better than anyone. Look for her at the abandoned glassworks.”`, `“A woman is trapped beyond the furnace? Bring her home.”`, `“The kiln stairs lead below the village. If the glass remembers our lives, perhaps you can bring them back.”`, `“This prism… I remember her laugh. Not her name yet, but her laugh. You have given us a beginning. There are other prisms, Kael. And other villages.”`, `“Mara remembers the song she used to sing. Tovin remembers his brother. The road remains dangerous, but Greyhaven is awake again.”`];
 this.show('Elder Elara',this.dialogue('E',lines[c.stage])+`<div class="dialog-actions">${c.stage===0?'<button class="primary" data-chapter="accept">I will clear the road</button>':c.stage===2?'<button class="primary" data-chapter="report">Report the cleared road · Claim reward</button>':c.stage===6?'<button class="primary" data-chapter="ending">Return the memory prism</button>':'<button class="secondary" data-chapter="region">Open region map</button>'}${report}</div>`);return;
 }
 if(['accept','report','recruit','ending'].includes(action)){if(campaignAction(g,action)){this.changed();if(action==='recruit')this.show('Lys joins the party',this.dialogue('L','“The stairs under the kiln are sealed. The annealing wing west of this hall has the courier’s ledger and two burners. His stamp can release the stairs. If the ledger is gone, heat from both burners will lift the lock.”')+'<p class="reward-line">Lys joins at your level. Frost Shard and Mending Seal are now available.</p><button class="primary" data-chapter="walk">Explore the annealing wing</button>');else if(action==='ending')this.show('Chapter I · The Borrowed Light',`<div class="chapter-ending">◇</div><h3>Greyhaven remembers</h3><p class="dialog-intro">The village lamps burn steadily for the first time in weeks. Beneath the glassworks, the Warden is silent. Somewhere beyond the pines, another bell begins to ring.</p><p class="reward-line">Chapter complete · +100 shards · +100 XP</p><button class="primary" data-chapter="elara">Ask Elara about the bell</button>`);else this.action('elara');}return;}
 if(action==='follow-bell'&&campaignAction(g,action)){
   this.changed();
   this.show('Chapter II · The Drowned Bell',this.dialogue('L','“If it really was him, he knew I would hear it. Come on. We can make the coast before the light goes.”')+'<button class="primary" data-chapter="walk">Leave for Saltreach</button>');
   return;
 }
 if(action==='neris'){this.neris();return;}
 if(action==='meet-neris'&&campaignAction(g,action)){this.changed();this.neris();return;}
 if(action==='ledger'&&campaignAction(g,action)){
   this.changed();
   const note='Release under courier seal. Refuse all transfers until the names are restored.';
   this.show('The courier’s ledger',`<blockquote class="story-quote">${note}</blockquote>`
     +this.dialogue(companion(g)==='lys'?'L':'K',companion(g)==='lys'
       ?'“He was bringing the memories back. His stamp will release the kiln stairs. Elara should see the whole page.”'
       :'The release stamp on the page still fits the kiln lock. Elara should see what the courier wrote.')
     +'<button class="primary" data-chapter="walk">Close ledger</button>');
   return;
 }
 if((action==='westBurner'||action==='eastBurner')&&campaignAction(g,action)){
   g.message=burnersLit(g)?'Both burners are lit. The kiln stairs are unlocked.':'The burner lights. The other flue still needs heat.';
   this.changed();
   return;
 }
 if(action==='freight'&&campaignAction(g,action)){
   this.changed();
   const reply=companion(g)==='lys'?this.dialogue('L','“That red knot is my brother’s mark. But these are departure times, not names. Someone used our signal as a schedule.”'):'';
   this.show('The freight register','<blockquote class="story-quote">Red Knot. North Channel. Two short strokes, one long. Relay to the bell bridge.</blockquote>'
     +reply+'<p class="dialog-intro">The cargo code can be checked against the relay beneath the quay.</p><button class="primary" data-chapter="walk">Close register</button>');
   return;
 }
 if(action==='signal'&&campaignAction(g,action)){
   this.changed();
   const clue=c.expedition?.freight?'The pins match the mark in the freight register. The bell bridge releases.':'The relay is stamped with a cargo mark. The freight register will tell you how to set the pins.';
   const reply=companion(g)==='lys'?this.dialogue('L','“I thought the bell was calling me. Listen to that pause. It answers a second bell, farther downriver.”'):'';
   this.show('The bell relay',reply+`<p class="dialog-intro">${clue}</p><button class="primary" data-chapter="walk">Step back</button>`);
   return;
 }
 if(action==='lantern'&&campaignAction(g,action)){
   this.changed();
   this.show('The lost signal lantern','<p class="dialog-intro">A green lantern lies between the stones. Neris’s initials are cut into the handle.</p><button class="primary" data-chapter="walk">Take the lantern</button>');
   return;
 }
 if(action==='drain-lock'||action==='raise-lock'){
   if(campaignAction(g,action)){
     g.message=lowWater(g)?'The water recedes. The lower stairs are clear.':'The water rises and floats the warehouse walkway.';
     this.changed();
   }else this.show('The sluice wheel','<p class="dialog-intro">The locking pin is still in place. The ferrymaster may know how to release it.</p>');
   return;
 }
 if(action==='part-ways'){
   if(g.heroes[0].hp<=0){
     this.show('The mooring','<p class="dialog-intro">Kael needs to get back on his feet before Lys can leave. Use a healing tonic or rest at Neris’s boathouse.</p><button class="secondary" data-chapter="walk">Return to the quay</button>');
     return;
   }
   this.show('The mooring',this.dialogue('L','“The keeper’s tally marks him as alive. I was wrong about who rang the bell, but I know which channel his barge took. If I launch now, I can catch it.”')+this.dialogue('K','“Then go. The tide gate is still open. I will keep the water out of the houses.”')+'<button class="primary" data-chapter="lys-departs">See Lys off</button>');
   return;
 }
 if(action==='lys-departs'&&campaignAction(g,'part-ways')){
   this.changed();
   this.show('Lys sets out',this.dialogue('L','“Tell Neris I owe her a boat. And Kael… listen for the bell.”')+'<p class="dialog-intro">Her boat slips into the mist. Water is already rising at the far end of the lower quay.</p><button class="primary" data-chapter="walk">Follow the quay to the tide gate</button>');
   return;
 }
 if(action==='secure-tide'){
   if(campaignAction(g,action)){
     g.message='The tide gate is shut. Return to Neris at the boathouse.';
     this.changed();
   }else{
     g.message='A creature is still in the spillway.';
     this.changed();
   }
   return;
 }
 if(action==='sail-with-neris'&&campaignAction(g,action)){
   this.changed();
   this.show('Chapter III · The River of Names',this.dialogue('N','“There is another landing downriver. I know every snag and sandbank between here and there. We will find the barge.”')+'<p class="reward-line">Neris joins the party. Breakwater blunts an enemy strike. Hook Feint sets up a stronger Fracture.</p><button class="primary" data-chapter="walk">Return to Saltreach</button>');
   return;
 }
 if(action==='lys'){this.show('Lys',this.dialogue('L',c.stage<4?'“Do not come closer. The Watcher wakes when it hears a name. Break its lantern, and I can reach you.”':c.stage===4?'“You broke its hold. I came here for my brother. The furnace speaks with his voice. Let me come with you.”':'“The prism below is only one fragment. Someone built a whole network beneath these villages.”')+(c.stage===4?'<button class="primary" data-chapter="recruit">Ask Lys to join you</button>':c.recruited?'<button class="primary" data-chapter="walk">Find the kiln stairs</button>':'<button class="primary" data-chapter="furnace">Confront the Watcher</button>'));return;}
 if(action==='inn'){this.interior('inn','The Lantern & Thorn','<p class="service-quote">“A warm room. A meal. A few things the glass has not taken from us. Rest while you can.”</p>'+this.restOption());return;}
 if(action==='shop'){this.shop();return;}
 if(action.startsWith('buy-')){const ok=campaignAction(g,action);this.changed();this.shop(ok?'Purchase complete.':'Not enough shards or already owned.');return;}
 if(action==='rest'){
   if(campaignAction(g,action)){
     this.changed();
     if(c.zone==='estuary')this.neris(false,true);
     else if(c.zone==='harbour')this.show('The watch hut','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='assize')this.show('The stair refuge','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='westweir')this.show('The pump shelter','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='observatory')this.show('The keeper’s shelter','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='mint')this.show('The watch room','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='capital')this.show('The safehouse','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='meridian')this.show('The watchfire','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='wickglass')this.show('The watch shelter','<p class="reward-line">HP and MP fully restored.</p>');
     else if(c.zone==='pilings')this.show('The lantern camp','<p class="reward-line">HP and MP fully restored.</p>');
     else this.interior('inn','A quiet night','<p class="service-quote">“You look more like yourself. That matters, these days.”</p><p class="reward-line">HP and MP fully restored.</p>');
   }
   return;
 }
 if(action==='potion'){if(campaignAction(g,action)){this.changed();this.party();}return;}
 }
 private interior(kind:'inn'|'shop'|'neris',title:string,html:string){this.show(title,`<section class="service-scene service-${kind}" aria-label="${kind==='inn'?'Inside Mara’s inn':kind==='shop'?'Inside Tovin’s shop':'Inside Neris’s boathouse'}"><div class="service-ui">${html}<button class="secondary service-leave" data-chapter="walk">Return outside</button></div></section>`);document.getElementById('dialog')!.classList.add('service-dialog');}
 private restOption(){
   const g=this.get();
   if(!partyNeedsRest(g))return '';
   return `<button class="secondary" data-chapter="rest" ${g.gold<REST_COST?'disabled':''}>Rest · ${REST_COST} shards</button>`;
 }
 private neris(returned=false,rested=false){
   const c=this.get().campaign!,stage=c.stage;
   const lines:Record<number,string>={
     [ESTUARY_STAGE.trail]:'“There’s a register in the bonded warehouse across the floating walkway. The bell sounds from under the quay. I can show you how to free the wheel to reach the old relay.”',
     [ESTUARY_STAGE.sluice]:'“At high water, cross to the warehouse from the east quay. At low water, you can take the steps by the north pier. I lost my green signal lantern down there, if you see it.”',
     [ESTUARY_STAGE.drained]:'“The wheel works both ways. Read the warehouse register and check the relay below the quay. The old culvert can save you a trip if you unbolt it from below.”',
     [ESTUARY_STAGE.mooring]:'“Someone drew a cargo tally this morning. If Lys found a name on it, take her down to the mooring.”',
     [ESTUARY_STAGE.alone]:'“The lower quay runs east behind the cottages. Close the tide gate at the end or we will have water in the houses.”',
     [ESTUARY_STAGE.ferrymaster]:'“You kept the water out. I saw which channel that barge took. If you are still going after it, I am coming with you.”',
     [ESTUARY_STAGE.joined]:'“Take the east jetty past the mooring. My ferry will take us to Mudlark Reach. The barge had to pass its weir.”',
   };
   const button=stage===ESTUARY_STAGE.trail?'<button class="primary" data-chapter="meet-neris">Ask about the sluice</button>'
     :stage===ESTUARY_STAGE.ferrymaster?'<button class="primary" data-chapter="sail-with-neris">Ask Neris to join you</button>':'';
   const lantern=c.expedition?.lantern&&!c.expedition.lanternReturned
     ?'<button class="secondary" data-chapter="return-lantern">Return the signal lantern</button>':'';
   const mail=c.expedition?.riverLetters&&!c.expedition.riverLettersReturned
     ?'<button class="secondary" data-chapter="return-river-letters">Deliver the stranded mail</button>':'';
   const reply=returned?'<p class="service-quote">“My father taught me to signal the ferries with this. You’ve brought something home that I thought the tide had taken.”</p><p class="reward-line">+30 shards · 2 healing tonics</p>'
     :`<p class="service-quote">${lines[stage]??'“The tide turns before dusk.”'}</p>`;
   const rest=rested?'<p class="reward-line">HP and MP fully restored.</p>':this.restOption();
   this.interior('neris','Neris’s boathouse',reply+button+lantern+mail+rest);

 }
 private close(){(document.getElementById('dialog')as HTMLDialogElement).close();}
 private dialogue(letter:string,line:string){return `<div class="dialogue-speaker">${mark(letter)}<p>${line}</p></div>`;}
 region(){
   const g=this.get(),c=g.campaign!,showCoast=c.stage>=ESTUARY_STAGE.trail;
   const nodes:[Zone,string][]=[['village','Rest & supplies'],['road','Eastern village gate'],['glassworks','Beyond the pine road'],['crypts','Below the glassworks']];
   if(showCoast)nodes.push(['estuary','Old tollgate off the pine road'],['lockworks','Beneath the quay']);
   this.show('The Greyhaven Coast',`<div class="region-map ${showCoast?'expanded':''}">
     <svg viewBox="0 0 500 300" aria-hidden="true">
       <path class="coast" d="M0 210Q110 110 180 178T310 230T500 220V300H0Z"/>
       <path class="region-road" d="M100 190Q200 70 280 95T410 175"/>
       <path class="region-road underground" d="M410 175L380 265"/>
       ${showCoast?'<path class="region-road" d="M220 63Q290 72 325 36"/><path class="region-road underground" d="M357 50Q348 24 400 38"/>':''}
     </svg>
     ${nodes.map(([z,detail])=>`<div class="region-node ${z==='glassworks'?'works':z} ${c.zone===z?'current':''}"><b>${ZONE_NAMES[z]}</b><small>${c.zone===z?'You are here':detail}</small></div>`).join('')}
     </div>
     ${c.stage>=2?'<p class="fine">The Annealing Wing lies west of the glassworks hall.</p>':''}
     ${showCoast?'<p class="fine">From Saltreach, take the floating walkway to the Bonded Warehouse or the north steps to the Drowned Lock.</p>':''}
     ${['annealing','warehouse'].includes(c.zone)?`<p class="fine">You are in ${ZONE_NAMES[c.zone]}.</p>`:''}
     ${c.stage>=ESTUARY_STAGE.joined?'<p class="fine">Neris’s ferry at the east jetty connects Saltreach and Mudlark Reach.</p>':''}
     ${['river','pilings','wickglass','meridian','rootarchive','capital','mint','observatory','westweir','assize','harbour','cistern'].includes(c.zone)?`<p class="fine">You are in ${ZONE_NAMES[c.zone]}.</p>`:''}
     ${c.stage>=RIVER_STAGE.complete?'<p class="fine">The skiff at the north landing of the Weir Archive leads to White Pilings.</p>':''}
     ${c.stage>=PILINGS_STAGE.complete?'<p class="fine">The lockboat east of the White Pilings witness chamber leads to Wickglass.</p>':''}
     ${c.stage>=WICKGLASS_STAGE.complete?'<p class="fine">The lift at the Wickglass casting chamber leads to the Bell Meridian.</p>':''}
     <p class="quest-current">${campaignObjective(g)}</p>`);
 }
 journal(){
   const g=this.get(),c=g.campaign!,p=c.expedition;
   const quests=[
     ['The Borrowed Light','Speak to Elder Elara',c.stage>0],
     ['A Road of Shards',`Clear the road · ${c.roadCleared.length} / 3 threats defeated`,c.stage>2],
     ['The Voice in the Furnace','Find and recruit Lys at the glassworks',c.recruited],
     ['What the Glass Remembers','Defeat the Warden and bring the prism to Elara',c.stage>=ESTUARY_STAGE.rumor],
   ];
   if(c.stage>=4)quests.splice(3,0,
     ['The Cold Furnace','Find the ledger or relight both burners to open the kiln stairs',cryptAccess(g)],
     ['The Courier’s Last Run',p?.ledger?'Optional · Show Elara what the ledger says':'Optional · Look for the courier’s papers in the west archive',!!p?.courierReported],
   );
   if(c.stage>=ESTUARY_STAGE.trail)quests.push(
     ['A Mark on the Manifest','Search the bonded warehouse at high water or through the culvert',!!p?.freight],
     ['An Answer from Below','Find the bell relay and set its pins using the register',!!p?.relayAligned],
     ['The Drowned Bell','Talk to Neris, drain the lock and trace the bell',c.stage>=ESTUARY_STAGE.mooring],
     ['A Boat in the Mist','Speak to Lys at the mooring after opening the tower door',c.stage>=ESTUARY_STAGE.alone],
   );
   if(c.stage>=ESTUARY_STAGE.sluice)quests.push(['The Green Lantern',p?.lantern?'Optional · Return the lantern to Neris':'Optional · Search the southern sump beneath the quay',!!p?.lanternReturned]);
   if(c.stage>=ESTUARY_STAGE.alone)quests.push(['The Tide Gate','Close the tide gate and return to Neris',c.stage>=ESTUARY_STAGE.joined]);
   if(c.stage>=ESTUARY_STAGE.joined)quests.push(
     ['The River of Names','Take Neris’s ferry east of the Saltreach mooring',c.visited.includes('river')],
     ['The Weir Archive','Find the hoist, lift the grille and read the register beyond the Keeper',c.stage>=RIVER_STAGE.complete],
     ['Letters in the Silt',p?.riverLetters?'Optional · Deliver the stranded mail at Neris’s boathouse':'Optional · Look for a mail chest in the southern inlet',!!p?.riverLettersReturned],
   );
   if(c.stage>=RIVER_STAGE.complete)quests.push(
     ['The Lantern on the Cut','Take the canal skiff and speak with Lys on the causeway',c.stage>=PILINGS_STAGE.reunited],
     ['The Siphon Station','Set both counterweights and defeat the Undertow Warden',c.stage>=PILINGS_STAGE.guardianDefeated],
     ['What the Witness Said','Release the cylinder beyond the station’s machinery hall',c.stage>=PILINGS_STAGE.complete],
   );
   if(c.stage>=PILINGS_STAGE.complete)quests.push(
     ['The Night Barge','Take the lockboat from White Pilings and speak to Merrin',c.stage>=WICKGLASS_STAGE.witness],
     ['North Seal or South Sluice','Open either route to the Wickglass foundry',!!(p?.wickglassLedger||p?.wickglassSluice)],
     ['The Unwritten Names','Defeat the Hollow Cantor and return the stolen names',c.stage>=WICKGLASS_STAGE.complete],
   );
   if(c.stage>=WICKGLASS_STAGE.complete)quests.push(
     ['The Bell Meridian','Take the lift at Wickglass and align the three resonators',c.stage>=MERIDIAN_STAGE.aligned],
     ['The Erased Roster','Optional · Look in the side passage south of the inner hall',!!p?.meridianRoster],
     ['The Last Witness','Face Kael’s Echo and decide what to do with the fourth bell’s power',c.stage>=MERIDIAN_STAGE.complete],
   );
   if(c.stage>=MERIDIAN_STAGE.complete)quests.push(
     ['The Living Roll','Speak with Elara in Greyhaven, then investigate the Root Archive',c.stage>=ARCHIVE_STAGE.complete],
     ['The Transfer Orders','Optional · Search the southern shelves in the Root Archive',!!p?.archiveTransferList],
   );
   if(c.stage>=ARCHIVE_STAGE.complete)quests.push(
     ['The Crown Ward','Take the passage beyond the living roll in the Root Archive',c.stage>=CAPITAL_STAGE.arrived],
     ['The Counterseal','Find the court copy in the north records yard and Lys in the south alley',!!(p?.capitalOrders&&p?.capitalWitness)],
     ['The Public Docket','Defeat the Gilt Magistrate and decide how to file the evidence',c.stage>=CAPITAL_STAGE.complete],
   );
   if(c.stage>=CAPITAL_STAGE.complete)quests.push(
     ['The Crown Mint','Take the northeast door from the court and follow Merrin’s route',c.stage>=MINT_STAGE.arrived],
     ['Wages in Years','Optional · Search the southern counting room',!!p?.mintLedger],
     ['The Price of a Name','Defeat the Hollow Assayer and stop the crucible',c.stage>=MINT_STAGE.complete],
   );
   if(c.stage>=MINT_STAGE.complete)quests.push(
     ['The Royal Observatory','Use the northeast door in the Mint’s smelting hall',c.stage>=SKY_STAGE.arrived],
     ['The Transit Lens','Read the keeper’s log and set the bearing on the north terrace',!!p?.skyLens],
     ['The Sealed Contract','Optional · Explore the south terrace',!!p?.skyContract],
     ['The Borrowed Years','Defeat the Veiled Astronomer and release the borrowed years',c.stage>=SKY_STAGE.complete],
   );
   if(c.stage>=SKY_STAGE.complete)quests.push(
     ['The West Weir','Take the northeast hatch from the observatory dome',c.stage>=WEST_STAGE.arrived],
     ['The Lower Gallery','Find the pump valve north of the conduit',!!p?.westDrained],
     ['The Original Covenant','Optional · Search the southern archive',!!p?.westCovenant],
     ['What the River Keeps','Defeat the Flood Regent and decide who receives the record',c.stage>=WEST_STAGE.complete],
   );
   if(c.stage>=WEST_STAGE.complete)quests.push(
     ['The Court Stair','Take the northeast door in the West Weir register chamber',c.stage>=ASSIZE_STAGE.arrived],
     ['The Auxiliary Cord','Optional · Search the south belfry to weaken the Marshal’s Toll',!!p?.assizeCord],
     ['The Last Assize','Defeat the Bell Marshal and lift the emergency order',c.stage>=ASSIZE_STAGE.complete],
   );
   if(c.stage>=ASSIZE_STAGE.complete)quests.unshift(
     ['The Lantern Run','Leave the court through its south door',c.stage>=HARBOUR_STAGE.arrived],
     ['The Tug','West beacon · First arrival weakens Keelbreaker',beaconLit('west',p?.firstBeacon,c.stage)],
     ['The Glassworkers','East beacon · First arrival protects MP',beaconLit('east',p?.firstBeacon,c.stage)],
     ['The Linnet','Optional · Search the wreck off the northeast quay',!!p?.harbourWreck],
     ['The South Pier','Defeat the Wreckwyrm and sail to Greyhaven',c.stage>=HARBOUR_STAGE.home],
     ['Homecoming','Speak to Elder Elara by the fountain',c.stage>=HARBOUR_STAGE.complete],
   );
   if(c.stage>=HARBOUR_STAGE.complete)quests.unshift(
     ['The Twenty-Eighth Chair','Open the hatch just south of the fountain in Greyhaven',c.stage>=CISTERN_STAGE.arrived],
     ['The Tapping Key','Turn the bridge at its centre and find the pump log in the east',!!p?.pumpLog],
     ['A Living Voice',p?.pumpLog?'West pipes · Seven knocks between the two of you':'Find the speaking pipes in the west gallery',c.stage>=CISTERN_STAGE.answered],
     ['The Bass Pipes','Optional · Take the south fork of the west gallery to damp the organ',!!p?.choirDamped],
     ['The Stone Choir','Turn the bridge north–south and open the air lock beyond the Choir',c.stage>=CISTERN_STAGE.rescued],
     ['A Place at Supper','Return to Elder Elara in Greyhaven',c.stage>=CISTERN_STAGE.complete],
   );
   this.show('Journal',`<p class="quest-current">${campaignObjective(g)}</p><div class="quest-list">${quests.map(([title,desc,done])=>`<article class="${done?'done':''}"><span>${done?'✓':'◇'}</span><div><h3>${title}</h3><p>${desc}</p></div></article>`).join('')}</div>`);
 }
 party(){
   const g=this.get(),c=g.campaign!,neris=companion(g)==='neris';
   const heroes=g.heroes.map((h,i)=>activeHero(g,i)?`<article>${mark(i===0?'K':neris?'N':'L')}<h3>${h.name} <small>Level ${c.level}</small></h3><p>${i===0?'Vanguard':neris?'Ferrymaster':'Frostweaver'} · ${h.attack} attack</p><p>${Math.ceil(h.hp)} / ${h.maxHp} HP · ${Math.floor(h.mp)} / ${h.maxMp} MP</p></article>`:'').join('');
   const skills=partySkills(g).map(id=>{
     const power=id==='breakwater'?'50% less damage':id==='heal'?`${skillPower(g,id)} HP`:`${skillPower(g,id)} damage`;
     return `<p><span>${SKILLS[id].name}</span><b>${power} · ${SKILLS[id].cost} MP</b></p>`;
   }).join('');
   this.show('Party & equipment',`<div class="character-sheet">${heroes}</div><div class="xp-track"><i style="width:${c.level===MAX_LEVEL?100:Math.min(100,c.xp/xpNeeded(c.level)*100)}%"></i></div><p class="fine">${c.level===MAX_LEVEL?'Maximum level':`${c.xp} / ${xpNeeded(c.level)} XP to level ${c.level+1}`}</p><div class="equipment-list">${skills}</div><div class="equipment-list"><p><span>Weapon</span><b>${c.weapon==='iron'?'Iron sword':'Tempered blade · +5 attack'}</b></p><p><span>Protection</span><b>${c.armor==='travel'?'Travel coat':'Warden leather · +20 HP · −3 incoming damage'}</b></p><p><span>Accessory</span><b>${c.charm?'Frostglass charm · +8 Frost Shard damage':'None'}</b></p></div><button class="primary" data-chapter="potion" ${c.potions===0?'disabled':''}>Use healing tonic · ${c.potions} remaining</button><p class="fine">Tonics restore 80 HP to the most wounded party member.</p><p class="reward-line">Key items: Sealed letter${c.stage>=2?' · Empty courier’s satchel':''}${c.stage===6?' · Memory prism':''}${c.stage>=ESTUARY_STAGE.mooring?' · Cargo tally':''}${c.expedition?.courierReported?' · Courier’s seal (+4 MP)':''}</p>`);
 }
 private shop(message=''){const g=this.get(),c=g.campaign!;const goods=[['buy-potion','Healing tonic','Restores 80 HP',12,c.potions>=9],['buy-weapon','Tempered blade','+5 attack',45,c.weapon==='tempered'],['buy-armor','Warden leather','+20 HP · −3 damage received',40,c.armor==='warden'],['buy-charm','Frostglass charm','+8 Frost Shard damage',30,c.charm]]as const;this.interior('shop',"Tovin's provisions",'<p class="service-quote">“Iron for what has teeth. Glass for what has none. Both are useful on that road.”</p>'+`<p class="reward-line">${g.gold} shards · ${message}</p><div class="shop-list">${goods.map(([action,name,desc,price,owned])=>`<button data-chapter="${action}" ${owned||g.gold<price?'disabled':''}><span><b>${name}</b><small>${desc}</small></span><strong>${owned?'Owned':price+' ◇'}</strong></button>`).join('')}</div>`);}
}
