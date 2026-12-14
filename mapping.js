export function glyphParts(word,rows,brush=false){
 const tones={"\u0300":"huyền","\u0301":"sắc","\u0309":"hỏi","\u0303":"ngã","\u0323":"nặng"};
 let tone="ngang";const normalized=word.toLowerCase().normalize("NFD").replace(/[\u0300\u0301\u0309\u0303\u0323]/g,m=>{tone=tones[m];return ""}).normalize("NFC");
 const out={word,normalized,tone,parts:[],notes:[],status:"draft"};
 const onsetList="ngh ch gh gi kh ng nh ph th tr b c d đ g h k l m n p q r s t v x".split(" "),vowels="aăâeêioôơuưy";
 const onset=onsetList.find(s=>normalized.startsWith(s)&&vowels.includes(normalized[s.length]||"!"))||"",rhyme=normalized.slice(onset.length),vMatch=rhyme.match(/^[aăâeêioôơuưy]+/u);
 if(!vMatch){out.status="unmapped";out.notes.push("Không nhận diện được cấu trúc âm tiết.");return out;}
 const find=(g,l,j=0)=>rows.find(r=>r.group===g&&r.label===l&&r.j===j);
 const add=(r,role,label)=>{out.parts.push({cp:r?.cp??null,role,label:label||r?.label||"?",source:r?.source??null});if(!r)out.status="partial";};
 const basic=(g,l)=>find(g,l,brush?1:0)||find(g,l);
 const alias={ngh:"ng",gh:"g"};
 if(onset){add(basic("c",alias[onset]||onset),"âm đầu",onset);if(alias[onset])out.notes.push("Dùng mẫu "+alias[onset]+" cho "+onset+" (giả định).");}
 else out.notes.push("Không âm đầu; chưa áp dụng ký tự đỡ.");
 const exact=find("f2",rhyme);
 if(exact&&exact.cp>=0xe248){add(exact,"vần riêng",rhyme);}
 else{
 const nucleus=vMatch[0],coda=rhyme.slice(nucleus.length);
 const positions={"e":"e","ô":"ô","ươ":"ươ","ă":"ă","i":"i/y","y":"i/y","ư":"ư","iê":"iê","yê":"iê","o":"o","u":"u","a":"a","â":"â","uô":"uô","ơ":"ơ","ê":"ê","ia":"ia/ya","ya":"ia/ya","ưa":"ưa"};
 const keys=Object.keys(positions).sort((a,b)=>b.length-a.length);
 let rest=nucleus;
 while(rest){const key=keys.find(k=>rest.startsWith(k))||rest[0],pr=find("v2",positions[key]),br=basic("v",key);add(brush&&br?br:pr||br,pr?pr.style:"nguyên âm",key);if(key==="yê")out.notes.push("Dùng mẫu iê cho yê (giả định).");rest=rest.slice(key.length);}
 if(coda){const cm={c:"c/ch",ch:"c/ch",t:"t",n:"n",ng:"ng/nh",nh:"ng/nh",p:"p",m:"m"};add(find("f2",cm[coda]),"khóa đuôi",coda);if(!cm[coda])out.notes.push("Chưa có khóa đuôi "+coda+".");}
 if(nucleus.length>1&&!positions[nucleus])out.notes.push("Cụm nguyên âm hiển thị theo thành phần, chưa xác minh cách ráp.");
 }
 if(tone!=="ngang")out.notes.push("Thanh "+tone+" giữ bằng nhãn; chưa có quy tắc glyph thanh đầy đủ.");
 out.notes.push("Ghép thành phần thử nghiệm, không phải chuyển tự lịch sử xác thực.");return out;
}
export function mapText(input,mode,api,rows,choices={},brush=false){
 return (input.normalize("NFC").match(/\p{L}+|[^\p{L}]+/gu)||[]).map((token,i)=>{
 if(!/^\p{L}+$/u.test(token))return {i,kind:"literal",original:token,cqn:token,cvss:token,cvn:token};
 const cv=api.convert(token,mode);let cqn=cv.cqn;const inspect=api.inspectWord(cv.cvss,"cvss"),candidates=[...new Set([cqn,...inspect.candidates])];
 if(mode==="cvss"&&candidates.includes(choices[i]))cqn=choices[i];
 return {i,kind:"word",original:token,cqn,cvss:cv.cvss,cvn:mode==="cvss"?api.fromCqn(cqn).cvn:cv.cvn,candidates,ambiguous:candidates.length>1,knownCode:inspect.sources.length>0,glyph:glyphParts(cqn,rows,brush)};
 });
}
