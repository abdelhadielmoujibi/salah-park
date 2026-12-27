const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const colors=['#ff6653','#ffc738','#2cb8dc','#ab87ed']
const cloud=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="white" opacity=".9" d="M0 0a27 27 0 0 1 29-31a43 43 0 0 1 83-5a32 32 0 0 1 43 36Z"/>`
const mobile=innerWidth<680
document.querySelector('#sky').innerHTML=`<svg viewBox="0 0 1440 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
${cloud(-50,300,1.6)+cloud(310,150,.68)+cloud(1040,205,.75)+cloud(1320,345,1.3)+cloud(353,450,1)}
<g transform="${mobile?'translate(0 600) scale(1 .34)':''}">
<path fill="#94dcbd" d="M0 660Q210 520 490 700T960 690Q1200 530 1440 670V900H0"/>
<g stroke="#44799b" stroke-width="6">${repeat(12,i=>`<path d="M${i*45} ${[590,531,469,418,380,364,382,440,532,605,651,670][i]}V810"/>`)}</g>
<path id="rail" fill="none" stroke="#df4842" stroke-width="22" d="M-50 647C92 518 182 196 342 499S514 649 605 606"/>
<use href="#rail" stroke-dasharray="5 13" style="opacity:.5"/>
<path fill="none" stroke="#ffad65" stroke-width="10" stroke-dasharray="6 10" d="M-50 647C92 518 182 196 342 499S514 649 605 606"/>
${repeat(3,i=>`<g transform="translate(${96+44*i} ${458-i*42+i*i*4}) rotate(${-48+i*10})" stroke="#263f67" stroke-width="4"><rect x="-23" y="-33" width="46" height="29" rx="9" fill="${colors[i]}"/><circle r="6" cx="-13"/><circle r="6" cx="13"/></g>`)}
<g transform="translate(1235 480)" stroke="#305880" fill="none">
<circle r="166" stroke-width="10"/><circle r="140" stroke-width="5"/>
${repeat(12,i=>`<g transform="rotate(${30*i})"><path d="M0 0V-166L70-121" stroke-width="4"/><g transform="translate(0 -166) rotate(${-30*i})" stroke-width="4"><rect x="-22" y="0" width="44" height="44" rx="13" fill="${colors[i%4]}"/><rect x="-16" y="6" width="32" height="18" rx="5" fill="#efffff"/><circle r="5" fill="#fff"/></g></g>`)}
<path d="M-107 300L0 0 107 300" stroke-width="22"/><path d="M-107 300L0 0 107 300" stroke="#ffb536" stroke-width="12"/><circle r="32" stroke-width="5" fill="#ff6856"/><circle r="16" fill="#ffda57"/></g>
<g transform="translate(312 725)" stroke="#274b72" stroke-width="4"><path d="M0-150v-75l53 16-53 16" fill="#ff574b"/><path fill="#fff3cd" d="M-102 57V-50L0-160 102-50V57Z"/><path fill="#ff6653" stroke="none" d="M-102 57V-50L0-160-62-50V57M102 57V-50L0-160 62-50V57M-25 57V-50L0-160 25-50V57"/><path d="M-115-48H115"/></g>
<path fill="#80ce64" d="M0 728Q260 690 650 790T1440 692V900H0"/>
${repeat(24,i=>`<circle cx="${i<12?i*39:1440-(i-12)*39}" cy="${771+Math.sin(i*4)*30}" r="${45+i%3*14}" fill="${['#319f76','#4eba70','#83d452'][i%3]}"/>`)}
<path fill="#a3de57" d="M0 790Q310 733 700 824Q1100 720 1440 773V900H0"/>
<path fill="#ffdd98" d="M644 777H771Q802 846 1020 900H400Q666 826 644 777"/>
${repeat(33,i=>`<path transform="translate(${i*137%1440} ${806+i*37%90})" d="M-6-5L0 2 5-7" fill="none" stroke="${i%3?'#73bd47':'#fff'}" stroke-width="5" stroke-linecap="round"/>`)}</g>
${repeat(18,i=>`<rect x="${(i*313+84)%1410}" y="${138+i*83%480}" width="9" height="21" rx="4" transform="rotate(${i*47} ${(i*313+84)%1410} ${138+i*83%480})" fill="${colors[i%4]}"/>`)}
</svg>`

