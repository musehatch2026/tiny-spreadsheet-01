import fs from'node:fs';
const M=Math,I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/gy,EC='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' '),X=i=>({e:EC[i]}),ie=v=>v&&v.e,tn=v=>typeof v=='number',tg=v=>typeof v=='string',tb=v=>typeof v=='boolean',th=v=>{throw ie(v)?v:X(v)},ck=v=>ie(v)?th(v):v,at=s=>[s.charCodeAt(0)-64,+s.slice(1)],fin=x=>isFinite(x)?x:X(5),NUMRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const parse=src=>{
const ts=[...src.matchAll(TOK)];let i=0;
const op=v=>(ts[i]?ts[i][5]:')')==v,bin=(next,ops)=>()=>{let a=next();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,next()];return a},prim=()=>{
const t=ts[i++];
if(!t)return['l',X(3)];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const p=t[3].replaceAll('$','').split(':').map(at),a=p[0],b=p[1]??a;return['g',[M.min(a[0],b[0]),M.min(a[1],b[1]),M.max(a[0],b[0]),M.max(a[1],b[1])],p.length==1]}
if(t[4]){const w=t[4].toUpperCase(),args=[];if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:X(3)];for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return['f',w,args]}
const e=cmp();i++;return e},un=()=>'+-'.includes(ts[i]?.[5])?['u',ts[i++][5],un()]:prim(),pct=()=>{let a=un();for(;op('%');i++)a=['u','%',a];return a},cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<> <= >=');
return cmp()}
const workbook=text=>{
const cells=new Map,forms=[];let m,x;
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
if(s[0]=='='){x.a=parse(s.slice(1));forms.push(x)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const dep=(n,set)=>{const k=n[0];
if(k=='g'){const q=n[1];if(n[2]){const g=cells.get(q[1]*32+q[0]);if(g&&g.a)set.add(g)}else for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])set.add(g)}
else if(k=='f')n[2].forEach(a=>dep(a,set));
else{n[2]&&dep(n[2],set);n[3]&&dep(n[3],set)}};
for(const f of forms){const set=new Set;dep(f.a,set);f.d=[...set]}
const circ=new Set;
for(const f of forms){const seen=new Set,st=[...f.d];while(st.length){const y=st.pop();if(y===f){circ.add(f);break}if(!seen.has(y)){seen.add(y);st.push(...y.d)}}}
const G=(c,r)=>{const x=cells.get(r*32+c);if(!x||!x.a)return x?x.v:null;if(circ.has(x))return X(6);if(!('v'in x)){try{x.v=E(x.a)??0}catch(e){x.v=ie(e)?e:X(1)}}return x.v},N=v=>tn(v)?v:v===null?0:ie(v)?v:tb(v)?+v:(m=NUMRE.exec(v))?+m[1]/(m[2]?100:1):X(1),S=v=>tg(v)?v:v===null?'':ie(v)?v:tb(v)?v?'TRUE':'FALSE':String(+v.toPrecision(15)),B=v=>tb(v)?v:ie(v)?v:v===null?false:tn(v)?v!=0:(m=v.toUpperCase())=='TRUE'?true:m=='FALSE'?false:X(1),K=v=>tn(v)?0:tg(v)?1:2,D=v=>tn(v)?0:tg(v)?'':false,O=(a,b)=>{
a=a===null?D(b):a;b=b===null?D(a):b;
const ra=K(a),rb=K(b);
if(ra!==rb)return ra<rb?-1:1;
if(ra==1){a=a.toLowerCase();b=b.toLowerCase()}
return a<b?-1:a>b?1:0},R=n=>n[0]=='g'?n[1]:null,C=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(G(c,r));return o},NE=n=>ck(N(E(n))),SE=n=>ck(S(E(n))),nums=a=>{const o=[];for(const n of a){const q=R(n);if(q){for(const v of C(q)){ck(v);if(tn(v))o.push(v)}}else o.push(NE(n))}return o},W=n=>M.trunc(NE(n)),Z=a=>a.length,cnt=(a,lo,hi)=>Z(a)>=lo&&Z(a)<=hi,one=a=>Z(a)==1||th(1),VC=a=>{const v=ck(E(a[0]));return v===null?th(4):v},L=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x===null||ie(x)||K(x)!==K(v))continue;const o=O(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f},A=(a,f)=>f(nums(a)),sum=x=>x.reduce((s,y)=>s+y,0),side=(a,l)=>{cnt(a,1,2)||th(1);const t=SE(a[0]),n=Z(a)==2?W(a[1]):1;return n<0?th(1):l?t.slice(0,n):n?t.slice(-n):''},part=(a,k)=>{one(a);const n=M.floor(NE(a[0]));if(n<61||n>2958465)th(5);const p=new Date((n-25569)*864e5).toJSON().split('-');return[+p[0],+p[1],+p[2].slice(0,2)][k]},F={
SUM:a=>A(a,x=>fin(sum(x))),
AVERAGE:a=>A(a,x=>x.length?fin(sum(x)/x.length):X(0)),
MIN:a=>A(a,x=>x.length?M.min(...x):0),
MAX:a=>A(a,x=>x.length?M.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=R(x);if(q){for(const v of C(q))if(tn(v))n++}else{let v;try{v=E(x)}catch{v=null}if(tn(v)||tb(v)||tg(v)&&!ie(N(v)))n++}}return n},
IF:a=>{cnt(a,2,3)||th(1);return ck(B(E(a[0])))?E(a[1]):Z(a)==3?E(a[2]):false},
VLOOKUP:a=>{cnt(a,3,4)||th(1);const v=VC(a),q=R(a[1]);q||th(1);const col=W(a[2]),ap=Z(a)==4?ck(B(E(a[3]))):true;col<1?th(1):col>q[2]-q[0]+1&&th(2);const k=L(v,C([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?X(4):G(q[0]+col-1,q[1]+k)},
INDEX:a=>{cnt(a,2,3)||th(1);const q=R(a[0]);q||th(1);let row=W(a[1]),col=Z(a)==3?W(a[2]):1;if(Z(a)<3&&q[1]==q[3]&&q[2]>q[0]){col=row;row=1}row<1||col<1?th(1):(row>q[3]-q[1]+1||col>q[2]-q[0]+1)&&th(2);return G(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{cnt(a,2,3)||th(1);const v=VC(a),q=R(a[1]);q||th(1);const t=Z(a)==3?M.sign(W(a[2])):1;q[1]!=q[3]&&q[0]!=q[2]&&th(4);const k=L(v,C(q),t);return k<0?X(4):k+1},
CONCAT:a=>{let s='';for(const x of a){const q=R(x);for(const v of q?C(q):[E(x)])s+=ck(S(v))}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{one(a);return SE(a[0]).length},
DATE:a=>{Z(a)==3||th(1);const[y,mo0,d]=a.map(W);if(y<1900||y>9999)th(5);const mo=y*12+mo0-1,yy=M.floor(mo/12),s=Date.UTC(yy,mo-yy*12,d)/864e5+25569;return s>=61&&s<=2958465?s:X(5)},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)},binop=(op,na,nb)=>{
if(op=='&')return SE(na)+SE(nb);
if('+-*/^'.includes(op)){const x=NE(na),y=NE(nb);if(op=='/')return y==0?X(0):fin(x/y);if(op=='^')return x==0&&y==0?X(5):x==0&&y<0?X(0):fin(M.pow(x,y));return fin(op=='+'?x+y:op=='-'?x-y:x*y)}
const o=O(ck(E(na)),ck(E(nb)));return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0},U=n=>{const v=E(n[2]);return n[1]=='+'?v:(x=ck(N(v)),n[1]=='%'?x/100:-x||0)},E=n=>n[0]=='l'?n[1]:n[0]=='g'?n[2]?G(n[1][0],n[1][1]):X(1):n[0]=='u'?U(n):n[0]=='f'?F[n[1]]?F[n[1]](n[2]):X(3):binop(n[1],n[2],n[3]),fmt=v=>ie(v)?v.e:tb(v)?v?'TRUE':'FALSE':tg(v)?JSON.stringify(v):String(v);
return forms.map(x=>`${x.ref}\t${fmt(G(x.c,x.r))}\n`).join('')}
for(const id of fs.readdirSync(I)){const p=`${O}/${id}`;fs.mkdirSync(p,{recursive:true});fs.writeFileSync(p+'/values.txt',workbook(fs.readFileSync(`${I}/${id}/workbook.txt`)+''))}
