/* luxury.js — 💎 명품·보석 상점가: 명품 의류·가방·시계·향수·구두·선글라스 + 반지·목걸이·귀걸이·진주·금은방·커플링
 *  (실제 브랜드명 · 색/형태로 연상되는 외관). 빈터를 찾아 건물(내부 포함)로 세운다 — fillmap 보다 먼저 실행해 자리를 차지한다. */
(function(){
'use strict';
if(!window.G3||!window.T2||!window.T2.bld||!window.T2.bld.edit) return;
var T2=window.T2, PI=Math.PI, COL=T2.COL, BL=T2.bld, ED=BL.edit;
function busy(x,z,r){ var R=window.WORLD_RESERVE||[], i; for(i=0;i<R.length;i++){ var q=R[i]; if(Math.hypot(x-q[0],z-q[1])<r+q[2]) return true; } var S=(window.RIDE&&RIDE.stops)||[]; for(i=0;i<S.length;i++) if(Math.hypot(x-S[i].x,z-S[i].z)<r+1.5) return true; var B=window.BLD_REG||[]; for(i=0;i<B.length;i++){ var b=B[i]; if(Math.abs(x-b.x)<r+b.hw+2.5&&Math.abs(z-b.z)<r+b.hd+2.5) return true; } return false; }
function clear(x,z,r){ if(busy(x,z,r)) return false; var g0=window.GH?GH(x,z):0, n=12; for(var i=0;i<n;i++){ var a=i/n*PI*2, px=x+Math.cos(a)*r, pz=z+Math.sin(a)*r; if(COL.inWater(px,pz)) return false; var q=COL.resolve(px,pz,.3); if(Math.abs(q[0]-px)+Math.abs(q[1]-pz)>.05) return false; if(window.GH&&Math.abs(GH(px,pz)-g0)>.35) return false; } if(COL.inWater(x,z)) return false; var q2=COL.resolve(x,z,.3); return Math.abs(q2[0]-x)+Math.abs(q2[1]-z)<=.05; }
// [이름, 이모지, 종류(L=명품/J=보석), 구역 x, z, 소개, 추가 체험]
var SHOPS=[
 ['샤넬','👗','L',-10,62,'파리풍 명품 의류 부티크','rest'],
 ['루이비통','👜','L',14,60,'장인이 만든 명품 핸드백','craft'],
 ['롤렉스','⌚','L',-16,92,'스위스풍 명품 시계 살롱','quiz'],
 ['디올 뷰티','🧴','L',-2,104,'장미 향수 전문 하우스','rest'],
 ['크리스찬 루부탱','👠','L',22,92,'수제 명품 구두','craft'],
 ['레이밴 선글라스','🕶️','L',-24,74,'명품 선글라스 · 안경','quiz'],
 ['갤러리아 명품관','🛍️','L',2,126,'모든 명품이 모인 백화점 명품관','watch'],
 ['티파니','💍','J',10,28,'반지 전문점','craft'],
 ['드비어스','💍','J',-30,150,'세상에 하나뿐인 약혼반지','craft'],
 ['판도라','💞','J',26,118,'커플링 각인 · 맞춤 제작','craft'],
 ['반클리프 아펠','📿','J',-8,140,'목걸이 · 펜던트 전문','quiz'],
 ['불가리','✨','J',34,150,'귀걸이 · 이어커프 전문','craft'],
 ['해리 윈스턴','💎','J',4,178,'다이아몬드 · 보석 갤러리','watch'],
 ['미키모토','🦪','J',-20,196,'진주 목걸이 · 귀걸이','quiz'],
 ['주대복(周大福)','🥇','J',-34,40,'금 · 은 · 돌반지 금은방','quiz'],
 ['에르메스 청담','👗','L',-8,640,'서울 청담동 명품 거리','rest'],
 ['까르띠에 청담','💍','J',10,660,'서울 청담동 보석 거리','craft']];
var BRANDC={'샤넬':[0xf4f4f0,0x1a1a1e],'루이비통':[0x8a5a36,0x3a2412],'롤렉스':[0x1f6a42,0x14301f],'디올 뷰티':[0xdcdee3,0x6a6e78],'크리스찬 루부탱':[0xc8303a,0x1c1c20],'레이밴':[0xece8e2,0xa01820],'갤러리아 명품관':[0xf2ead8,0x6a1a2a],'티파니':[0xbfeee9,0x4aa89e],'드비어스':[0x1c1c22,0xc9a640],'판도라':[0xf6efe8,0xc08a70],'반클리프 아펠':[0x15463c,0xc9a640],'불가리':[0x1a1a1e,0xd9b45a],'해리 윈스턴':[0x1a2c58,0xcfe8ff],'미키모토':[0xf6f2ee,0x9a8a9a],'주대복(周大福)':[0xa21e18,0xf2c040],'에르메스 청담':[0xf28a2e,0x7a3a10],'까르띠에 청담':[0xa01c2c,0xc9a640]};
G3.register('luxury',{ build:function(G){
  var made=0, pos=[];
  SHOPS.forEach(function(s,k){
    var lux=s[2]==='L', hw=lux?3.0:2.5, hd=lux?2.6:2.2, r=Math.max(hw,hd)+2.6, spot=null;
    for(var rad=0; rad<=110&&!spot; rad+=5){ for(var a=0;a<12&&!spot;a++){ var an=a/12*PI*2+k, x=s[3]+Math.cos(an)*rad, z=s[4]+Math.sin(an)*rad; if(x<-295||x>295||z<4) continue; if(clear(x,z,r)&&pos.every(function(p){ return Math.hypot(x-p[0],z-p[1])>14; })) spot=[x,z]; } if(rad===0&&!spot) continue; }
    if(!spot){ console.warn('[luxury] no spot for '+s[0]); return; }
    var BC=BRANDC[s[0]]||[lux?0xf4efe6:0xfbe9ee,lux?0x2e2e36:0xc89a3a]; var d={id:'lux_'+(k+1),name:s[0],e:s[1],x:spot[0],z:spot[1],hw:hw,hd:hd,style:lux?'modern':(k%2?'cottage':'modern'),wall:BC[0],roof:BC[1],theme:'shop',floors:lux?1:0,opt:{awn:lux?0x2a2a32:0xc8a040,lamp:1,garden:0},sub:lux?'명품 부티크':'보석 · 주얼리',
      story:[s[0],s[5]+'이에요. 반짝이는 쇼케이스를 구경하고 체험해 보세요.'],st:ED.stFor('shop',[s[6]]),sign:[s[1]+' '+s[0],'',lux?'#2a2a32':'#8a3a6a'],at:[spot[0],spot[1]]};
    try{ BL.add(d); T2.reserve(spot[0],spot[1],r); pos.push(spot); made++; }catch(e){ console.warn('[luxury] '+s[0],e); }
  });
  window.__luxury={shops:made}; } });
})();
