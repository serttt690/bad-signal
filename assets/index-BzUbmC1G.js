var Dt=Object.defineProperty;var Ft=(t,e,o)=>e in t?Dt(t,e,{enumerable:!0,configurable:!0,writable:!0,value:o}):t[e]=o;var T=(t,e,o)=>Ft(t,typeof e!="symbol"?e+"":e,o);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))n(a);new MutationObserver(a=>{for(const i of a)if(i.type==="childList")for(const s of i.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&n(s)}).observe(document,{childList:!0,subtree:!0});function o(a){const i={};return a.integrity&&(i.integrity=a.integrity),a.referrerPolicy&&(i.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?i.credentials="include":a.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function n(a){if(a.ep)return;a.ep=!0;const i=o(a);fetch(a.href,i)}})();const lt={landscape:[1600,1200],square:[1440,1440],portrait:[1200,1600]},_e={Condensed:{family:"Barlow Condensed",weight:900},Grotesk:{family:"Archivo Black",weight:400},Technical:{family:"Roboto Condensed",weight:900},Mono:{family:"IBM Plex Mono",weight:600},Custom:{family:"Bad Signal Custom",weight:400}},Ge=["Condensed","Grotesk","Technical","Mono"],Ue={material:"printed",text:`BAD
SIGNAL`,font:"Condensed",frame:"landscape",layout:"stack",ink:"#e8e8d9",paper:"#122822",size:96,tracking:-6,leading:92,stretch:100,warp:22,direction:0,intensity:35,grain:46,erosion:19,density:88,raster:0,contrast:75,speed:28,amplitude:21,pull:0,positionX:50,positionY:50,paused:!1,seed:27},ue=[{id:"printed",label:"Printed",description:"Dry ink under pressure",sample:`INK
PRESS`,settings:{ink:"#151915",paper:"#e5dcc9"}},{id:"eroded",label:"Eroded",description:"Surface lost to abrasion",sample:`WEAR
OUT`,settings:{grain:65,erosion:68,warp:18,intensity:77,ink:"#e8e0cb",paper:"#1b2420",seed:42,layout:"offset"}},{id:"transfer",label:"Dry Transfer",description:"Pigment transferred under pressure",sample:`SLOW
FLOW`,settings:{font:"Grotesk",grain:21,warp:69,intensity:74,erosion:12,direction:27,amplitude:55,ink:"#273f3a",paper:"#c6c3ac",seed:12}},{id:"xerox",label:"Xerox",description:"A copy of a copy",sample:`COPY
COPY`,settings:{font:"Technical",grain:83,warp:34,erosion:47,density:66,contrast:94,intensity:59,tracking:-8,ink:"#272420",paper:"#e3d8c6",seed:67,layout:"repeat"}},{id:"halftone",label:"Halftone",description:"Tone broken into dots",sample:`DOT
FIELD`,settings:{font:"Grotesk",grain:47,warp:24,erosion:15,raster:72,density:78,intensity:40,ink:"#e4dec6",paper:"#383e30",seed:53}},{id:"scanner",label:"Scanner",description:"Drift across the read head",sample:`SYNC
LOST`,settings:{grain:58,warp:64,erosion:45,intensity:74,direction:4,amplitude:24,ink:"#dedfc9",paper:"#182b27",seed:86}}],He={...Ue,material:"impression",layout:"offset",leading:107,grain:67,erosion:37,warp:55,density:89,raster:44,ink:"#14211f",paper:"#eee8d7",intensity:77,speed:20,amplitude:29,seed:35};function Xe(t){if(t==="impression")return{...He};if(We(t))return{...Ue,...Me[t].settings,material:t};const e=ue.find(o=>o.id===t)??ue[0];return{...Ue,...e.settings,material:e.id}}const dt={...He},_t={...He,erosion:49,warp:63,seed:35,speed:0,amplitude:0},Me={distortion:{label:"Distortion",description:"Type under vertical tension",settings:{text:"PULL",paper:"#e2e1eb",ink:"#24172f",erosion:50,pull:0,amplitude:64}},noise:{label:"Noise",description:"White noise",settings:{text:`WHITE
NOISE`,paper:"#0c1118",ink:"#d3e6ee",density:50,grain:50,amplitude:100}},raster:{label:"Raster",description:"Organic halftone",settings:{text:`DOT
FIELD`,font:"Grotesk",paper:"#102d34",ink:"#e1f3f3",raster:50,amplitude:76}},engraved:{label:"Engraved",description:"Lines cut under pressure",settings:{text:`CUT
LINE`,paper:"#202321",ink:"#ceda77",density:50,grain:50,intensity:48,warp:65,amplitude:55}}};function We(t){return Object.prototype.hasOwnProperty.call(Me,t)}const Ut=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uMask;
uniform float uReveal;
uniform vec2 uRes;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec4 uForm;
uniform vec4 uMaterial;
uniform vec4 uEffects;
uniform bool uHero;

float hash(vec2 p) {
  vec3 h = fract(vec3(p.xyx) * .1031);
  h += dot(h, h.yzx + 33.33);
  return fract((h.x + h.y) * h.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 w = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), w.x),
             mix(hash(i + vec2(0., 1.)), hash(i + 1.), w.x), w.y);
}

float fbm(vec2 p) {
  return noise(p) * .55 + noise(p * 2.19 + 21.) * .29 + noise(p * 5.14 - 42.) * .16;
}

float mask(vec2 uv) {
  if (min(uv.x, uv.y) < 0. || max(uv.x, uv.y) > 1.) return 0.;
  return texture(uMask, uv).a;
}

float band(float y, float center, float width) {
  return 1. - smoothstep(width * .32, width, abs(y - center));
}

// Distance to the nearest two sites. The gap traces the seams between pools.
vec2 cells(vec2 p) {
  vec2 origin = floor(p);
  vec2 inside = fract(p);
  vec2 distances = vec2(8.);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 index = origin + neighbor;
      vec2 jitter = vec2(hash(index + 7.3), hash(index + 29.7));
      vec2 delta = neighbor + .16 + .68 * jitter - inside;
      float distance = dot(delta, delta);
      distances = vec2(min(distances.x, distance), min(distances.y, max(distances.x, distance)));
    }
  }
  return sqrt(distances);
}

float deformedDots(vec2 p, float frequency, float radius) {
  vec2 rotated = mat2(.85, -.5268, .5268, .85) * p;
  vec2 dotPosition = fract(rotated * frequency) - .5;
  float feather = max(.028, frequency / min(uRes.x, uRes.y) * .64);
  return 1. - smoothstep(radius - feather, radius + feather, length(dotPosition));
}

vec3 impression(vec2 uv) {
  vec2 aspect = uRes / min(uRes.x, uRes.y);
  vec2 p = (uv - .5) * aspect;
  float reveal = uHero ? smoothstep(.06, .98, uReveal) : 1.;
  float rubbed = 0.;
  float pigment = 0.;
  float time = uHero ? 0. : uEffects.x * uEffects.y / .29;
  float textureSeed = (uEffects.z - 35.) * .043;
  float displacement = uForm.x / .55;
  float intensity = uForm.y / .77;
  float grain = uMaterial.x / .67;
  float erosion = uMaterial.y / .37;
  float density = uMaterial.z;
  float raster = uMaterial.w;
  float turn = uForm.z;
  mat2 guide = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
  vec2 field = guide * p;
  float relief = fbm(field * vec2(3.4, 5.2) + vec2(6.6 + textureSeed, 0.));
  float transfer = fbm(field * vec2(7.5, 4.2) + vec2(0., 21.3 + textureSeed));
  vec2 stretched = field + vec2(relief - .5, transfer - .5) * vec2(.37, .25);
  vec2 organic = cells(stretched * vec2(5.4, 10.1) + 52.4);
  float tissue = smoothstep(.05, .26, organic.y - organic.x);
  float coarse = fbm(stretched * vec2(35., 47.) - 15.);
  float fibers = fbm(stretched * vec2(17., 560.) + 31.);
  float powder = hash(floor(p * 1070. + 3000.));
  float fine = hash(floor(p * 735. + 1700.));
  float dry = coarse * .58 + powder * .28 + fine * .14;
  vec2 onPlate = field / aspect + .5;
  float x = onPlate.x;
  float y = onPlate.y;

  float crest = .805 - x * .655 + sin(x * 5.1 + .81) * .116 + (relief - .49) * (.17 + displacement * .12);
  float tall = 1. - smoothstep(.63, .95, uRes.x / uRes.y);
  crest += tall * (1. - smoothstep(.035, .19, y)) * .13 * (1. - smoothstep(.76, 1., x));
  float width = .182 + density * .049 + .050 * cos(x * 7.1 - .5) + .061 * (transfer - .5);
  float crease = y - crest;
  float fringe = abs(crease) - width + (1. - reveal) * .017;
  fringe += (fibers - .5) * .039 + (coarse - .5) * .047 + (organic.x - .42) * .028;
  float body = 1. - smoothstep(-.028, .021, fringe);
  float halo = 1. - smoothstep(-.024, .128, fringe);
  float eroded = smoothstep(.25, .66, tissue * .43 + dry * .66);
  body *= mix(eroded, 1., (1. - smoothstep(-.159, -.046, fringe)));
  float screenZone = smoothstep(.39, .76, transfer * .59 + organic.x * .31 + .21 * (1. - tissue));
  vec2 screen = stretched + vec2(sin(stretched.y * 19. + relief * 5.) * .021, sin(stretched.x * 17.) * .023);
  float breathing = sin((uHero ? uEffects.x : time) * .82 + transfer * 5. + relief * 2.);
  float dotRadius = breathing * (uHero ? .014 : uEffects.y * .075 * smoothstep(.001, .10, time)) + .25 + halo * .12 + transfer * .075 - organic.x * .085 + pigment * .09 - rubbed * .05;
  float dots = deformedDots(screen, mix(106., 62., raster) * mix(1., .58, rubbed), dotRadius) * smoothstep(0., .44, raster);
  float dust = smoothstep(.63, .85, powder * .41 + coarse * .35 + (1. - tissue) * .17 + halo * .22);
  float wash = (dots * (.32 + .68 * eroded) * halo * .76 + dust * .30 * halo) * (1. - body);
  float vein = (1. - smoothstep(.008, .076, organic.y - organic.x)) * body;
  float deposit = clamp(body + wash, 0., 1.);
  deposit *= 1. - screenZone * dots * smoothstep(.01, .11, abs(crease)) * .31;

  // Two registrations of the type move through the same press crease.
  float slip = (relief - .47) * mix(.052, .040, tall) + (transfer - .5) * .024;
  float cut = exp(-pow((crease + .045 + sin(x * 11.) * .052) / .094, 2.));
  float shatter = exp(-pow((crease - .136) / .052, 2.));
  float stretch = (sin((y + relief * .08) * 31. + x * 7.) * .39 + .56) * cut;
  float run = noise(vec2(floor(y * 430.), floor(x * 4.) + 30.));
  vec2 slipShift = vec2(slip + stretch * (.016 + run * .043) * (1. - tall * .31) - shatter * run * .024,
                      (transfer - .5) * .048 + cut * (organic.x - .43) * .033);
  vec2 gritShift = vec2(fibers - .5, dry - .5) * vec2(.008, .0045);
  vec2 reading = uv + slipShift * guide * displacement * intensity + gritShift * (.55 + erosion * .45);
  float a = mask(reading);
  float echo = mask(reading + vec2((cut + shatter) * .041 + (relief - .53) * .028, (transfer - .69) * .021));
  float edge = max(a - mask(reading - vec2(.0035 + organic.x * .004, .0028)), 0.);
  float wear = smoothstep(.27, .61, dry + tissue * .15 - (stretch + edge) * .18);
  a *= mix(1. - min(.54, erosion * .24), 1., wear);
  a *= 1. - shatter * dots * .57 - stretch * smoothstep(.52, .78, fibers + dust * .16) * .68 * min(intensity, 1.2);
  float scatter = dust * (cut * .47 + shatter * .40) * max(a, echo);
  float letter = clamp(a + (1. - a) * echo * (cut * dots * .34 + shatter * .14) + scatter, 0., 1.);

  vec3 paper = uPaper + (dry - .48) * .125 * grain + (relief - .5) * .03;
  vec3 ink = uInk * .56 + vec3(.026, .047, .041);
  ink += vec3(.048, .095, .081) * clamp(vein * .71 + wash * .7 + dry * .67, 0., 1.);
  vec3 surface = mix(paper, ink, deposit);
  vec3 typeInk = mix(ink * .53, paper + vec3(.009, .015, .001), smoothstep(mix(.16, .346, uForm.w), mix(.86, .70, uForm.w), deposit));
  float chip = smoothstep(.22, .78, coarse * .55 + powder * .45) * rubbed;
  letter *= 1. - chip * (.55 + min(erosion, 2.2) * .4);
  if (uHero) {
    float bank = 1. - smoothstep(.015, .27, abs(crease + .045 + (relief - .5) * .19));
    float swell = smoothstep(.12, .91, reveal + (transfer - .5) * .31);
    float streak = sin(y * 28. + x * 12. + relief * 9.);
    vec2 sink = vec2((relief - .51) * .184 + (transfer - .48) * .065,
                     (transfer - .51) * .143 + streak * .027);
    vec2 registration = uv + (reading - uv) * (.18 + swell * .70)
      + sink * swell * (.38 + bank * .79) * mix(1., .73, tall);
    float primary = mask(registration);
    float spreadInk = mask(registration + vec2(.020 + run * .027, -.019) * swell * bank);
    float fringeInk = max(spreadInk - primary, 0.) * (dots * .76 + dry * .27) * bank * swell;
    float porous = smoothstep(.35, .76, .37 * tissue + .34 * dots + .29 * dry);
    float bite = bank * swell * (.12 + porous * .39);
    letter = clamp(primary * (1. - bite) + fringeInk * .62, 0., 1.);
  }
  vec3 color = mix(surface, typeInk, letter);
  if (uHero) {
    float fold = crease + .071 * sin(x * 13. + y * 17. + relief * 4.)
      + .038 * sin(x * 23. - y * 11. + transfer * 6.);
    float ridge = .5 + .5 * sin(fold * 76. + transfer * 5. + .21 * sin(uEffects.x * .91));
    float glint = pow(ridge, 5.) * (.36 + .64 * tissue);
    float rim = (1. - smoothstep(.0, .14, abs(fringe))) * .62 + body * .33;
    color = mix(color, mix(ink, paper, .66), glint * rim * (1. - letter * .81) * .61);
  }
  color += vec3(.10, .145, .09) * dust * (wash + vein * .34) * (1. - (uHero ? letter : a) * .78);
  color = mix(color, ink, pigment * (1. - letter * .45) * (.55 + density));
  return color;
}

vec3 develop(vec2 uv) {
  vec2 p = uv * uRes / min(uRes.x, uRes.y);
  vec2 pixel = p * 620.;
  float seed = uEffects.z;
  float amplitude = uEffects.y;
  float t = uEffects.x * smoothstep(0., .24, amplitude);
  float mode = uEffects.w;
  float warp = uForm.x;
  float amount = uForm.y;
  float angle = uForm.z;
  float contrast = uForm.w;
  float grain = uMaterial.x;
  float erosion = uMaterial.y;
  float density = uMaterial.z;
  float raster = uMaterial.w;
  float fiber = fbm(p * vec2(19., 490.) + seed);
  float tooth = fbm(p * 63. - seed);
  vec2 pockets = cells((p + (tooth - .5) * .016) * vec2(17., 27.) + seed);
  float exposed = 1. - smoothstep(.008, .22, pockets.y - pockets.x);
  float grit = hash(floor(pixel * 1.37) + seed);
  float flecks = noise(pixel * vec2(.31, .75) + seed);
  vec2 axis = vec2(cos(angle), sin(angle));
  vec2 across = vec2(-axis.y, axis.x);

  float rubbed = 0.;
  float pigment = 0.;
  vec2 shift = vec2(0.);
  vec2 registration = vec2(fbm(p * 7. + vec2(seed, 0.)) - .5, fbm(p * 9. - vec2(0., seed)) - .5);
  shift += registration * warp * (.013 + amount * .034);
  float torn = 0.;
  float scanner = 0.;
  if (mode > 4.5) {
    float x = dot(uv - .5, axis);
    float y = dot(uv - .5, across) + .5;
    float drift = (fbm(vec2(x * 10., seed)) - .5) * .048;
    float roll = sin(t * .81 + seed) * .018;
    float tearA = band(y + drift, .34 + roll, .075) * smoothstep(.16, .6, noise(vec2(x * 9. + seed, 7.1)));
    float tearB = band(y - drift * .55, .673 - roll, .076) * smoothstep(.18, .64, noise(vec2(x * 7. - seed, 2.)));
    float tearC = band(y + drift * .7, .813, .027) * smoothstep(.17, .7, noise(vec2(x * 16., seed)));
    float lines = hash(vec2(floor(y * 425.), seed));
    torn = max(tearA, max(tearB, tearC));
    scanner = (tearA * .9 - tearB * .58 + tearC * .41) * (.28 + lines * .72);
    shift += axis * (scanner * .105 + (fiber - .5) * .013) * warp * (amount + .4);
    shift += across * (tearA - tearB * .7) * warp * .028;
  } else if (mode > 1.5 && mode < 2.5) {
    float misregister = fbm(vec2(dot(p, across) * 18., seed)) - .5;
    shift += axis * misregister * warp * amount * .14;
  } else if (mode > 2.5 && mode < 3.5) {
    shift += axis * (noise(vec2(floor(dot(p, across) * 72.), seed)) - .5) * warp * .041;
  }

  vec2 q = uv + shift;
  vec2 edgeStep = (2.1 + erosion * 2.) / 620. * min(uRes.x, uRes.y) / uRes;
  vec2 rough = vec2(tooth - .5, fiber - .5) * edgeStep * (1. + erosion * 5.);
  float a = mask(q + rough);
  float around = min(min(mask(q + vec2(edgeStep.x, 0.)), mask(q - vec2(edgeStep.x, 0.))),
                     min(mask(q + vec2(0., edgeStep.y)), mask(q - vec2(0., edgeStep.y))));
  float edge = max(a - around, 0.);
  float breakup = .60 * tooth + .22 * flecks + .18 * grit;
  float rub = .53 * fbm(p * vec2(30., 97.) + seed * 2.) + .39 * fiber + .08 * exposed;
  float worn = smoothstep(.38, .68, rub) * erosion;
  if (mode > .5 && mode < 1.5) {
    worn += smoothstep(.49, .72, fbm(p * vec2(22., 47.) - seed) + flecks * .14) * erosion * .85;
  }
  float weak = clamp(.055 + (1. - density) * .49 + worn * .49 + torn * amount * .46, .04, .81);
  float deposit = smoothstep(weak - .11 - (1. - contrast) * .045, weak + .095, breakup + .065);
  float chips = smoothstep(.27, .73, breakup - erosion * .16);
  a = mix(a, a * chips, edge * (.25 + erosion * .58));
  a *= deposit;

  if (mode > 2.5 && mode < 3.5) {
    float mottling = fbm(p * vec2(98., 134.) + seed);
    a *= mix(.64, 1., smoothstep(.18, .75, mottling + grit * .24));
    a += mask(q + edgeStep * vec2(1.7, -.5)) * (1. - a) * .18 * tooth;
  }
  if (mode > 4.5) {
    float cuts = smoothstep(.46, .83, fiber * .69 + grit * .31) * torn;
    float ghost = mask(q - axis * (.013 + abs(scanner) * .052) * warp);
    a *= 1. - cuts * (.5 + amount * .39);
    a += ghost * (1. - a) * torn * .41 * smoothstep(.37, .82, fiber);
  }

  if (raster > .01) {
    vec2 grid = p + vec2(shift.y, shift.x) * (.22 + warp * .55);
    grid += vec2(tooth - .5, pockets.x - .45) * warp * .011;
    float radius = .034 * amplitude * sin(t * .81 + tooth * 4.) + mix(.29, .47, density) + (tooth - .49) * .29 + (noise(p * 9. - seed) - .5) * .14 + pigment * .12 - rubbed * .05;
    float dots = deformedDots(grid, mix(135., 48., raster) * mix(1., .55, rubbed), radius);
    a *= mix(1., dots, smoothstep(.0, .45, raster));
  }

  vec3 textColor = uInk;
  vec3 surface = uPaper;
  float paperGrain = grit * .45 + flecks * .2 + fiber * .35 - .5;
  surface += paperGrain * .068 + (fbm(p * 11. + seed) - .5) * .044;
  float inkPulse = 1. + amplitude * .12 * sin(t * .92 + tooth * 4.);
  textColor += (grit - .5) * grain * .23 * inkPulse - (1. - flecks) * grain * .097;
  float inkHoles = smoothstep(.23, .42, grit * .73 + tooth * .27) * .42 + .58;
  a *= mix(1., inkHoles, grain * .68);
  a *= 1. - smoothstep(.12, .62, breakup) * rubbed * (.55 + erosion);
  float cover = clamp(a, 0., 1.);
  vec3 color = mix(surface, textColor, cover);
  color = mix(color, textColor, pigment * (1. - cover * .4) * (.45 + density * .7));
  return color;
}

void main() {
  vec3 color = uEffects.w < -.5 ? impression(vUv) : develop(vUv);
  fragColor = vec4(color, 1.);
}
`,ve=new WeakMap;function Bt(t){ve.delete(t)}const ht=t=>{const e=_e[t.font];return`${e.weight} 200px "${e.family}", "Roboto Condensed", sans-serif`};function K(t,e,o,n,a,i,s,r,c=!1){const l=[...e],p=t.measureText(e),d=p.actualBoundingBoxAscent,m=p.actualBoundingBoxDescent;if(d+m===0)return;const f=l.map(R=>t.measureText(R).width),u=f.reduce((R,P)=>R+P,0)+(l.length-1)*s,b=-t.measureText(l[0]).actualBoundingBoxLeft,x=t.measureText(l[l.length-1]),v=u-x.width+x.actualBoundingBoxRight,E=d+m,M=i/E,w=Math.max(v-b,1),y=c?a/w:Math.min(a/w,M*1.18),h=w*y,k=r==="center"?(a-h)/2:r==="right"?a-h:0;t.save(),t.translate(o+k,n),t.scale(y,M);let C=-b;l.forEach((R,P)=>{t.fillText(R,C,d),C+=f[P]+s}),t.restore()}function ft(t){return t.split(`
`).flatMap(e=>{const o=Array.from(e),n=[];for(;o.length>23;){const a=o.slice(0,24).lastIndexOf(" "),i=a>10?a+1:23;n.push(o.splice(0,i).join("").trimEnd())}return[...n,o.join("")]})}function ut(t,e,o){const{width:n,height:a}=t,i=JSON.stringify([n,a,o,e.text,e.font,e.tracking,e.leading,e.stretch,e.size,e.layout]),s=ve.get(t);if((s==null?void 0:s.key)===i)return s.canvas;const r=document.createElement("canvas");r.width=n,r.height=a;const c=r.getContext("2d");if(c.fillStyle="#fff",c.textBaseline="alphabetic",o){c.font='900 200px "Barlow Condensed"';const y=n/a<.86,h=n/a<1.24;return c.translate(n*.5,a*.5),c.rotate(y?-.115:-.109),c.translate(-n*.5,-a*.5),y?(K(c,"BAD",n*.029,a*.164,n*.894,a*.279,-7,"left",!0),K(c,"SIGNAL",n*.011,a*.477,n*.989,a*.277,-5,"left",!0)):(K(c,"BAD",n*-.005,a*.112,n*(h?.69:.595),a*.394,-7,"left",!0),K(c,"SIGNAL",n*.037,a*.524,n*.981,a*.359,-7,"left",!0)),ve.set(t,{key:i,canvas:r}),r}c.font=ht(e);const l=ft(e.text).slice(0,12),p=e.tracking*.93,d=e.size/100,m=e.stretch/100,f=e.layout,u=n*Math.min(.95,.81*d*m),b=a*Math.min(.91,.69*d),x=e.leading/100,v=b/Math.max(1,(l.length-1)*x+1),E=f==="offset"?"left":"center";let M=(n-u)/2,w=(a-b)/2;if(f==="diagonal"&&(c.translate(n*.5,a*.5),c.rotate(-.18),c.translate(-n*.5,-a*.5)),f==="repeat"){c.save(),c.globalAlpha=.3;for(let y=0;y<9;y++){const h=l[y%l.length]||"",k=(y%3-1)*.055*n;K(c,h,n*.07+k,a*.02+a*.117*y,n*.86,a*.085,p,"center",!0)}c.restore(),M+=n*.043,w+=a*.085}return l.forEach((y,h)=>{if(y.trim()==="")return;const k=f==="offset"&&h%2!==0?u*.22:0;K(c,y,M+k,w+v*x*h,u-k,v,p,E,l.length>1&&y.length>2)}),ve.set(t,{key:i,canvas:r}),r}function $e(t,e,o){const{width:n,height:a}=t,i=document.createElement("canvas");i.width=n,i.height=a;const s=i.getContext("2d");s.font=ht(o),s.fillStyle="#fff";const r=n/a<.82,c=ft(o.text);if(c.length!==(e==="distortion"?1:2))return ut(t,o,!1);const[l,p=""]=c,d=o.size/96,m=d*o.stretch/100;s.translate(n*.5*(1-m),a*.47*(1-d)),s.scale(m,d);const f=(u,b,x,v,E,M=-5)=>{if(!u.trim())return;const w=u===p&&x>.3?(o.leading-92)/420:0;K(s,u,b*n,(x+w)*a,v*n,E*a,M+o.tracking+6,"left",!0)};switch(e){case"noise":s.translate(n*.5,a*.48),s.rotate(r?-.12:-.09),s.translate(-n*.5,-a*.48),f(l,-.025,r?.22:.144,r?1.01:.74,r?.255:.355),f(p,r?.04:.195,r?.49:.48,r?1.03:.85,r?.235:.35);break;case"raster":s.translate(n*.5,a*.5),s.rotate(r?.13:-.17),s.translate(-n*.5,-a*.5),f(l,r?.07:.12,.15,r?.73:.5,.31),f(p,r?.12:.28,.49,r?.84:.65,.225,-7);break;case"distortion":f(l,r?.045:.113,.24,r?.91:.77,.44,-8);break;case"engraved":f(l,r?.1:.125,.18,r?.64:.55,.28),f(p,r?.17:.32,.49,r?.78:.6,.3);break}return i}const pt=`#version 300 es
layout(location = 0) in vec2 aPosition;
out vec2 vUv;
void main() {
  gl_Position = vec4(aPosition, 0., 1.);
  vUv = vec2((aPosition.x + 1.) * .5, (1. - aPosition.y) * .5);
}
`;function we(t,e,o){const n=t.createShader(e);if(!n)throw Error("Shader allocation failed");if(t.shaderSource(n,o),t.compileShader(n),!t.getShaderParameter(n,t.COMPILE_STATUS)){const a=t.getShaderInfoLog(n)??"Shader compilation failed";throw t.deleteShader(n),Error(a)}return n}function Z(t){return[1,3,5].map(e=>parseInt(t.slice(e,e+2),16)/255)}class Nt{constructor(){T(this,"canvas",document.createElement("canvas"));T(this,"gl",this.canvas.getContext("webgl2",{alpha:!0,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1}));T(this,"programs",null);T(this,"textures",new WeakMap);T(this,"texturedMask",null);T(this,"maxTexture",4096);T(this,"heroField");this.canvas.addEventListener("webglcontextrestored",()=>{this.textures=new WeakMap,this.programs=this.initialize()}),this.canvas.addEventListener("webglcontextlost",e=>e.preventDefault()),this.programs=this.initialize()}limit(){return this.maxTexture}initialize(){const e=this.gl;if(!e)return null;try{const o=we(e,e.VERTEX_SHADER,pt),n=we(e,e.FRAGMENT_SHADER,Ut),a=e.createProgram();if(!a)throw Error("Program allocation failed");if(e.attachShader(a,o),e.attachShader(a,n),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS))throw Error(e.getProgramInfoLog(a)??"Shader linking failed");e.deleteShader(o),e.deleteShader(n);const i=e.createVertexArray(),s=e.createBuffer();if(!i||!s)throw Error("Buffer allocation failed");e.bindVertexArray(i),e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null);const r=(c,l)=>Object.fromEntries(l.map(p=>[p,e.getUniformLocation(c,p)]));return this.maxTexture=e.getParameter(e.MAX_TEXTURE_SIZE),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),{view:a,vertexArray:i,uniforms:r(a,["uMask","uReveal","uRes","uInk","uPaper","uForm","uMaterial","uEffects","uHero"])}}catch(o){return console.warn("Using the Canvas 2D ink renderer.",o),null}}texture(e){const o=e.createTexture();if(!o)throw Error("Texture allocation failed");return e.bindTexture(e.TEXTURE_2D,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),o}draw(e,o,n=0,a=!1,i=1){const s=ut(e,o,a),r=this.gl,c=this.programs;if(!c||!r||r.isContextLost()||e.width<2||e.height<2){a?this.drawHeroFallback(e,s,o,i,n):this.drawFallback(e,s,o,n);return}const l=this.textures.get(e),p=(l==null?void 0:l.texture)??this.texture(r);(l==null?void 0:l.mask)!==s&&(r.bindTexture(r.TEXTURE_2D,p),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,s),this.textures.set(e,{texture:p,mask:s})),(this.canvas.width!==e.width||this.canvas.height!==e.height)&&(this.canvas.width=e.width,this.canvas.height=e.height),r.viewport(0,0,e.width,e.height),r.useProgram(c.view),r.bindVertexArray(c.vertexArray),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,p);const d=c.uniforms,m=a||o.material==="impression"?-1:ue.findIndex(u=>u.id===o.material);r.uniform1i(d.uMask,0),r.uniform1f(d.uReveal,i),r.uniform2f(d.uRes,e.width,e.height),r.uniform3f(d.uInk,...Z(o.ink)),r.uniform3f(d.uPaper,...Z(o.paper)),r.uniform4f(d.uForm,o.warp/100,o.intensity/100,o.direction*Math.PI/180,o.contrast/100),r.uniform4f(d.uMaterial,o.grain/100,o.erosion/100,o.density/100,o.raster/100),r.uniform4f(d.uEffects,n,o.amplitude/100,o.seed,m),r.uniform1i(d.uHero,Number(a)),r.drawArrays(r.TRIANGLE_STRIP,0,4),r.bindVertexArray(null);const f=e.getContext("2d");f.clearRect(0,0,e.width,e.height),f.drawImage(this.canvas,0,0)}drawHeroFallback(e,o,n,a,i){var P;const{width:s,height:r}=e,c=e.getContext("2d");if(((P=this.heroField)==null?void 0:P.mask)!==o){const S=c.createImageData(s,r),U=o.getContext("2d").getImageData(0,0,s,r).data,D=new Float32Array(s*r*4),B=new Float32Array(s*r),Y=Math.max(0,Math.min(1,(.95-s/r)/.32)),Q=Array.from({length:s},(j,N)=>{const O=N/s;return{x:O,crest:.805-O*.655+Math.sin(O*5.1+.81)*.116,spread:.222+.05*Math.cos(O*7.1-.5)}});let ie=n.seed;for(let j=0;j<r;j++){const N=j/r;for(let O=0;O<s;O++){const{x:G,crest:Re,spread:me}=Q[O],H=(j*s+O)*4;ie=Math.imul(ie,1664525)+1013904223>>>0;const ee=(ie>>>24)/255,V=N-Re-Y*.12*Math.max(0,1-N*5)*(1-G),ce=.067*Math.sin(G*13+N*17+.81)+.035*Math.sin(G*23-N*11+2.11),Pe=Math.abs(V+ce*.64)-me+(ee-.5)*.019;D[H]=Pe,D[H+1]=ee;const Se=.5+.5*Math.sin((V+ce)*76+2.3*Math.sin(G*19-N*9));D[H+2]=Se**5;const te=Math.max(0,1-4.5*Math.abs(V+.031)),ne=Math.sin(G*16+N*22+2*Math.sin(G*8-N*13));D[H+3]=s*(.021*ne+ce*.42)*(.36+.7*te),B[H/4]=r*(.035*Math.sin(G*18-N*13+ne*.7)+.024*Math.sin(N*30+G*8))*(.35+.74*te),S.data[H+3]=255}}this.heroField={mask:o,image:S,glyphs:U,field:D,slip:B}}const{image:l,glyphs:p,field:d,slip:m}=this.heroField,f=Z(n.ink),u=Z(n.paper),b=a*a*(3-2*a),x=.95+.05*Math.sin(i*.92),v=b,E=255*u[0],M=255*u[1],w=255*u[2],y=255*(f[0]-u[0]),h=255*(f[1]-u[1]),k=255*(f[2]-u[2]),C=255*(.07+.027*b),R=l.data;for(let S=0;S<d.length;S+=4){const U=d[S+1],D=d[S]+(1-b)*.017+(U-.5)*(.009+b*.024),B=Math.max(0,Math.min(1,.61-15*D)),Y=d[S+2],Q=Math.max(0,1-8*Math.abs(D)),ie=Y*(.46*Q+.15*B)*x,j=B*(1-ie);let O=p[S+3]/255;if(v>.005){const V=S/4,ce=V%s,Pe=Math.floor(V/s),Se=.91+(U-.5)*Q*.87,te=ce+Math.round(d[S+3]*v*Se),ne=Pe+Math.round(m[V]*v);te>=0&&te<s&&ne>=0&&ne<r&&(O=p[(ne*s+te)*4+3]/255)}const G=Math.max(0,Y+U*.74-.54),Re=Q*G*(.24+b*.66),me=O*(1-Re),H=j*(1-me)+(1-B)*me,ee=(U-.5)*C*(1+Q*(.24+.34*b));R[S]=E+y*H+ee,R[S+1]=M+h*H+ee,R[S+2]=w+k*H+ee}c.putImageData(l,0,0)}drawFallback(e,o,n,a){const i=e.getContext("2d"),{width:s,height:r}=e,c=this.texturedMask??(this.texturedMask=document.createElement("canvas"));(c.width!==s||c.height!==r)&&(c.width=s,c.height=r);const l=c.getContext("2d");l.clearRect(0,0,s,r);const p=Math.max(2,Math.floor(r/260)),d=n.direction*Math.PI/180,m=Math.cos(d),f=Math.sin(d);for(let w=0;w<r;w+=p){const y=w/r,h=Math.sin(w*.91)*Math.sin(w*1.77+n.seed),k=Math.exp(-Math.pow((y-.34)*13,2))-.68*Math.exp(-Math.pow((y-.68)*12,2)),R=(n.material==="scanner"||n.material==="impression"?k*h*.065:h*.008)*n.warp/100*n.intensity/100,P=Math.min(p,r-w);l.drawImage(o,0,w,s,P,R*s*m,w+R*r*f,s,P)}l.globalCompositeOperation="source-in",l.fillStyle=n.ink,l.fillRect(0,0,s,r),l.globalCompositeOperation="destination-out";const u=Math.max(3,r/(165-n.raster*1.05));if(n.raster>0){l.fillStyle=`rgba(0,0,0,${Math.min(1,n.raster/44)*(.93+.07*Math.cos(a*.82)*n.amplitude/100)})`,l.beginPath();for(let w=0;w<r;w+=u)for(let y=Math.round(w/u)%2*u/2;y<s;y+=u)l.rect(y,w,u*.38,u*.57);l.fill()}let b=Math.floor(n.seed*139+1);const x=()=>(b=Math.imul(b,1664525)+1013904223>>>0,b/4294967296),v=(n.grain+n.erosion)/200,E=.16+v*.43+(1-n.density/100)*.23-n.contrast*.0014;l.fillStyle=`rgba(0,0,0,${Math.max(.05,E+.045*Math.sin(a)*n.amplitude/100)})`;const M=Math.floor(s*r*v*.021);for(let w=0;w<M;w++)l.fillRect(x()*s,x()*r,.5+x()*s*v*.007,.55+x()*1.5);if(l.globalCompositeOperation="source-over",i.clearRect(0,0,s,r),i.fillStyle=n.paper,i.fillRect(0,0,s,r),i.drawImage(c,0,0),n.material==="impression"){i.save(),i.beginPath();const w=h=>.805-h*.655+Math.sin(h*5.1+.81)*.116,y=h=>.19+n.density*48e-5+Math.cos(h*7.1-.5)*.05;for(let h=0;h<=160;h++){const k=h/160;i.lineTo(k*s,(w(k)-y(k)+(x()-.5)*.014)*r)}for(let h=160;h>=0;h--){const k=h/160;i.lineTo(k*s,(w(k)+y(k)+(x()-.5)*.014)*r)}i.closePath(),i.clip(),i.fillStyle=n.ink,i.fillRect(0,0,s,r),l.globalCompositeOperation="source-in",l.fillStyle=n.paper,l.fillRect(0,0,s,r),l.globalCompositeOperation="source-over",i.drawImage(c,0,0),i.restore()}}}const Ye=new Nt;function je(t,e,o){const n=Math.max(1,Math.round(e)),a=Math.max(1,Math.round(o));(t.width!==n||t.height!==a)&&(t.width=n,t.height=a)}const Ot=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uMask;
uniform vec2 uRes;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uTime;
uniform float uPull;
uniform int uMode;
uniform vec4 uStock;

float hash(vec2 p) {
  vec3 h = fract(vec3(p.xyx) * .1031);
  h += dot(h, h.yzx + 33.33);
  return fract((h.x + h.y) * h.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 w = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), w.x),
             mix(hash(i + vec2(0., 1.)), hash(i + 1.), w.x), w.y);
}

float mask(vec2 uv) {
  if (min(uv.x, uv.y) < 0. || max(uv.x, uv.y) > 1.) return 0.;
  return texture(uMask, uv).a;
}

float spread(vec2 uv, vec2 d) {
  return mask(uv) * .28 + (mask(uv + d * vec2(.93, .38))
    + mask(uv + d * vec2(-.93, -.38)) + mask(uv + d * vec2(-.38, .93))
    + mask(uv + d * vec2(.38, -.93))) * .18;
}

float whiteNoise(vec2 uv, vec2 p) {
  vec2 px = floor(gl_FragCoord.xy);
  float stock = hash(px + 539.);
  float paper = .018 + stock * .034 + noise(p * 21. + 13.) * .012;
  float letter = mask(uv);
  if (letter <= 0.) return paper;

  float exposure = noise(p * 6. + 5.) * .63 + noise(p * 24. - 19.) * .37;
  float frame = floor(uTime * 1000.);
  vec2 carrier = vec2(15.83, 87.37) * mod(frame, 4093.);
  float snow = hash(px + carrier + 8.19);
  float density = .58 - uStock.x * .56 + exposure * .26;
  float spark = smoothstep(density - .052, density + .052, snow);
  float silver = mix(.14 + stock * .12, .80 + stock * .19, mix(.58, spark, uStock.w));
  silver = mix(.62, silver, .30 + uStock.y * 1.4);
  return mix(paper, silver, letter);
}

mat2 screenRotation(float angle) {
  return mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
}

float rasterTone(vec2 p, vec2 unit) {
  vec2 uv = p * unit + .5;
  float pores = noise(p * 21. + 20.);
  float cloud = noise(p * vec2(5., 8.) + 17.) * .62 + noise(p * 12. - 7.) * .38;
  float pulse = sin(uTime * 1.07 + cloud * 6.4 + p.x * 4. - p.y * 3.);
  float breathing = noise(p * vec2(4., 7.) + vec2(.87, -.61)) + pulse * .13 * uStock.w;
  float rift = 1. - smoothstep(.02, .38, abs(uv.x - (.22 + uv.y * .57 + .11 * sin(uv.y * 7.))));
  float porosity = smoothstep(.25, .83, cloud * .68 + breathing * .32 + rift * .29);
  vec2 q = uv + unit * vec2(pores - .5, cloud - .5) * .024;
  float edge = spread(q, unit * (.009 + porosity * .047));
  float body = mix(mask(q), edge, .40 + porosity * .59);
  float plate = smoothstep(.29, .72, porosity * .62 + pores * .26 + rift * .18);
  return clamp(body * (1.14 - porosity * .43) + plate * (.08 + .32 * rift) - porosity * .12, 0., 1.);
}

float screenInk(vec2 p, vec2 unit, float frequency, float angle, float bias) {
  mat2 rotate = screenRotation(angle);
  vec2 grid = rotate * p * frequency;
  vec2 cell = floor(grid);
  vec2 jitter = vec2(hash(cell + 55.), hash(cell - 77.)) - .5;
  vec2 center = .5 + jitter * .19;
  vec2 sampleAt = transpose(rotate) * (cell + center) / frequency;
  float tone = rasterTone(sampleAt, unit);
  float pulse = sin(uTime * 1.18 + noise(sampleAt * 4. + 2.9) * 9. - sampleAt.y * 4.);
  float radius = sqrt(tone) * (.76 + pulse * .19 * uStock.w) + (hash(cell + 107.) - .5) * .099 + bias;
  vec2 mark = (fract(grid) - center) * vec2(.92, 1.04);
  float fuzz = hash(floor(gl_FragCoord.xy) + 71.) * .074 - .037;
  float aa = max(.031, frequency / min(uRes.x, uRes.y) * .73);
  return (1. - smoothstep(radius - aa, radius + aa, length(mark) + fuzz)) * smoothstep(.027, .11, tone);
}

float organicRaster(vec2 p) {
  vec2 unit = min(uRes.x, uRes.y) / uRes;
  float stone = noise(p * vec2(7.5, 6.) + 4.) * .65 + noise(p * 17. - 30.) * .35;
  float frequency = mix(.58, 1.42, uStock.z);
  float coarse = screenInk(p, unit, 58. * frequency, .49, -.115);
  float fine = screenInk(p, unit, 123. * frequency, -.23, -.15);
  float tone = rasterTone(p, unit);
  vec2 px = floor(gl_FragCoord.xy);
  float grain = hash(px + 16.);
  float bloom = sin(uTime * .96 + p.y * 7. + stone * 6.) * .055 * uStock.w;
  float dither = smoothstep(.52, .64, tone * .66 + grain * .52 + bloom);
  float printed = mix(coarse, fine, smoothstep(.36, .64, stone));
  printed = max(printed, dither * smoothstep(.52, .78, stone) * .95);
  printed = max(printed, smoothstep(.82, 1., tone) * (.82 + .18 * grain));
  return clamp(printed * mix(.75, 1., smoothstep(.09, .59, grain)) + grain * .032, 0., 1.);
}

float distortion(vec2 uv, vec2 p) {
  float strength = abs(uPull);
  float side = sign(uPull);
  float stock = noise(vec2(uv.x * 9. + 3.91, 4.81));
  float pivot = .47 + (stock - .5) * .23 + side * -.08;
  float distanceToPivot = max((uv.y - pivot) * side, 0.);
  float columns = .37 + .63 * smoothstep(.19, .74, stock + .20 * sin(uv.x * 18.));
  float bend = distanceToPivot * (1. - exp(-distanceToPivot * 9.));
  float amount = strength * columns;
  vec2 px = floor(gl_FragCoord.xy);
  float powder = hash(px - 101.);
  float dust = noise(p * vec2(114., 57.) + 23.);
  float grit = noise(p * 43. - 17.);
  float abrasion = smoothstep(.012, .35, bend) * amount * (.30 + uStock.z * 1.40);
  float filament = noise(vec2(p.x * 126., p.y * 24.) + 88.);
  vec2 q = uv;
  q.y -= side * bend * amount * .94;
  q.x += abrasion * (.061 * sin(uv.y * 5. + uv.x * 6.) + (dust - .5) * .033);
  q += vec2(powder - .5, dust - .5) * (.0012 + abrasion * .040);
  vec2 unit = min(uRes.x, uRes.y) / uRes;
  float body = spread(q, unit * (.0014 + abrasion * .031));
  vec2 shaving = vec2(unit.x * abrasion * (.012 + filament * .017), 0.);
  float thinned = min(body, min(mask(q + shaving), mask(q - shaving)));
  body = mix(body, thinned, smoothstep(.03, .41, abrasion) * .86);
  float fog = spread(q, unit * (.009 + abrasion * .083));
  float edge = max(fog - body * .85, 0.);
  float halo = edge * (.23 + abrasion * .83) * smoothstep(.18, .94, powder);
  float abrasionHoles = smoothstep(.41, .70, .58 * powder + .27 * filament + .15 * grit);
  float ink = body * (.98 - abrasionHoles * (.07 + abrasion * 1.03)) + halo;
  return clamp(ink + (.052 + edge * .33) * powder + dust * .035, 0., 1.);
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - .5) * uRes / min(uRes.x, uRes.y);
  vec3 color;
  if (uMode == 0) {
    color = mix(uPaper, uInk, whiteNoise(uv, p));
  } else if (uMode == 1) {
    float coverage = organicRaster(p);
    vec3 cyan = mix(uPaper, uInk, .48) + (vec3(.24, .58, .62) - mix(vec3(.063, .176, .204), vec3(.882, .953, .953), .48));
    color = mix(uPaper, clamp(cyan, 0., 1.), smoothstep(0., .54, coverage));
    color = mix(color, uInk, smoothstep(.48, 1., coverage));
  } else {
    color = mix(uPaper, uInk, distortion(uv, p));
  }
  fragColor = vec4(color, 1.);
}
`,ae=t=>Math.min(1,Math.max(0,t)),nt=t=>Z(t).map(e=>e*255),W=(t,e,o)=>{const n=ae((o-t)/(e-t));return n*n*(3-2*n)};function J(t,e){let o=Math.imul(t,1597334677)^Math.imul(e,3812015801);return o=Math.imul(o^o>>>16,2146121005),((o^o>>>15)>>>0)/4294967295}function oe(t,e){const o=Math.floor(t),n=Math.floor(e),a=W(0,1,t-o),i=W(0,1,e-n),s=J(o,n)*(1-a)+J(o+1,n)*a,r=J(o,n+1)*(1-a)+J(o+1,n+1)*a;return s*(1-i)+r*i}class qt{constructor(e,o,n,a){T(this,"context");T(this,"image");T(this,"type");T(this,"paper");T(this,"ink");T(this,"inkPixels",[]);T(this,"thresholds",[]);T(this,"tooth");T(this,"columns");T(this,"width");T(this,"height");T(this,"raster");this.context=e.getContext("2d"),this.width=e.width,this.height=e.height,this.image=this.context.createImageData(this.width,this.height),this.type=o.getContext("2d").getImageData(0,0,this.width,this.height).data,this.paper=nt(n.paper),this.ink=nt(n.ink),this.tooth=new Float32Array(this.width*this.height),this.columns=Array.from({length:this.width},(s,r)=>{const c=r/this.width,l=Math.sin(c*18.3)*.28+Math.cos(c*10.1+1.4)*.22;return{pivot:.47+l*.23,tension:.68+l*.27}});let i=997;for(let s=0;s<this.tooth.length;s++){if(i=Math.imul(i,1664525)+1013904223>>>0,this.tooth[s]=(i>>>24)/255,this.image.data[s*4+3]=255,a==="noise"&&this.type[s*4+3]>0){this.inkPixels.push(s);const r=Math.floor(s/this.width),c=s%this.width;this.thresholds.push(.4+.16*Math.sin(c*13.7/this.width+r*.025)*Math.cos(r*.015-c*.008))}this.tint(s,a==="noise"?.016+this.tooth[s]*.047:this.tooth[s]*.033)}a==="raster"&&this.prepareRasterGrain()}tint(e,o){const n=e*4,{data:a}=this.image;a[n]=this.paper[0]+(this.ink[0]-this.paper[0])*o,a[n+1]=this.paper[1]+(this.ink[1]-this.paper[1])*o,a[n+2]=this.paper[2]+(this.ink[2]-this.paper[2])*o}alpha(e,o){return e<0||e>=this.width||o<0||o>=this.height?0:this.type[(o*this.width+e)*4+3]/255}drawNoise(e,o){let n=Math.floor(o*1e3)^8220255;const a=(50-e.density)*.006,i=e.amplitude/100,s=.26+e.grain*.0148;for(let r=0;r<this.inkPixels.length;r++){const c=this.inkPixels[r];n=Math.imul(n,1664525)+1013904223>>>0;const l=(n>>>24)/255,p=.58+(ae((l-this.thresholds[r]-a)*12+.5)-.58)*i,d=this.tooth[c],m=this.type[c*4+3]/255,f=.016+d*.047;this.tint(c,f*(1-m)+m*(.62+(.16+d*.13+p*.64-.62)*s))}this.context.putImageData(this.image,0,0)}drawDistortion(e,o){const{width:n,height:a,tooth:i,columns:s}=this,r=Math.sign(o),c=Math.abs(o),l=Math.min(n,a),p=.3+e.erosion*.014;for(let d=0;d<a;d++){const m=d/a;for(let f=0;f<n;f++){const u=d*n+f,b=s[f],x=Math.max(0,(m-b.pivot+r*.08)*r),v=x*(1-Math.exp(-x*9)),E=c*b.tension,M=i[u],w=ae((v-.013)*3.2)*E*p,y=w*l,h=Math.round(d-r*v*E*a*.96+(M-.5)*y*.017),k=Math.round(f+y*(.057*Math.sin(m*5+f/n*6)+(M-.5)*.033)),C=Math.round(y*.032),R=Math.round(y*.028),P=this.alpha(k,h),S=(this.alpha(k-C,h-C)+this.alpha(k+C,h+C))*.5,U=Math.min(P,this.alpha(k-R,h),this.alpha(k+R,h)),D=ae(w*1.62),B=(P*(1-D)+U*D)*(1-w*M*.84);this.tint(u,ae(B*(.95+M*.05)+Math.max(0,S-U*.6)*M*w+M*.046))}}this.context.putImageData(this.image,0,0)}rasterField(e,o){const n=Math.min(this.width,this.height),a=(e-this.width*.5)/n,i=(o-this.height*.5)/n,s=e/this.width,r=o/this.height,c=oe(a*21+20,i*21+20),l=oe(a*5+17,i*8+17)*.62+oe(a*12-7,i*12-7)*.38,p=oe(a*4+.87,i*7-.61),d=1-W(.02,.38,Math.abs(s-(.22+r*.57+.11*Math.sin(r*7)))),m=W(.25,.83,l*.68+p*.32+d*.29),f=Math.round(e+n*(c-.5)*.024),u=Math.round(o+n*(l-.5)*.024),b=(.009+m*.047)*n,x=Math.round(b*.93),v=Math.round(b*.38),E=this.alpha(f,u),M=E*.28+.18*(this.alpha(f+x,u+v)+this.alpha(f-x,u-v)+this.alpha(f-v,u+x)+this.alpha(f+v,u-x)),w=.4+m*.59,y=E*(1-w)+M*w,h=W(.29,.72,m*.62+c*.26+d*.18),k=ae(y*(1.14-m*.43)+h*(.08+.32*d)-m*.12),C=oe(a*7.5+4,i*6+4)*.65+oe(a*17-30,i*17-30)*.35;return{tone:k,stone:C}}prepareRasterGrain(){for(let o=0;o<this.height;o+=4)for(let n=0;n<this.width;n+=4){const{tone:a,stone:i}=this.rasterField(n+2,o+2),s=W(.45,.74,i);if(!(a<.09||s<.02))for(let r=o;r<Math.min(o+4,this.height);r++)for(let c=n;c<Math.min(n+4,this.width);c++){const l=r*this.width+c,p=this.tooth[l],d=W(.52,.66,a*.66+p*.52);this.tint(l,p*.032+d*s*.9)}}}drawRaster(e,o){var p;const{context:n,width:a,height:i}=this;if(n.putImageData(this.image,0,0),((p=this.raster)==null?void 0:p.frequency)!==e.raster){const d=.58+e.raster*.0084,m=Math.min(a,i),f=[];for(const[u,b,x]of[[58,.49,-.115],[123,-.23,-.15]]){const v=m/(u*d),E=Math.ceil(Math.hypot(a,i)*.5/v),M=Math.cos(b),w=Math.sin(b);for(let y=-E;y<=E;y++)for(let h=-E;h<=E;h++){const k=(h+.5+(J(h+55,y+55)-.5)*.19)*v,C=(y+.5+(J(h-77,y-77)-.5)*.19)*v,R=a*.5+k*M+C*w,P=i*.5-k*w+C*M;if(R<-v||R>a+v||P<-v||P>i+v)continue;const{tone:S,stone:U}=this.rasterField(R,P),D=W(.36,.64,U),B=u===58?1-D:D,Y=v*(.76*Math.sqrt(S)+x+(J(h+107,y+107)-.5)*.099);S<.05||B<.09||Y<=.12||f.push({x:R,y:P,tone:S*(.62+.38*B),radius:Y*(.67+.33*B),phase:U*9-P/m*4})}}this.raster={frequency:e.raster,dots:f}}const s=e.amplitude/100,r=this.paper.map((d,m)=>Math.round(d+(this.ink[m]-d)*.48+[-54,6,8][m])),c=new Path2D,l=new Path2D;for(const d of this.raster.dots){const m=Math.sin(o*1.16+d.phase)*s,f=d.radius*(1+m*.26);if(f<.2)continue;const u=d.tone+m*.06>.34?l:c;u.moveTo(d.x+f,d.y),u.arc(d.x,d.y,f,0,Math.PI*2)}n.fillStyle=`rgb(${r.join(" ")})`,n.fill(c),n.fillStyle=e.ink,n.fill(l)}draw(e,o,n,a){e==="noise"?this.drawNoise(o,n):e==="distortion"?this.drawDistortion(o,a):this.drawRaster(o,n)}}const zt={noise:0,raster:1,distortion:2},Gt=["uMask","uRes","uInk","uPaper","uTime","uPull","uMode","uStock"];function Ht(t){const e=t.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)return null;const o=we(e,e.VERTEX_SHADER,pt),n=we(e,e.FRAGMENT_SHADER,Ot),a=e.createProgram();if(e.attachShader(a,o),e.attachShader(a,n),e.linkProgram(a),e.deleteShader(o),e.deleteShader(n),!e.getProgramParameter(a,e.LINK_STATUS))throw Error(e.getProgramInfoLog(a)??"Exhibit shader linking failed");const i=Object.fromEntries(Gt.map(r=>[r,e.getUniformLocation(a,r)])),s=e.createVertexArray();return e.bindVertexArray(s),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.useProgram(a),e.uniform1i(i.uMask,0),{gl:e,uniforms:i}}let z,Be=null;const ot=new WeakMap;let Ne=new WeakMap;function at(){if(z)try{Be=Ht(z)}catch(t){console.warn("Using the Canvas 2D exhibit renderer.",t)}}function Xt(){return z||(z=document.createElement("canvas"),z.addEventListener("webglcontextlost",t=>{t.preventDefault(),Be=null,Ne=new WeakMap}),z.addEventListener("webglcontextrestored",at),at()),Be}function mt(t,e,o,n,a,i){const s=Xt(),r=t.getContext("2d");if(!s||s.gl.isContextLost()){let u=ot.get(t);const b=n.ink+n.paper;((u==null?void 0:u.mask)!==e||u.colors!==b)&&(u={mask:e,colors:b,renderer:new qt(t,e,n,o)},ot.set(t,u)),u.renderer.draw(o,n,a,i);return}const{gl:c,uniforms:l}=s,{width:p,height:d}=t;(z.width!==p||z.height!==d)&&(z.width=p,z.height=d),c.viewport(0,0,p,d);const m=Ne.get(t),f=(m==null?void 0:m.texture)??c.createTexture();c.bindTexture(c.TEXTURE_2D,f),(m==null?void 0:m.mask)!==e&&(c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_S,c.CLAMP_TO_EDGE),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_T,c.CLAMP_TO_EDGE),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,e),Ne.set(t,{texture:f,mask:e})),c.uniform2f(l.uRes,p,d),c.uniform3f(l.uInk,...Z(n.ink)),c.uniform3f(l.uPaper,...Z(n.paper)),c.uniform1f(l.uTime,a),c.uniform1f(l.uPull,i),c.uniform1i(l.uMode,zt[o]),c.uniform4f(l.uStock,n.density/100,n.grain/100,(o==="distortion"?n.erosion:n.raster)/100,n.amplitude/100),c.drawArrays(c.TRIANGLE_STRIP,0,4),r.drawImage(z,0,0)}const se=document.createElement("canvas");se.width=se.height=193;const gt=se.getContext("2d"),Oe=gt.createImageData(se.width,se.height);let Ae=41;for(let t=0;t<Oe.data.length;t+=4){Ae=Math.imul(Ae,1664525)+1013904223>>>0;const e=Ae>>>24;Oe.data.set([e,e,e,255],t)}gt.putImageData(Oe,0,0);class vt{constructor(e,o,n=$e(e,"engraved",o)){T(this,"lines",[]);T(this,"steps");T(this,"shortEdge");T(this,"obstacle");T(this,"shifted");T(this,"tooth");const{width:a,height:i}=e,r=n.getContext("2d").getImageData(0,0,a,i).data,c=document.createElement("canvas");c.width=a,c.height=i,this.shortEdge=Math.min(a,i);const l=c.getContext("2d");l.filter=`blur(${Math.max(3,this.shortEdge*.023)}px)`,l.drawImage(n,0,0);const p=l.getImageData(0,0,a,i).data,d=(f,u,b)=>{const x=Math.min(a-1,Math.max(0,Math.round(u))),v=Math.min(i-1,Math.max(0,Math.round(b)));return f[(v*a+x)*4+3]/255};this.tooth=e.getContext("2d").createPattern(se,"repeat"),this.steps=Math.max(2,Math.ceil(i/3.2)),this.obstacle=new Float32Array(this.steps+1),this.shifted=new Float32Array(this.steps+1);const m=Math.max(2.2,this.shortEdge/(69+o.density*.92));for(let f=-this.shortEdge*.16;f<a+this.shortEdge*.16;f+=m){const u=new Float32Array(this.steps+1),b=new Float32Array(this.steps+1),x=f/a;for(let v=0;v<=this.steps;v++){const E=v/this.steps,M=E*i,w=Math.sin(E*7.8+x*5.2)+.47*Math.sin(E*15.4-x*13),y=Math.exp(-Math.pow((x-.58+(E-.5)*.32)*2.65,2)),h=f+this.shortEdge*y*(.058*w+.027*Math.sin(E*19-x*2)),k=d(p,h,M),C=d(p,h+m*1.9,M)-d(p,h-m*1.9,M),R=d(r,h,M),P=Math.sin(f*13.19+M*62.27)*Math.sin(f*1.91-M*8.13);u[v]=h+m*(1.45*k+.76*C+P*.08),b[v]=m*(.062+.035*(1+Math.sin(x*23+E*13))+.29*k+.29*R+P*.034)}this.lines.push({centers:u,widths:b})}}draw(e,o,n,a,i){const s=e.getContext("2d"),{width:r,height:c}=e,l=c/this.steps,p=n*r,d=a*c,m=this.shortEdge*.135,f=.62+o.intensity/100*.79,u=Math.min(this.steps-1,Math.floor(a*this.steps)),b=a*this.steps-u;s.fillStyle=o.paper,s.fillRect(0,0,r,c),s.fillStyle=o.ink,s.beginPath();for(let x=0;x<=this.steps;x++){const v=(x*l-d)/m;this.obstacle[x]=Math.exp(-v*v*1.7)*m*i}for(const{centers:x,widths:v}of this.lines){const E=x[u]+(x[u+1]-x[u])*b-p,M=Math.abs(E)/m,y=E/Math.hypot(E,m*.13)*Math.exp(-M*M*.84)*.83;for(let h=0;h<=this.steps;h++)this.shifted[h]=x[h]+this.obstacle[h]*y;s.moveTo(this.shifted[0]-v[0]*.5*f,0);for(let h=1;h<=this.steps;h++)s.lineTo(this.shifted[h]-v[h]*.5*f,h*l);for(let h=this.steps;h>=0;h--)s.lineTo(this.shifted[h]+v[h]*.5*f,h*l);s.closePath()}s.fill(),this.tooth&&(s.save(),s.globalCompositeOperation="soft-light",s.globalAlpha=o.grain*.0092,s.fillStyle=this.tooth,s.fillRect(0,0,r,c),s.restore())}}const A=t=>document.querySelector(t),X=matchMedia("(prefers-reduced-motion: reduce)");if(!CSS.supports("height: 100dvh")){const t=()=>document.documentElement.style.setProperty("--screen-height",`${innerHeight}px`);window.addEventListener("resize",t,{passive:!0}),t()}let g={...dt,paused:X.matches},xt={...dt},re=0,be=!0;const qe=5.8;let le=0,yt=0,wt=!1,L=!0;const Ce=A(".masthead"),$=A("#hero-visual"),bt=A("#hero-type"),_=A("#editor-canvas"),Wt=A("#canvas-frame"),xe=A("#lab"),de=A("#preset"),ze=A("#format"),F=A("#status"),Mt=A("#motion-toggle"),q=Array.from(document.querySelectorAll('[role="tab"]')),$t=()=>({x:.5,y:.5,strength:0}),I={x:0,y:0,active:!1},he=(t,e=0,o=1)=>Math.min(o,Math.max(e,t));let kt=!1,Ie,ye=!1;window.addEventListener("pointermove",t=>{if(t.pointerType==="touch"){I.active=!1;return}I.x=t.clientX,I.y=t.clientY,I.active=!0},{passive:!0});window.addEventListener("pointerout",t=>{t.relatedTarget||(I.active=!1)});window.addEventListener("pointercancel",()=>{I.active=!1});window.addEventListener("blur",()=>{I.active=!1});const fe=new Set,Ve=new IntersectionObserver(t=>t.forEach(e=>{e.isIntersecting?fe.add(e.target):fe.delete(e.target)}));Ve.observe($);Ve.observe(_);const Et=matchMedia("(pointer: coarse)"),Ke=()=>Et.matches?1:1.5;let Tt=-1/0;window.addEventListener("scroll",()=>{Tt=performance.now()},{passive:!0});function Ze(t,e){let o=0,n=0;const a=()=>{performance.now()-Tt<120?n=window.setTimeout(a,120):e()};new ResizeObserver(()=>{window.clearTimeout(n);const i=t.clientWidth;!Et.matches||i!==o?e():n=window.setTimeout(a,160),o=i}).observe(t)}let st=0;function Rt(t){const e=Math.min(t-st,80)/1e3;if(st=t,!document.hidden&&wt){if(fe.has($)&&(be||!X.matches)){const n=Math.min(1,le/qe),a=X.matches?1:n*(.74+.26*n);Ye.draw(bt,_t,X.matches?0:Math.max(0,le-qe),!0,a),$.classList.add("is-rendered"),be=!1,X.matches||(le+=e)}for(const n of ke)fe.has(n.frame)&&Kt(n,n.exhibit,e);const o=!g.paused&&g.speed>0&&g.amplitude>0;(ye||fe.has(_)&&(L||o))&&(!g.paused&&g.amplitude>0&&(re+=e*g.speed/28),Pt())}requestAnimationFrame(Rt)}function Pt(){St(_,g,re);const t=g.text.trim()?`Type composition: ${g.text.replace(/\s+/g," ").trim()}`:"Empty type composition";_.getAttribute("aria-label")!==t&&_.setAttribute("aria-label",t),L=!1}function St(t,e,o){const n=e.material;if(!We(n)){Ye.draw(t,e,o);return}const a=JSON.stringify([t.width,t.height,n,e.text,e.font,e.size,e.stretch,e.tracking,e.leading,n==="engraved"?e.density:null,yt]);let i=rt.get(t);if((i==null?void 0:i.key)!==a){const s=$e(t,n,e);i={key:a,mask:s},rt.set(t,i)}if(n==="engraved"){const s=e.amplitude/100,r=he(e.positionX/100+Math.sin(o*.82)*s*.18),c=he(e.positionY/100+Math.sin(o*.67)*s*.16);i.engraving??(i.engraving=new vt(t,e,i.mask)),i.engraving.draw(t,e,r,c,e.warp/100)}else{const s=he(e.pull/100+Math.sin(o*1.06)*e.amplitude/125,-1,1);mt(t,i.mask,n,e,o,s)}}const rt=new WeakMap;function Yt(){const t=Math.min(devicePixelRatio,Ke(),1510/Math.max($.clientWidth,1),1430/Math.max($.clientHeight,1));je(bt,$.clientWidth*t,$.clientHeight*t),be=!0}function jt(){const t=Math.min(devicePixelRatio,Ke(),1200/Math.max(_.clientWidth,1));je(_,_.clientWidth*t,_.clientHeight*t),L=!0}Ze($,Yt);Ze(_,jt);X.addEventListener("change",()=>{X.matches&&(g.paused=!0);for(const t of ke)t.dirty=!0;L=!0,be=!0,X.matches&&(le=Math.max(qe,le)),pe()});function Vt(t){return!t.metaKey&&!t.ctrlKey&&!t.shiftKey&&!t.altKey}const Je=["distortion","noise","raster","engraved"];function Kt(t,e,o){const{canvas:n,settings:a,pointer:i,obstacle:s}=t,r=X.matches;if(e==="engraved"||e==="distortion"){const c=t.frame.getBoundingClientRect(),l=I.active&&I.x>=c.left&&I.x<c.right&&I.y>=c.top&&I.y<c.bottom;i.strength=l&&!r?1:0,i.strength&&(i.x=he((I.x-c.left)/c.width),i.y=he(e==="distortion"?I.y/innerHeight:(I.y-c.top)/c.height))}if(e==="engraved"){const c=r?0:i.strength,l=1-Math.exp(-o*13),p=Math.hypot(s.x-i.x,s.y-i.y)<8e-4;if(!t.dirty&&s.force===c&&(c===0||p))return;s.force===0&&c>0&&(s.x=i.x,s.y=i.y),s.x+=(i.x-s.x)*l,s.y+=(i.y-s.y)*l;const d=c-s.force;s.force=r||Math.abs(d)<.008?c:s.force+d*l,t.engraving??(t.engraving=new vt(n,a)),t.engraving.draw(n,a,s.x,s.y,s.force)}else{if(e==="distortion"){const c=t.frame.getBoundingClientRect(),l=c.top+c.height*.5,p=Math.max(-1,Math.min(1,2*l/innerHeight-1)),d=Math.sign(p)*Math.pow(Math.abs(p),1.18),m=i.y*2-1,f=i.strength*Math.sign(m)*Math.pow(Math.abs(m),1.58),u=r?0:d*.88+f*.3*(1-.65*Math.abs(d));if(!t.dirty&&Math.abs(t.pull-u)<.001)return;t.pull=r||Math.abs(t.pull-u)<.003?u:t.pull+(u-t.pull)*(1-Math.exp(-o*10))}else{if(r&&!t.dirty)return;r||(t.phase+=o*a.speed/28)}t.mask??(t.mask=$e(n,e,a)),mt(n,t.mask,e,a,r?0:t.phase,t.pull)}t.dirty=!1}const ke=[],Zt=A("#plates");function Jt(t){const e=Math.min(devicePixelRatio,Ke(),1280/Math.max(t.frame.clientWidth,1),900/Math.max(t.frame.clientHeight,1));je(t.canvas,t.frame.clientWidth*e,t.frame.clientHeight*e),t.mask=void 0,t.engraving=void 0,t.dirty=!0}Je.forEach(t=>{const e=Me[t],o={title:e.label,description:e.description,settings:Xe(t),exhibit:t},n=document.createElement("section");n.className="plate",n.dataset.exhibit=o.exhibit,n.style.setProperty("--plate",o.settings.paper);const a=document.createElement("div");a.className="plate-frame";const i=document.createElement("canvas");i.setAttribute("role","img"),i.setAttribute("aria-label",`${o.title}: ${o.settings.text.replace(`
`," ")}`);const s=document.createElement("div");s.className="plate-copy";const r=document.createElement("div"),c=document.createElement("h2");c.textContent=o.title;const l=document.createElement("p");l.textContent=o.description,r.append(c,l);const p=document.createElement("a");p.href="#lab",p.textContent="Open in the playground",p.setAttribute("aria-label","Edit "+o.title+" in the playground"),p.addEventListener("click",m=>{Vt(m)&&It(o.settings,o.title)}),s.append(r,p),a.append(i,s),n.append(a),Zt.append(n);const d={frame:a,canvas:i,settings:o.settings,exhibit:o.exhibit,pointer:$t(),phase:0,dirty:!0,obstacle:{x:.5,y:.5,force:0},pull:0};ke.push(d),Ve.observe(a),Ze(a,()=>Jt(d))});const Ee=document.createElement("optgroup");Ee.label="Press";Ee.append(new Option("Impression","impression"));ue.forEach(t=>Ee.append(new Option(t.label,t.id)));const Qe=document.createElement("optgroup");Qe.label="Exhibition";Je.forEach(t=>Qe.append(new Option(Me[t].label,t)));de.append(Ee,Qe);const it={type:[["size","Scale",34,120,"%"],["tracking","Tracking",-24,21],["leading","Leading",65,145,"%"]],geometry:[["stretch","Width",36,155,"%"],["warp","Displacement",0,100,"%"],["direction","Direction",-180,180,"°"],["intensity","Intensity",0,100,"%"]],material:[["grain","Grain",0,100,"%"],["erosion","Edge erosion",0,100,"%"],["density","Ink density",0,100,"%"],["raster","Halftone",0,100,"%"],["contrast","Contrast",0,100,"%"]],motion:[["speed","Speed",0,100,"%"],["amplitude","Amplitude",0,100,"%"]]},Qt={noise:{geometry:[],material:[["density","Signal density",0,100,"%"],["grain","Grain contrast",0,100,"%"]],motion:[["speed","Speed",0,100,"%"],["amplitude","Interference",0,100,"%"]]},raster:{geometry:[],material:[["raster","Screen frequency",0,100,"%"]],motion:[["speed","Speed",0,100,"%"],["amplitude","Dot expansion",0,100,"%"]]},engraved:{geometry:[["positionX","Pressure X",0,100,"%"],["positionY","Pressure Y",0,100,"%"],["warp","Line pressure",0,100,"%"]],material:[["density","Line count",0,100,"%"],["intensity","Line thickness",0,100,"%"],["grain","Grain",0,100,"%"]],motion:[["speed","Speed",0,100,"%"],["amplitude","Pressure travel",0,100,"%"]]},distortion:{geometry:[["pull","Vertical pull",-100,100,"%"]],material:[["erosion","Edge erosion",0,100,"%"]],motion:[["speed","Speed",0,100,"%"],["amplitude","Pull variation",0,100,"%"]]}};function en(t){if(!We(g.material)||t==="type")return it[t];const e=Qt[g.material][t];return t==="geometry"?[it.geometry[0],...e]:e}function Le(t,e){const o=document.createElement("label");o.className="control-field";const n=document.createElement("span");return n.textContent=t,o.append(n,e),o}function tn([t,e,o,n,a=""]){const i=document.createElement("div");i.className="range-group";const s=document.createElement("label");s.className="range-title",s.htmlFor=`control-${t}`,s.textContent=e;const r=document.createElement("output");r.htmlFor=s.htmlFor;const c=document.createElement("input");c.id=s.htmlFor,c.dataset.control=t,c.type="range",c.min=String(o),c.max=String(n);function l(){c.value=String(g[t]),r.textContent=`${g[t]}${a}`,c.style.setProperty("--progress",`${(g[t]-o)/(n-o)*100}%`)}return c.addEventListener("input",()=>{g[t]=Number(c.value),l(),L=!0}),l(),i.append(s,r,c),i}function et(){const t=q.find(n=>n.getAttribute("aria-selected")==="true"),e=t.id.replace("tab-",""),o=A(`#panel-${e}`);for(const n of q){const a=document.getElementById(n.getAttribute("aria-controls"));a.hidden=n!==t}if(o.replaceChildren(),e==="type"){const n=document.createElement("textarea");n.maxLength=180,n.rows=3,n.value=g.text,n.spellcheck=!1,n.placeholder="Type something…",n.addEventListener("input",()=>{g.text=n.value,L=!0});const a=document.createElement("select");for(const r of Ge)a.add(new Option(r,r));kt&&a.add(new Option("Custom","Custom")),a.value=g.font,a.addEventListener("change",()=>{g.font=a.value,L=!0});const i=document.createElement("input");i.type="file",i.accept=".woff,.woff2,.ttf,.otf",i.hidden=!0;const s=document.createElement("button");s.type="button",s.className="text-button",s.textContent="Load typeface",s.addEventListener("click",()=>i.click()),i.addEventListener("change",()=>{var c;const r=(c=i.files)==null?void 0:c[0];r&&nn(r)}),o.append(Le("Text",n),Le("Typeface",a),s,i)}if(e==="material"){const n=document.createElement("div");n.className="color-controls";for(const[a,i]of[["ink","Ink"],["paper","Paper"]]){const s=document.createElement("input");s.type="color",s.value=g[a],s.addEventListener("input",()=>{g[a]=s.value,Ct(),L=!0}),n.append(Le(i,s))}o.append(n)}o.append(...en(e).map(tn))}function ct(t,e=!1){q.forEach(o=>{o.setAttribute("aria-selected",String(o===t)),o.tabIndex=o===t?0:-1}),et(),e&&t.focus()}q.forEach((t,e)=>{t.addEventListener("click",()=>ct(t)),t.addEventListener("keydown",o=>{const n={ArrowRight:q[(e+1)%q.length],ArrowLeft:q[(e+q.length-1)%q.length],Home:q[0],End:q[q.length-1]}[o.key];n&&(o.preventDefault(),ct(n,!0))})});function pe(){Mt.setAttribute("aria-pressed",String(g.paused)),A("#motion-label").textContent=g.paused?"Play motion":"Pause motion"}function At(){const[t,e]=lt[g.frame];Wt.style.setProperty("--ratio",String(t/e)),ze.value=g.frame,A("#resolution").textContent=`${t} × ${e} PX`,L=!0}function Ct(){const t=[1,3,5].reduce((e,o,n)=>{const a=parseInt(g.paper.slice(o,o+2),16)/255,i=a<=.04045?a/12.92:Math.pow((a+.055)/1.055,2.4);return e+i*[.2126,.7152,.0722][n]},0);xe.style.setProperty("--press-paper",g.paper),xe.style.setProperty("--press-text",t>.18?"#141915":"#f8f2e4"),xe.dataset.tone=t>.18?"light":"dark"}function Te(t){de.value=g.material,xe.dataset.material=g.material,Ct(),At(),pe(),et(),F.textContent=t,L=!0}function It(t,e){xt={...t},g={...t,paused:g.paused},re=0,Te(`${e} loaded.`)}de.addEventListener("change",()=>{const t=de.value,{text:e,frame:o,font:n}=g,a={...Xe(t),text:e,frame:o};n==="Custom"&&(a.font=n),It(a,de.selectedOptions[0].text)});ze.addEventListener("change",()=>{g.frame=ze.value,At()});Mt.addEventListener("click",()=>{g.paused=!g.paused,pe(),L=!0});A("#reset").addEventListener("click",()=>{g={...xt,paused:g.paused},re=0,Te("Original settings restored.")});A("#randomize").addEventListener("click",()=>{const t=i=>i[Math.floor(Math.random()*i.length)],e=(i,s)=>Math.round(i+Math.random()*(s-i)),o=["impression",...ue.map(i=>i.id),...Je],n=Xe(t(o.filter(i=>i!==g.material))),a=t([["#e7e4d4","#16392f"],["#292b24","#d2d3bb"],["#c5edcd","#16251f"],["#dcd7ad","#30302a"],["#183b31","#bdd4b7"]]);g={...n,text:g.text,frame:g.frame,paused:g.paused,font:t(Ge),layout:t(["stack","offset","diagonal"]),ink:a[0],paper:a[1],seed:e(1,200),warp:e(27,85),grain:e(37,83),erosion:e(12,72),tracking:e(-13,7),direction:e(-34,34),size:e(83,106)},re=0,Te("New composition generated.")});const ge=A("#export");ge.addEventListener("click",()=>{const t=document.createElement("canvas"),[e,o]=lt[g.frame],n=Math.min(1,Ye.limit()/Math.max(e,o));t.width=Math.max(1,Math.round(e*n)),t.height=Math.max(1,Math.round(o*n)),ge.disabled=!0;const a=`bad-signal-${g.material}-${g.frame}.png`;try{St(t,g,re),t.toBlob(i=>{if(ge.disabled=!1,!i){F.textContent="The PNG could not be created. Try again.";return}const s=URL.createObjectURL(i),r=document.createElement("a");r.href=s,r.download=a,r.click(),setTimeout(()=>URL.revokeObjectURL(s),1e4),F.textContent="PNG exported."},"image/png")}catch{ge.disabled=!1,F.textContent="The PNG could not be created. Try again."}});function Lt(){const t=Ce.getBoundingClientRect().height+12,e=["#about","#lab","#plates"].find(n=>{const a=A(n).getBoundingClientRect();return a.top<=t&&a.bottom>t}),o=e==="#lab"||e==="#about";Ce.classList.toggle("has-surface",o);for(const n of Ce.querySelectorAll(".site-nav a, .top-link"))n.hash===e?n.setAttribute("aria-current","location"):n.removeAttribute("aria-current")}let De=0;const tt=()=>{De||(De=requestAnimationFrame(()=>{De=0,Lt()}))};window.addEventListener("scroll",tt,{passive:!0});window.addEventListener("resize",tt,{passive:!0});window.addEventListener("hashchange",tt);Lt();Te("");requestAnimationFrame(Rt);async function nn(t){try{const e=new FontFace("Bad Signal Custom",await t.arrayBuffer());await e.load(),Ie&&document.fonts.delete(Ie),document.fonts.add(e),Ie=e,yt+=1,Bt(_),kt=!0,g.font="Custom",L=!0,et(),F.textContent="Typeface loaded."}catch{F.textContent="The typeface could not be loaded. Use a woff, woff2, ttf or otf file."}}const Fe=A("#export-motion");Fe.addEventListener("click",()=>{if(typeof MediaRecorder>"u"||typeof _.captureStream!="function"){F.textContent="This browser cannot record motion. PNG export still works.";return}const t=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm","video/mp4"].find(r=>MediaRecorder.isTypeSupported(r));if(!t||ye){t||(F.textContent="This browser cannot record motion. PNG export still works.");return}let e,o;try{e=_.captureStream(),o=new MediaRecorder(e,{mimeType:t})}catch{e==null||e.getTracks().forEach(r=>r.stop()),F.textContent="Motion recording could not start.";return}const n=g.paused;g.paused=!1,ye=!0,pe(),L=!0;const a=`bad-signal-${g.material}.${t.startsWith("video/mp4")?"mp4":"webm"}`,i=[];o.ondataavailable=r=>{r.data.size&&i.push(r.data)},o.onstop=()=>{const r=new Blob(i,{type:t});if(!r.size){s(),F.textContent="No video was recorded. Try again.";return}const c=URL.createObjectURL(r),l=document.createElement("a");l.href=c,l.download=a,l.click(),setTimeout(()=>URL.revokeObjectURL(c),1e4),s(),F.textContent="Motion exported."},Fe.disabled=!0,F.textContent="Recording video…";const s=()=>{e==null||e.getTracks().forEach(r=>r.stop()),g.paused=n,ye=!1,Fe.disabled=!1,pe(),L=!0};o.onerror=()=>{o.onstop=null,s(),F.textContent="Motion recording could not finish."};try{Pt(),o.start(),window.setTimeout(()=>{o.state==="recording"&&o.stop()},2400)}catch{s(),F.textContent="Motion recording could not start."}});Promise.allSettled(Ge.map(t=>document.fonts.load(`${_e[t].weight} 200px "${_e[t].family}"`,"BAD SIGNAL АБВГД"))).then(()=>{wt=!0,L=!0;for(const t of ke)t.dirty=!0});
