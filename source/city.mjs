// Original vector scenery, projected in layers behind the car.
export function skyline() {
  let seed=4096;
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const series = (count, fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  function buildings(y,base){
    let x=-18;
    return series(84,i=>{
      const w=10+rand()*25, h=base*(.35+rand()*.92)*(1+.45*Math.sin(x*.025));
      x+=w*.89;
      if(x>1540)return '';
      return '<g transform="translate('+Math.round(x)+' '+Math.round(y-h)+')"><rect width="'+w+'" height="'+h+'" fill="currentColor"/><rect x="1" y="1" width="'+w*.32+'" height="'+h+'" fill="#ffffff" opacity=".22"/><rect width="'+w+'" height="'+h+'" fill="url(#windows)"/>'+(i%4?'':'<path d="M8 0V-13" stroke="currentColor" stroke-width="2"/>')+'</g>';
    })
  }
  function tower(x,y,s) {
    return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
    '<g stroke="var(--cable)" stroke-width="1.5" opacity=".95">'+series(15,i=>'<path d="M0 '+(18+i*8)+' L'+(-440+i*26)+' 330"/><path d="M45 '+(18+i*8)+' L'+(450-i*23)+' 330"/>')+'</g>'+
    '<path d="M-13 0H4 L8 416 H-19Z M40 0H57 L70 416H42Z M0 35H56 V53H0Z M0 211H57 V224H0Z" fill="var(--tower)"/>'+
    '<path d="M-13 0L-5 0 -8 416H-19Z M40 0L47 0 52 416H42Z M-5 36H52V43H-5Z" fill="var(--cable)"/>'+
    '<path d="M-12 -2H4 M41 -2H56" stroke="#fd837e" stroke-width="4"/></g>'
  }
  // Tile the scenery on both sides to keep the horizon continuous during the tracking shot.
  const layer=(id,ratio,content)=>`<g class="${id}" data-scroll="${ratio}">
     <g id="${id}-tile">${content}</g>
     <use href="#${id}-tile" x="-1540"/><use href="#${id}-tile" x="1540"/>
   </g>`;
  const light=(x)=>`<g transform="translate(${x} 0)">
    <path d="M0 416V229Q0 198 -34 198H-93" fill="none" stroke="var(--barrier)" stroke-width="5"/>
    <path d="M-1 407V227Q-2 197 -36 197H-92" fill="none" stroke="var(--rail)" stroke-width="2"/>
    <rect x="-110" y="194" width="56" height="9" rx="4" fill="var(--barrier)"/>
    <rect x="-105" y="201" width="46" height="3" rx="1" fill="var(--bulb)"/>
    <g class="pole-halo">
      <ellipse cx="-81" cy="205" rx="92" ry="43" fill="url(#street-bloom)"/>
      <path d="M-107 204H-58L45 425H-220Z" fill="url(#street-beam)" opacity=".21"/>
    </g>
   </g>`;
  return `<svg class="skyline" viewBox="0 0 1540 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="mist" x2="0" y2="1"><stop stop-color="var(--hills)"/><stop offset="1" stop-color="var(--haze)"/></linearGradient>
      <pattern width="6" height="9" id="windows" patternUnits="userSpaceOnUse"><rect x="1" y="2" width="3.5" height="2" fill="var(--pane)" opacity=".48"/></pattern>
      <linearGradient id="street" x2="0" y2="1"><stop stop-color="var(--road)"/><stop offset="1" stop-color="var(--street)"/></linearGradient>
      <linearGradient id="street-beam" x2="0" y2="1"><stop stop-color="#f8ffff"/><stop offset="1" stop-color="#d0edff" stop-opacity="0"/></linearGradient>
      <radialGradient id="street-bloom"><stop stop-color="white"/><stop offset=".18" stop-color="#d3eeff" stop-opacity=".76"/><stop offset="1" stop-color="#6fcfff" stop-opacity="0"/></radialGradient>
      <filter id="blur-x"><feGaussianBlur stdDeviation="6 .7"/></filter>
    </defs>
    ${layer('mountains', 1.4, `<g fill="url(#mist)">
      <path opacity=".5" d="M0 218L81 256 148 233 240 260 336 302 516 238 589 262 648 243 732 270 760 260 823 291 937 222 984 242 1073 251 1109 228 1161 235 1240 196 1298 214 1399 173 1469 199 1540 218V460H0Z"/>
      <path opacity=".6" d="M0 258 L150 295 310 212 504 260 680 334 879 277 939 306 1020 273 1095 279 1210 304 1320 230 1388 265 1452 221 1540 258 V460H0Z"/>
    </g>`)}
    <g opacity=".63">
      ${layer('city-far', 3.8, '<g color="var(--distant)">'+buildings(402,75)+'</g>')}
      ${layer('city-near', 7.5, '<g color="var(--near)">'+buildings(420,43)+'</g>')}
    </g>
    ${layer('bridge', 17, tower(471,145,.76)+tower(1270,62,1))}
    <path d="M0 391L1540 389V409H0Z" fill="var(--tower)"/>
    <path d="M0 391H1540" stroke="var(--cable)" stroke-width="5"/>
    <path d="M0 383H1540" stroke="var(--cable)" stroke-width="7" stroke-dasharray="2 5"/>
    ${layer('lamp-posts', 47, light(145)+light(915))}
    <path d="M0 417H1540V720H0Z" fill="url(#street)"/>
    <g filter="url(#blur-x)">
      <path d="M0 414H1540" stroke="var(--cable)" stroke-width="10"/>
      <path d="M0 433H1540" stroke="var(--barrier)" stroke-width="16"/>
      ${layer('guardrail', 93, '<path d="M0 427H1540" stroke="var(--barrier)" stroke-width="20" stroke-dasharray="10 45"/><path d="M0 419H1540" stroke="#fff9cd" stroke-width="4.5" stroke-dasharray="14 206"/>')}
      <path d="M0 439H1540M0 424H1540" stroke="var(--rail)" stroke-width="5"/>
      <g class="road-fallback"><path d="M200 449 L1600 474 M100 448L1570 453" stroke="#e7f6ff" stroke-width="4" opacity=".52"/>
      <path d="M0 458L1540 656 V683L0 461 L0 458M0 462 L680 619 238 521Z" fill="white" opacity=".68"/>
      <path d="M0 460L1540 699" stroke="white" stroke-width="4" opacity=".6"/></g>
    </g>
  </svg>`;
}
