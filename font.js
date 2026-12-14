export function buildFont(rows){
 const buf=n=>new Uint8Array(n), view=a=>new DataView(a.buffer,a.byteOffset,a.byteLength), U=(a,o,v)=>view(a).setUint16(o,v), I=(a,o,v)=>view(a).setInt16(o,v), L=(a,o,v)=>view(a).setUint32(o,v>>>0);
 const pad=n=>(n+3)&~3;
 const concat=arr=>{const b=buf(arr.reduce((s,a)=>s+a.length,0));let p=0;for(const a of arr){b.set(a,p);p+=a.length}return b};
 const sum=a=>{const b=buf(pad(a.length));b.set(a);let s=0;for(let p=0;p<b.length;p+=4)s=(s+view(b).getUint32(p))>>>0;return s};
 rows=[...rows].sort((a,b)=>a.cp-b.cp);
 const glyphs=[buf(0),buf(0)], widths=[960,480], bounds=[[0,0,0,0],[0,0,0,0]];
 let maxPoints=0,maxContours=0;
 for(const r of rows){
  const paths=r.paths.map(p=>p.map(([x,y])=>[Math.round(x*14),Math.round((48-y)*14)]));
  const pts=paths.flat(), xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];bounds.push(bb);widths.push(960);
  const g=buf(pad(12+2*paths.length+5*pts.length)); I(g,0,paths.length);bb.forEach((v,i)=>I(g,2+i*2,v));
  let e=0;paths.forEach((p,i)=>{e+=p.length;U(g,10+2*i,e-1)});
  let o=12+2*paths.length;g.fill(1,o,o+pts.length);o+=pts.length;
  let prev=0;for(const p of pts){I(g,o,p[0]-prev);prev=p[0];o+=2}prev=0;for(const p of pts){I(g,o,p[1]-prev);prev=p[1];o+=2}
  glyphs.push(g);maxPoints=Math.max(maxPoints,pts.length);maxContours=Math.max(maxContours,paths.length);
 }
 const n=glyphs.length,t={};t.glyf=concat(glyphs);t.loca=buf((n+1)*4);let off=0;glyphs.forEach((g,i)=>{L(t.loca,4*i,off);off+=g.length});L(t.loca,n*4,off);
 t.head=buf(54);L(t.head,0,0x10000);L(t.head,4,0x10000);L(t.head,12,0x5f0f3cf5);U(t.head,16,3);U(t.head,18,1000);I(t.head,36,0);I(t.head,38,Math.min(...bounds.map(b=>b[1])));I(t.head,40,Math.max(...bounds.map(b=>b[2])));I(t.head,42,Math.max(...bounds.map(b=>b[3])));U(t.head,46,8);I(t.head,48,2);I(t.head,50,1);
 t.hhea=buf(36);L(t.hhea,0,0x10000);I(t.hhea,4,900);I(t.hhea,6,-200);U(t.hhea,10,960);I(t.hhea,12,Math.min(...bounds.map(b=>b[0])));I(t.hhea,14,Math.min(...bounds.map((b,i)=>widths[i]-b[2])));I(t.hhea,16,Math.max(...bounds.map(b=>b[2])));I(t.hhea,18,1);U(t.hhea,34,n);
 t.maxp=buf(32);L(t.maxp,0,0x10000);U(t.maxp,4,n);U(t.maxp,6,maxPoints);U(t.maxp,8,maxContours);U(t.maxp,14,2);
 t.hmtx=buf(n*4);widths.forEach((w,i)=>{U(t.hmtx,4*i,w);I(t.hmtx,4*i+2,bounds[i][0])});
 const maps=[[32,1],...rows.map((r,i)=>[r.cp,i+2]),[65535,0]], seg=maps.length, pow=2**Math.floor(Math.log2(seg));
 const c=buf(16+8*seg);U(c,0,4);U(c,2,c.length);U(c,6,seg*2);U(c,8,pow*2);U(c,10,Math.log2(pow));U(c,12,seg*2-pow*2);
 maps.forEach(([cp,g],i)=>{U(c,14+2*i,cp);U(c,16+2*seg+2*i,cp);U(c,16+4*seg+2*i,(g-cp)&65535)});
 t.cmap=buf(12+c.length);U(t.cmap,2,1);U(t.cmap,4,3);U(t.cmap,6,1);L(t.cmap,8,12);t.cmap.set(c,12);
 const names=[[1,"Viet Co Atlas"],[2,"Regular"],[3,"VietCoAtlas-0.1"],[4,"Viet Co Atlas Regular"],[5,"Version 0.1"],[6,"VietCoAtlas-Regular"]];
 const strs=names.map(([,s])=>{const a=buf(s.length*2);for(let i=0;i<s.length;i++)U(a,i*2,s.charCodeAt(i));return a});
 const start=6+12*names.length;t.name=buf(start+strs.reduce((s,a)=>s+a.length,0));U(t.name,2,names.length);U(t.name,4,start);let q=0;
 names.forEach(([id],i)=>{const p=6+12*i;U(t.name,p,3);U(t.name,p+2,1);U(t.name,p+4,0x409);U(t.name,p+6,id);U(t.name,p+8,strs[i].length);U(t.name,p+10,q);t.name.set(strs[i],start+q);q+=strs[i].length});
 t["OS/2"]=buf(78);const os=t["OS/2"];I(os,2,960);U(os,4,400);U(os,6,5);I(os,10,650);I(os,12,600);I(os,18,650);I(os,20,600);I(os,26,50);I(os,28,300);L(os,46,1<<28);os.set([76,79,78,71],58);U(os,62,0x40);U(os,64,32);U(os,66,rows.at(-1).cp);I(os,68,900);I(os,70,-200);U(os,74,900);U(os,76,200);
 t.post=buf(32);L(t.post,0,0x30000);I(t.post,8,-100);I(t.post,10,50);
 const tags=Object.keys(t).sort(), count=tags.length, p2=2**Math.floor(Math.log2(count)), header=12+16*count;
 const out=buf(header+tags.reduce((s,k)=>s+pad(t[k].length),0));L(out,0,0x10000);U(out,4,count);U(out,6,p2*16);U(out,8,Math.log2(p2));U(out,10,count*16-p2*16);let pos=header,headPos=0;
 tags.forEach((k,i)=>{let p=12+i*16;for(let j=0;j<4;j++)out[p+j]=k.charCodeAt(j);L(out,p+4,sum(t[k]));L(out,p+8,pos);L(out,p+12,t[k].length);out.set(t[k],pos);if(k==="head")headPos=pos;pos+=pad(t[k].length)});
 L(out,headPos+8,(0xb1b0afba-sum(out))>>>0);return out;
}
