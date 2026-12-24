// Original vector scenery, projected in layers behind the car.
export function skyline() {
  let seed=4096;
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const series = (count, fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  function buildings(y,base){
    let x=25;
    return series(84,i=>{
      const w=10+rand()*25, h=base*(.35+rand()*.92)*(1+.45*Math.sin(x*.025));
      x+=w*.89;
      if(x>1580)return '';
      return '<g transform="translate('+Math.round(x)+' '+Math.round(y-h)+')"><rect width="'+w+'" height="'+h+'" fill="currentColor"/><rect x="1" y="1" width="'+w*.32+'" height="'+h+'" fill="#ffffff" opacity=".22"/><rect width="'+w+'" height="'+h+'" fill="url(#windows)"/>'+(i%4?'':'<path d="M8 0V-13" stroke="currentColor" stroke-width="2"/>')+'</g>';
    })
  }
  function tower(x,y,s) {
    const anchored=(dx)=>'<path d="M'+dx+' 0 L'+(dx*.2)+' 300" />';
    return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
    '<g stroke="var(--cable)" stroke-width="1.5" opacity=".95">'+series(15,i=>anchored(0).replace('0 0 L0 300','0 '+(18+i*8)+' L'+(-440+i*26)+' 330')+'<path d="M45 '+(18+i*8)+' L'+(450-i*23)+' 330"/>')+'</g>'+
    '<path d="M-13 0H4 L8 416 H-19Z M40 0H57 L70 416H42Z M0 35H56 V53H0Z M0 211H57 V224H0Z" fill="var(--tower)"/>'+
    '<path d="M-13 0L-5 0 -8 416H-19Z M40 0L47 0 52 416H42Z M-5 36H52V43H-5Z" fill="var(--cable)"/>'+
    '<path d="M-12 -2H4 M41 -2H56" stroke="#fd837e" stroke-width="4"/></g>'
  }
  return `<svg class="skyline" viewBox="0 0 1540 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="mist" x2="0" y2="1"><stop stop-color="var(--hills)"/><stop offset="1" stop-color="var(--haze)"/></linearGradient>
      <pattern width="6" height="9" id="windows" patternUnits="userSpaceOnUse"><rect x="1" y="2" width="3.5" height="2" fill="var(--pane)" opacity=".48"/></pattern>
      <linearGradient id="street" x2="0" y2="1"><stop stop-color="var(--road)"/><stop offset="1" stop-color="var(--street)"/></linearGradient>
      <filter id="blur-x"><feGaussianBlur stdDeviation="6 .7"/></filter>
    </defs>
    <g class="mountains" fill="url(#mist)">
      <path opacity=".5" d="M0 376L240 260 336 302 516 238 589 262 648 243 732 270 760 260 823 291 937 222 984 242 1073 251 1109 228 1161 235 1240 196 1298 214 1399 173 1469 199 1550 151V460H0Z"/>
      <path opacity=".6" d="M-50 368 L504 260 680 334 879 277 939 306 1020 273 1095 279 1210 304 1320 230 1388 265 1452 221 1580 258 V460H-50Z"/>
    </g>
    <g class="city" opacity=".63"><g color="var(--distant)">${buildings(402,75)}</g><g color="var(--near)">${buildings(420,43)}</g></g>
    <g class="bridge">
      ${tower(812,244,.45)}${tower(1002,190,.61)}${tower(1270,62,1)}
      <path d="M450 392L1650 380V409L450 399Z" fill="var(--tower)"/>
      <path d="M450 392L1650 380" stroke="var(--cable)" stroke-width="5"/>
      <path d="M450 384L1650 369" stroke="var(--cable)" stroke-width="7" stroke-dasharray="2 5"/>
    </g>
    <path d="M0 417H1540V720H0Z" fill="url(#street)"/>
    <g filter="url(#blur-x)">
      <path d="M0 414H1540" stroke="var(--cable)" stroke-width="10"/>
      <path d="M0 427H1540" stroke="var(--near)" stroke-width="16" stroke-dasharray="9 42"/>
      <path d="M0 439H1540M0 424H1540" stroke="var(--near)" stroke-width="4"/>
      <g class="road-fallback"><path d="M200 449 L1600 474 M100 448L1570 453" stroke="#e7f6ff" stroke-width="4" opacity=".52"/>
      <path d="M0 458L1540 656 V683L0 461 L0 458M0 462 L680 619 238 521Z" fill="white" opacity=".68"/>
      <path d="M0 460L1540 699" stroke="white" stroke-width="4" opacity=".6"/></g>
    </g>
  </svg>`;
}
