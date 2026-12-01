import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const EC='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ');
const X=i=>({e:EC[i]}),ie=v=>v&&v.e,tn=v=>typeof v=='number',tg=v=>typeof v=='string',tb=v=>typeof v=='boolean';
const th=v=>{throw ie(v)?v:X(v)},ck=v=>ie(v)?th(v):v;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const fin=x=>isFinite(x)?x:X(5);
const NUMRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0;
for(;m=TOK.exec(src);)ts.push(m);
const op=v=>ts[i]?ts[i][5]==v:v==')';
const bin=(next,ops)=>()=>{let a=next();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,next()];return a};
const prim=()=>{
const t=ts[i++];
if(!t)return['l',X(3)];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const p=t[3].replaceAll('$','').split(':').map(at),a=p[0],b=p[1]??a;return['g',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],p.length==1]}
if(t[4]){const w=t[4].toUpperCase(),args=[];if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:X(3)];for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return['f',w,args]}
const e=cmp();i++;return e};
const un=()=>'+-'.includes(ts[i]?.[5])?['u',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['u','%',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<> <= >=');
return cmp()}
function workbook(text){
const cells=new Map,forms=[];let m;
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};
if(s[0]=='='){x.a=parse(s.slice(1));forms.push(x)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const dep=(n,set)=>{const k=n[0];
if(k=='g'){const q=n[1];if(n[2]){const g=cells.get(q[1]*32+q[0]);if(g&&g.a)set.add(g)}else for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])set.add(g)}
else if(k=='b'){dep(n[2],set);dep(n[3],set)}
else if(k=='u')dep(n[2],set);
else if(k=='f')n[2].forEach(a=>dep(a,set))};
for(const f of forms){const set=new Set;dep(f.a,set);f.d=[...set]}
const circ=new Set;
for(const f of forms){const seen=new Set,st=[...f.d];while(st.length){const y=st.pop();if(y===f){circ.add(f);break}if(!seen.has(y)){seen.add(y);st.push(...y.d)}}}
const G=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return X(6);if(x.v===undefined){try{const v=E(x.a);x.v=v===null?0:v??X(1)}catch(e){x.v=ie(e)?e:X(1)}}return x.v};
const N=v=>tn(v)?v:v===null?0:ie(v)?v:tb(v)?+v:(m=NUMRE.exec(v))?+m[1]/(m[2]?100:1):X(1);
const S=v=>tg(v)?v:v===null?'':ie(v)?v:tb(v)?v?'TRUE':'FALSE':String(+v.toPrecision(15));
const B=v=>tb(v)?v:ie(v)?v:v===null?false:tn(v)?v!=0:(m=v.toUpperCase())=='TRUE'?true:m=='FALSE'?false:X(1);
const K=v=>tn(v)?0:tg(v)?1:2,D=v=>tn(v)?0:tg(v)?'':false;
const O=(a,b)=>{
if(a===null&&b===null)return 0;
if(a===null)a=D(b);
if(b===null)b=D(a);
const ra=K(a),rb=K(b);
if(ra!==rb)return ra<rb?-1:1;
if(ra==1){a=a.toLowerCase();b=b.toLowerCase()}
return a<b?-1:a>b?1:0};
const R=n=>n[0]=='g'?n[1]:null;
const C=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(G(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=R(n);if(q){for(const v of C(q)){ck(v);if(tn(v))o.push(v)}}else o.push(ck(N(E(n))))}return o};
const W=n=>Math.trunc(ck(N(E(n))));
const cnt=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const VC=a=>{const v=E(a[0]);ck(v);if(v===null)th(4);return v};
const L=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x===null||ie(x)||K(x)!==K(v))continue;const o=O(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f};
const A=(a,f)=>f(nums(a));
const sum=x=>x.reduce((s,y)=>s+y,0);
const side=(a,l)=>{cnt(a,1,2)||th(1);const t=ck(S(E(a[0]))),n=a.length==2?W(a[1]):1;n<0&&th(1);return l?t.slice(0,n):n==0?'':t.slice(-n)};
const part=(a,k)=>{a.length==1||th(1);const n=Math.floor(ck(N(E(a[0]))));if(n<61||n>2958465)th(5);const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const F={
SUM:a=>A(a,x=>fin(sum(x))),
AVERAGE:a=>A(a,x=>x.length?fin(sum(x)/x.length):X(0)),
MIN:a=>A(a,x=>x.reduce((m,y)=>y<m?y:m,x[0]??0)),
MAX:a=>A(a,x=>x.reduce((m,y)=>y>m?y:m,x[0]??0)),
COUNT:a=>{let n=0;for(const x of a){const q=R(x);if(q){for(const v of C(q))if(tn(v))n++}else{let v;try{v=E(x)}catch{v=null}if(tn(v)||tb(v)||tg(v)&&!ie(N(v)))n++}}return n},
IF:a=>{cnt(a,2,3)||th(1);const c=ck(B(E(a[0])));return c?E(a[1]):a.length==3?E(a[2]):false},
VLOOKUP:a=>{cnt(a,3,4)||th(1);const v=VC(a),q=R(a[1]);q||th(1);const col=W(a[2]),ap=a.length==4?ck(B(E(a[3]))):true;col<1&&th(1);col>q[2]-q[0]+1&&th(2);const k=L(v,C([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?X(4):G(q[0]+col-1,q[1]+k)},
INDEX:a=>{cnt(a,2,3)||th(1);const q=R(a[0]);q||th(1);let row=W(a[1]),col=1;if(a.length==3)col=W(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1}(row<1||col<1)&&th(1);(row>q[3]-q[1]+1||col>q[2]-q[0]+1)&&th(2);return G(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{cnt(a,2,3)||th(1);const v=VC(a),q=R(a[1]);q||th(1);let t=a.length==3?Math.sign(W(a[2])):1;q[1]!=q[3]&&q[0]!=q[2]&&th(4);const k=L(v,C(q),t);return k<0?X(4):k+1},
CONCAT:a=>{let s='';for(const x of a){const q=R(x);for(const v of q?C(q):[E(x)])s+=ck(S(v))}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{a.length==1||th(1);return ck(S(E(a[0]))).length},
DATE:a=>{a.length==3||th(1);const[y,mo0,d]=a.map(W);if(y<1900||y>9999)th(5);const mo=y*12+mo0-1,yy=Math.floor(mo/12),s=new Date(0).setUTCFullYear(yy,mo-yy*12,d)/864e5+25569;return s>=61&&s<=2958465?s:X(5)},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
const binop=(op,na,nb)=>{
if(op=='&')return ck(S(E(na)))+ck(S(E(nb)));
if('+-*/^'.includes(op)){const x=ck(N(E(na))),y=ck(N(E(nb)));if(op=='/')return y==0?X(0):fin(x/y);if(op=='^')return x==0&&y==0?X(5):x==0&&y<0?X(0):fin(Math.pow(x,y));return fin(op=='+'?x+y:op=='-'?x-y:x*y)}
const o=O(ck(E(na)),ck(E(nb)));return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0};
const U=n=>{const v=E(n[2]);if(n[1]=='+')return v;const x=ck(N(v));return n[1]=='%'?x/100:x==0?0:-x};
const E=n=>n[0]=='l'?n[1]:n[0]=='g'?n[2]?G(n[1][0],n[1][1]):X(1):n[0]=='u'?U(n):n[0]=='f'?F[n[1]]?F[n[1]](n[2]):X(3):binop(n[1],n[2],n[3]);
const fmt=v=>ie(v)?v.e:tb(v)?v?'TRUE':'FALSE':tg(v)?JSON.stringify(v):String(v);
return forms.map(x=>`${x.ref}\t${fmt(G(x.c,x.r))}\n`).join('')}
for(const id of fs.readdirSync(I)){fs.mkdirSync(`${O}/${id}`,{recursive:true});fs.writeFileSync(`${O}/${id}/values.txt`,workbook(fs.readFileSync(`${I}/${id}/workbook.txt`,'utf8')))}
