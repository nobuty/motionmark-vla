(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function mix(a,b,p){return a+(b-a)*p;}
function interpolate(frames,time){
 if(time<=frames[0][0])return frames[0].slice(1);
 for(let i=1;i<frames.length;i++)if(time<=frames[i][0]){let p=(time-frames[i-1][0])/(frames[i][0]-frames[i-1][0]);return frames[i-1].slice(1).map((a,j)=>mix(a,frames[i][j+1],p));}
 return frames.at(-1).slice(1);
}
function sceneState(c,time){
 const t=clamp(time,0,c.duration);
 if(c.scene==='cube'){
  const [x,y,closed]=interpolate([[0,108,110,0],[1,108,110,0],[2.5,180,238,0],[3,180,238,1],[3.7,180,144,1],[4.9,510,144,1],[5.5,510,170,1],[6.5,510,238,1],[7,510,238,0],[8,510,238,0]],t);
  const [ox,oy]=t<3?[180,247]:t<6.5?[x,y+9]:[510,247];
  return {x,y,closed,ox,oy};
 }else if(c.scene==='recovery'){
  const [x,y,closed]=interpolate([[0,108,112,0],[1.5,110,238,0],[2.5,110,238,1],[3,110,182,0],[3.5,180,238,0],[4.5,180,238,1],[5.1,180,144,1],[6,510,144,1],[6.5,510,170,1],[7.5,510,238,1],[8,510,238,0],[9,510,238,0]],t);
  const [ox,oy]=t<4.5?[180,247]:t<7.5?[x,y+9]:[510,247];
  return {x,y,closed,ox,oy};
 }else{
  const [x,y,closed,drawer]=interpolate([[0,275,120,0,0],[1.5,484,214,0,0],[2.5,484,214,1,0],[5.5,315,214,1,1],[6.5,315,214,0,1],[8,315,214,0,1]],t);
  return {x,y,closed,drawer};
 }
}
function gripper(x,y,closed){
 const width=38-16*closed;
 return '<g transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+')"><line x1="0" y1="-180" x2="0" y2="-76" stroke="#597385" stroke-width="11"/><rect x="-23" y="-76" width="46" height="38" rx="7" fill="#bfced5" stroke="#405d70" stroke-width="3"/><rect x="-29" y="-42" width="58" height="24" rx="6" fill="#e5eef0" stroke="#405d70" stroke-width="2"/><circle cx="-17" cy="-30" r="4" fill="#678495"/><circle cx="17" cy="-30" r="4" fill="#678495"/><path d="M-21 -18 L-'+width.toFixed(1)+' -7 L-'+width.toFixed(1)+' 15 L-'+(width-10).toFixed(1)+' 15M21 -18 L'+width.toFixed(1)+' -7 L'+width.toFixed(1)+' 15 L'+(width-10).toFixed(1)+' 15" fill="none" stroke="#aabac4" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-21 -18 L-'+width.toFixed(1)+' -7 L-'+width.toFixed(1)+' 15M21 -18 L'+width.toFixed(1)+' -7 L'+width.toFixed(1)+' 15" fill="none" stroke="#233e50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>';
}
function frame(c,time,thumb=false){
 const t=clamp(time,0,c.duration),s=sceneState(c,t),cube=c.scene==='cube',drawer=c.scene==='drawer';
 let art='<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 680 340" role="img" aria-label="Synthetic vector scene: '+c.description+'" preserveAspectRatio="xMidYMid meet"><rect width="680" height="340" fill="#192b3b"/><rect x="12" y="12" width="656" height="316" rx="13" fill="#273c4b" stroke="#466071"/><path d="M60 78H620 M60 118H620 M60 158H620 M60 198H620 M60 238H620" stroke="#3d5361" stroke-width="1" opacity=".5"/><path d="M60 70V272 M140 70V272 M220 70V272 M300 70V272 M380 70V272 M460 70V272 M540 70V272 M620 70V272" stroke="#3d5361" opacity=".5"/><rect x="55" y="271" width="570" height="11" rx="5" fill="#c4cfd1"/><rect x="72" y="282" width="536" height="16" rx="3" fill="#8296a0"/><rect x="54" y="58" width="572" height="11" rx="6" fill="#587486"/><rect x="'+(s.x-29).toFixed(1)+'" y="52" width="58" height="21" rx="5" fill="#91a8b4" stroke="#405d70" stroke-width="2"/>';
 if(drawer){
  let dx=s.drawer*169, front=484-dx;
  art+='<rect x="491" y="110" width="103" height="161" rx="8" fill="#8ca0a9" stroke="#d4dfe2" stroke-width="2"/><rect x="505" y="126" width="77" height="122" rx="4" fill="#344d59"/><rect x="'+(474-dx).toFixed(1)+'" y="190" width="'+(115+dx).toFixed(1)+'" height="75" fill="#8d9fa6" stroke="#b8c6cb" stroke-width="2"/><path d="M'+(474-dx).toFixed(1)+' 191L505 153H585L589 191" fill="#bdcacf" stroke="#738995" stroke-width="2"/><path d="M'+(484-dx).toFixed(1)+' 188H569" stroke="#536d7a" stroke-width="2"/><rect x="'+(front-17).toFixed(1)+'" y="205" width="34" height="17" rx="5" fill="#e0b35d" stroke="#5a4931" stroke-width="2"/><rect x="'+(474-dx).toFixed(1)+'" y="260" width="'+(115+dx).toFixed(1)+'" height="5" fill="#526b77"/>';
 }else{
  art+='<rect x="448" y="259" width="124" height="12" rx="5" fill="#9cc8b7" stroke="#4d9f85" stroke-width="2"/><path d="M450 259v-10m120 10v-10" stroke="#80c4ab" stroke-width="4" stroke-linecap="round"/><ellipse cx="'+s.ox.toFixed(1)+'" cy="269" rx="25" ry="5" fill="#111c27" opacity="'+(s.oy>220?.45:.17)+'"/>';
  let color=cube?'#5aabed':'#eba64b',dark=cube?'#2e73a8':'#ab762c',lt=cube?'#94ccf5':'#f4c47f';
  art+='<g transform="translate('+s.ox.toFixed(1)+' '+s.oy.toFixed(1)+')"><rect x="-21" y="-22" width="42" height="42" rx="4" fill="'+color+'" stroke="'+dark+'" stroke-width="2"/><path d="M-19 -20H19L12 -11H-12Z" fill="'+lt+'"/><path d="M19 -20V18L12 11V-11Z" fill="'+dark+'" opacity=".5"/></g>';
 }
 art+=gripper(s.x,s.y,s.closed);
 // Scene HUD, not annotations.
 if(!thumb)art+='<g font-family="system-ui,sans-serif" font-size="11" fill="#d7e5e8"><text x="26" y="33">SIMULATED SIDE VIEW</text><circle cx="548" cy="29" r="4" fill="#69cfb3"/><text x="560" y="33">SYNTHETIC</text><text x="26" y="316">MM / '+c.id+'</text><text x="576" y="316">'+t.toFixed(2)+' s</text></g>';
 return art+'</svg>';
}
const api={sceneState,frame,interpolate};
if(typeof module==='object'&&module.exports)module.exports=api;else root.MMS=api;
})(typeof window==='undefined'?globalThis:window);
