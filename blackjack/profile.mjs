import {readFileSync,writeFileSync,existsSync,unlinkSync} from "node:fs";
import {randomInt} from "node:crypto";
const read=path=>readFileSync(path,"utf8");
const root="blackjack/";
const page=read("docs/index.html");
const [back,saloon,blink,felt,sheet,,logo,chips]=page.match(/data:image\/png;base64,[a-zA-Z0-9+/=]+/g);
if(!chips)throw Error('Missing game assets');
const baseURL=process.env.GAME_URL||"https://"+process.env.GITHUB_REPOSITORY_OWNER?.toLowerCase()+".github.io/"+process.env.GITHUB_REPOSITORY?.split("/")[1]+"/";
if(!/^https:\/\/[a-zA-Z0-9.-]+(\/[a-zA-Z0-9_.-]+)*\/?$/.test(baseURL)||baseURL.includes("undefined"))throw Error("Set GAME_URL to a valid GitHub Pages URL");
const value=id=>Math.min(id%13+1,10);
function sum(a,b){
 const low=value(a)+value(b);
 return low+(low<=11&&(a%13===0||b%13===0)?10:0);
}
function pick(){
 // A real decision for the first move, with no possible dealer natural.
 let a,b,d;
 do{a=randomInt(52);b=randomInt(52)}while(a===b||sum(a,b)<11||sum(a,b)>18);
 do{d=randomInt(52)}while(d===a||d===b||value(d)===10||value(d)===1);
 return [a,b,d];
}
const [a,b,d]=pick(),id=[a,b,d].join('-');
const name='table-'+id+'.svg';
const url=baseURL+'#cards='+id;
const image=(data,x,y,w,h,attrs='')=>`<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="${data}" preserveAspectRatio="none" ${attrs}/>`;
const face=(c,x)=>`<svg x="${x}" y="234" width="96" height="132" viewBox="${48*(c%13)} ${66*Math.floor(c/13)} 48 66" overflow="hidden"><use xlink:href="#sheet"/></svg>`;
const label=(s,x,y,sz=22)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#ffe397" font-size="${sz}" font-weight="bold" font-family="monospace">${s}</text>`;
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const table=svg(960,430,`
<style>image{image-rendering:pixelated}.blink{opacity:0;animation:blink 5s steps(1) infinite}@keyframes blink{45%,86%{opacity:1}47%,88%{opacity:0}}@media(prefers-reduced-motion:reduce){.blink{animation:none}}</style>
<defs>${image(sheet,0,0,624,264,'id="sheet"')}<pattern id="felt" width="144" height="144" patternUnits="userSpaceOnUse">${image(felt,0,0,144,144)}</pattern></defs>
<rect width="960" height="430" fill="#161121" rx="14"/>${image(logo,327,12,306,39)}
${image(saloon,0,50,960,200,'clip-path="url(#bar)"')}${image(blink,0,50,960,200,'class="blink" clip-path="url(#bar)"')}
<clipPath id="bar"><rect y="64" width="960" height="176"/></clipPath>
<rect y="244" width="960" height="186" fill="url(#felt)"/><rect x="4" y="248" width="952" height="178" fill="none" stroke="#bc8041" stroke-width="2"/>
<g transform="translate(0 27)">${face(d,209)}${image(back,313,234,96,132)}${face(a,551)}${face(b,655)}</g>
${label('ДИЛЕР',309,416,22)}${label('ВЫ · '+sum(a,b),651,416,22)}
${image(chips,36,281,135,114)}<g transform="rotate(7 854 333)">${image(back,812,281,80,110)}${image(back,812,275,80,110)}</g>
${label('✦',480,341,34)}
`);
const button=(text,fill,high,shade)=>svg(286,72,`<rect x="1" y="2" width="284" height="70" rx="9" fill="#191325"/><rect x="4" y="4" width="278" height="61" rx="6" fill="${shade}"/><rect x="4" y="4" width="278" height="55" rx="6" fill="${high}"/><rect x="4" y="9" width="278" height="50" rx="6" fill="${fill}"/>${label(text,143,43,27).replace('#ffe397','#1b192a')}`);
const hit=button('+ ВЗЯТЬ','#ffc356','#ffe394','#de853d');
const stand=button('ПАС','#74dfbc','#abf8cb','#319a8a');
const begin='<!-- blackjack:start -->',end='<!-- blackjack:end -->';
const block=`${begin}
<p align="center">
  <a href="${url}"><img width="100%" src="./blackjack/${name}" alt="Блэкджек. У вас ${sum(a,b)}, дилер показывает ${value(d)}. Открыть раздачу"></a><br>
  <a href="${url}&amp;move=hit"><img width="34%" src="./blackjack/hit.svg" alt="Взять карту"></a>
  <a href="${url}&amp;move=stand"><img width="34%" src="./blackjack/stand.svg" alt="Пас"></a><br>
  <a href="${baseURL}">Случайная раздача</a>
</p>
${end}`;
const md=existsSync("README.md")?read("README.md"):"";
const i=md.indexOf(begin),j=md.indexOf(end);
if((i<0)!==(j<0)||j<i||i!==md.lastIndexOf(begin)||j!==md.lastIndexOf(end))throw Error("Check blackjack markers in README.md");
const updated=i>=0?md.slice(0,i)+block+md.slice(j+end.length):md+(md?'\n\n':'')+block+'\n';
const old=i>=0?md.slice(i,j).match(/\.\/blackjack\/(table-\d+-\d+-\d+\.svg)/)?.[1]:null;
writeFileSync(root+name,table);
writeFileSync(root+'hit.svg',hit);
writeFileSync(root+'stand.svg',stand);
writeFileSync("README.md",updated);
if(old&&old!==name&&existsSync(root+old))unlinkSync(root+old);
console.log("New opening hand",id);

