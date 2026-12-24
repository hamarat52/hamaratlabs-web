"use strict";(()=>{var Re={square:[["@"],["oo","oo"],["xox","o@o","xox"],["xoox","o@@o","o@@o","xoox"],["xooox","oo@oo","o@@@o","oo@oo","xooox"],["xox","o@o","xox"],["xoox","o@@o","o@@o","xoox"],["xooox","oo@oo","o@@@o","oo@oo","xooox"]],round:[["@"],[".x.","x@x",".x."],[".xx.","x@@x","x@@x",".xx."],[".xxx.","xo@ox","x@@@x","xo@ox",".xxx."],["..xxx..",".xooox.","xoo@oox","xo@@@ox","xoo@oox",".xooox.","..xxx.."],[".xx.","x@@x","x@@x",".xx."],[".xxx.","xo@ox","x@@@x","xo@ox",".xxx."],["..xxx..",".xooox.","xoo@oox","xo@@@ox","xoo@oox",".xooox.","..xxx.."]],snowflake:[["@"],[".x.","x@x",".x."],["..x..","x.o.x",".o@o.","x.o.x","..x.."],["...x...",".x.o.x.","..ooo..","xoo@oox","..ooo..",".x.o.x.","...x..."],["....x....",".x..o..x.","..o.o.o..","...ooo...","xooo@ooox","...ooo...","..o.o.o..",".x..o..x.","....x...."],["x...x",".o.o.","..@..",".o.o.","x...x"],["x..x..x",".o.o.o.","..ooo..","xoo@oox","..ooo..",".o.o.o.","x..x..x"],["x...x...x",".o..o..o.","..o.o.o..","...ooo...","xooo@ooox","...ooo...","..o.o.o..",".o..o..o.","x...x...x"]]},se=["square","round","snowflake"],O=9,Z=5,ee=8,pe=4e3,De=[.46,.27,.15,.08,.04],Te=[16,24,34,48,66],Pe=[.42,.58,.76,.92,1],Ue=1.4,Q=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Ce=`#version 300 es
in vec2 aCorner;
in vec4 aFlake;
uniform vec2 uGrid;
uniform vec4 uSizes;
uniform float uLargest;
flat out ivec2 vOrigin;
flat out ivec2 vCell;
flat out int vSize;
flat out float vLight;
void main() {
  int index = int(aFlake.z + 0.5);
  int slot = index % ${ee};
  int variant = index / ${ee};
  int level = slot < ${Z} ? slot : slot - 3;
  float size = level == 0 ? 1.0 : (level == 1 ? uSizes.x : (level == 2 ? uSizes.y : (level == 3 ? uSizes.z : uLargest)));
  vec2 origin = floor(aFlake.xy) - floor(size * 0.5);
  origin.y = uGrid.y - origin.y - size;
  vec2 corner = origin + (aCorner * 0.5 + 0.5) * size;
  gl_Position = vec4(corner / uGrid * 2.0 - 1.0, 0.0, 1.0);
  vOrigin = ivec2(origin);
  vCell = ivec2(slot * ${O}, variant * ${O});
  vSize = int(size);
  vLight = aFlake.w;
}`,Ie=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uAtlas;
flat in ivec2 vOrigin;
flat in ivec2 vCell;
flat in int vSize;
flat in float vLight;
out vec4 outColor;
void main() {
  ivec2 local = ivec2(gl_FragCoord.xy) - vOrigin;
  if (local.x < 0 || local.y < 0 || local.x >= vSize || local.y >= vSize) discard;
  vec4 texel = texelFetch(uAtlas, vCell + local, 0);
  if (texel.r < 0.5) discard;
  outColor = vec4(vLight, texel.g * vLight, 0.0, 1.0);
}`,Be=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uPile;
uniform float uTime;
uniform float uLight;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  float height = texelFetch(uPile, ivec2(cell.x, 0), 0).r;
  float row = float(cell.y);
  if (row >= floor(height + 0.5)) discard;
  float below = floor(height + 0.5) - row;
  float crest = below <= 1.0 ? 1.0 : 0.0;
  ivec2 bayerCell = cell & 3;
  int bayerIndex = bayerCell.x + bayerCell.y * 4;
  float bayer[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  float threshold = (bayer[bayerIndex] + 0.5) / 16.0;
  float shade = clamp((below - 1.0) / 9.0, 0.0, 1.0) * 3.0;
  float step3 = floor(shade) + step(threshold, fract(shade));
  float body = 0.94 - step3 * 0.13;
  float glint = below <= 3.0 ? step(0.992, hash(vec2(cell) + floor(uTime * 1.1 + hash(vec2(cell.yx)) * 9.0))) : 0.0;
  float core = crest * 0.6 + glint;
  outColor = vec4(body, core, 0.0, 1.0) * uLight;
}`,Xe=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform vec2 uTarget;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec4 sum = texture(uSource, uv) * 4.0;
  sum += texture(uSource, uv - uTexel);
  sum += texture(uSource, uv + uTexel);
  sum += texture(uSource, uv + vec2(uTexel.x, -uTexel.y));
  sum += texture(uSource, uv - vec2(uTexel.x, -uTexel.y));
  outColor = sum / 8.0;
}`,Ge=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform sampler2D uBase;
uniform vec2 uTexel;
uniform vec2 uTarget;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec2 h = uTexel * 0.5;
  vec4 sum = texture(uSource, uv + vec2(-h.x * 2.0, 0.0));
  sum += texture(uSource, uv + vec2(h.x * 2.0, 0.0));
  sum += texture(uSource, uv + vec2(0.0, -h.y * 2.0));
  sum += texture(uSource, uv + vec2(0.0, h.y * 2.0));
  sum += texture(uSource, uv + vec2(-h.x, h.y)) * 2.0;
  sum += texture(uSource, uv + h) * 2.0;
  sum += texture(uSource, uv + vec2(h.x, -h.y)) * 2.0;
  sum += texture(uSource, uv - h) * 2.0;
  outColor = (sum / 12.0 + texture(uBase, uv)) * 0.5;
}`,Ne=`#version 300 es
precision highp float;
uniform sampler2D uSnow;
uniform sampler2D uGlowMap;
uniform vec2 uResolution;
uniform vec2 uGrid;
uniform float uPixel;
uniform vec3 uColor;
uniform float uBrightness;
uniform float uGlow;
uniform float uFade;
uniform float uOpacity;
uniform float uLightMode;
out vec4 outColor;

float smootherstep(float edge, float x) {
  float t = clamp(x / max(edge, 0.0001), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  ivec2 cell = ivec2(floor(gl_FragCoord.xy / uPixel));
  vec4 snow = texelFetch(uSnow, clamp(cell, ivec2(0), ivec2(uGrid) - 1), 0);
  vec2 glow = texture(uGlowMap, gl_FragCoord.xy / (uGrid * uPixel)).rg;
  float edge = uFade * 0.5;
  float mask = smootherstep(edge, uv.x) * smootherstep(edge, 1.0 - uv.x) * smootherstep(edge, uv.y) * smootherstep(edge, 1.0 - uv.y);
  mask *= uOpacity;
  float body = clamp(snow.r * uBrightness, 0.0, 1.0);
  float core = clamp(snow.g * uBrightness, 0.0, 1.0);
  float halo = clamp(glow.r * uGlow * uBrightness, 0.0, 1.0);
  if (uLightMode > 0.5) {
    vec3 tint = mix(uColor, vec3(1.0), clamp(core / max(body, 0.001), 0.0, 1.0) * 0.45);
    float alpha = body * 0.95;
    vec4 color = vec4(tint * alpha, alpha);
    float soft = halo * 0.22 * (1.0 - alpha);
    color += vec4(uColor * soft, soft);
    outColor = color * mask;
  } else {
    vec3 color = uColor * (body * 0.82 + core * 0.18) + uColor * halo * 0.55;
    color = 1.0 - exp(-color * 1.6);
    color *= mask;
    outColor = vec4(color, max(color.r, max(color.g, color.b)));
  }
}`,J=(n,E,x)=>Math.min(x,Math.max(E,n)),ze=n=>{let E=n>>>0;return()=>{E=E+1831565813>>>0;let x=E;return x=Math.imul(x^x>>>15,x|1),x^=x+Math.imul(x^x>>>7,x|61),((x^x>>>14)>>>0)/4294967296}},Ee=(n,E,x)=>{let v=n.createShader(E);return v?(n.shaderSource(v,x),n.compileShader(v),n.getShaderParameter(v,n.COMPILE_STATUS)?v:(n.deleteShader(v),null)):null},Y=(n,E,x,v)=>{let e=Ee(n,n.VERTEX_SHADER,E),m=Ee(n,n.FRAGMENT_SHADER,x),g=n.createProgram();if(!e||!m||!g)return null;if(n.attachShader(g,e),n.attachShader(g,m),v.forEach((T,A)=>n.bindAttribLocation(g,A,T)),n.linkProgram(g),n.deleteShader(e),n.deleteShader(m),!n.getProgramParameter(g,n.LINK_STATUS))return n.deleteProgram(g),null;let b={},U=n.getProgramParameter(g,n.ACTIVE_UNIFORMS);for(let T=0;T<U;T++){let A=n.getActiveUniform(g,T);A&&(b[A.name]=n.getUniformLocation(g,A.name))}return{program:g,uniforms:b}},Oe=()=>{let n=O*ee,E=O*se.length,x=new Uint8Array(n*E*4);return se.forEach((v,e)=>{Re[v].forEach((m,g)=>{m.forEach((b,U)=>{for(let T=0;T<b.length;T++){let A=b[T];if(A===".")continue;let P=((e*O+U)*n+g*O+T)*4;x[P]=255,x[P+1]=A==="@"?255:A==="o"?128:0,x[P+3]=255}})})}),{data:x,width:n,height:E}};function Ae(n,E,x){let v=E,e=n.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e)return null;let m={flake:Y(e,Ce,Ie,["aCorner","aFlake"]),pile:Y(e,Q,Be,["aPosition"]),down:Y(e,Q,Xe,["aPosition"]),up:Y(e,Q,Ge,["aPosition"]),composite:Y(e,Q,Ne,["aPosition"])};if(Object.values(m).some(o=>!o))return null;let g=Oe(),b=e.createTexture();e.bindTexture(e.TEXTURE_2D,b),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,g.width,g.height,0,e.RGBA,e.UNSIGNED_BYTE,g.data),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST);let U=e.createBuffer(),T=e.createVertexArray();e.bindVertexArray(T),e.bindBuffer(e.ARRAY_BUFFER,U),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let A=e.createBuffer(),P=e.createBuffer(),te=e.createVertexArray();e.bindVertexArray(te),e.bindBuffer(e.ARRAY_BUFFER,A),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,P),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,0,0),e.vertexAttribDivisor(1,1),e.bindVertexArray(null);let C=o=>{let t={texture:e.createTexture(),framebuffer:e.createFramebuffer(),width:0,height:0};return e.bindTexture(e.TEXTURE_2D,t.texture),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t},H=(o,t,a)=>{o.width===t&&o.height===a||(o.width=t,o.height=a,e.bindTexture(e.TEXTURE_2D,o.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,t,a,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,o.framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o.texture,0))},_=C(e.NEAREST),q=e.createTexture();e.bindTexture(e.TEXTURE_2D,q),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let c=new Float32Array(0),$=0,F=[C(e.LINEAR),C(e.LINEAR),C(e.LINEAR)],M=[C(e.LINEAR),C(e.LINEAR)],y=ze(4271),I=[],s={width:1,height:1,ratio:1,pixel:1,gridWidth:1,gridHeight:1},d={x:0,y:0,vx:0,vy:0,inside:!1,time:0},p={time:0,intro:v.intro&&!x?0:1,push:0},V=new Float32Array(pe*4),L=0,B=0,k=!0,re=!1,ce=(o,t)=>{let a=t.flakeSize-1,u=0,l=De.map((r,f)=>r*Math.pow(2.2,a*(f-1.5))),h=l.reduce((r,f)=>r+f,0);for(let r=0;r<Z;r++)if(u+=l[r]/h,o<=u)return r;return Z-1},ie=(o,t,a)=>{o.level=ce(y(),t),o.x=y()*(s.width+40)-20,o.y=a?-10-y()*30:y()*s.height,o.vx=0,o.vy=Te[o.level],o.phase=y()*Math.PI*2,o.rate=.6+y()*.9,o.sparkle=y()*100,o.drift=.7+y()*.6,o.alt=y()<.5,o.reveal=y(),o.levelSize=t.flakeSize},ne=o=>{let t=Math.round(J(s.width*s.height*o.density/1100,0,pe));for(;I.length<t;){let a={};ie(a,o,!1),I.push(a)}I.length>t&&(I.length=t)},ye=(o,t)=>{let a=o.speed,u=o.wind*46,l=120,h=p.push>.001&&d.inside,r=24,f=o.accumulate&&a>0&&c.length>0;for(let i of I){i.levelSize!==o.flakeSize&&(i.level=ce(y(),o),i.levelSize=o.flakeSize);let R=i.level,G=1-o.depth*(1-(R+1)/Z)*.75,ue=Math.sin(p.time*i.rate+i.phase)*o.sway*(6+R*7),N=(u*G+ue)*i.drift,Le=Te[R]*G*a*i.drift,ve=1-Math.exp(-t*2.2);if(i.vx+=(N-i.vx)*ve,i.vy+=(Le-i.vy)*ve,h){let D=i.x-d.x,j=i.y-d.y,w=Math.hypot(D,j);if(w<l&&w>.001){let S=1-w/l,z=S*S*S*p.push*1500*t,ge=S*S*p.push*t*5;i.vx+=D/w*z+d.vx*ge,i.vy+=j/w*z+d.vy*ge}}if(i.x+=i.vx*t,i.y+=i.vy*t,f){let D=Math.floor(i.x/s.pixel);if(D>=0&&D<c.length){let j=s.height-c[D]*s.pixel;if(i.y>=j&&c[D]>.5){let w=R;for(let S=-w;S<=w;S++){let z=D+S;z>=0&&z<c.length&&(c[z]+=(.35+R*.15)*(1-Math.abs(S)/(w+1)))}ie(i,o,!0),i.reveal=-1;continue}}}(a>=0?i.y>s.height+r:i.y<-r)&&(ie(i,o,!0),i.reveal=-1,a<0&&(i.y=s.height+10+y()*30)),i.x<-r?i.x+=s.width+r*2:i.x>s.width+r&&(i.x-=s.width+r*2)}},_e=(o,t)=>{if(!c.length)return;let a=Math.max(4,s.gridHeight*.08);if(o.accumulate&&o.speed>0){let u=(.25+o.density*.9)*t*Math.min(1,o.speed);for(let l=0;l<c.length;l++){let h=.55+.45*Math.sin(l*.045+Math.sin(l*.013)*2.1)*Math.sin(l*.021+1.3);c[l]<a*h&&(c[l]+=u*(.6+.8*h))}}for(let u=0;u<2;u++){let l=u===0;for(let h=0;h<c.length-1;h++){let r=l?h:c.length-2-h,f=c[r]-c[r+1];if(Math.abs(f)>1.2){let i=(Math.abs(f)-1.2)*.5*Math.sign(f);c[r]-=i,c[r+1]+=i}}}for(let u=0;u<c.length;u++){let l=Math.max(0,c[u]-a),h=o.accumulate&&o.speed>0?l*.8:2+c[u]*.6;c[u]=Math.max(0,c[u]-h*t)}},ae=(o,t,a,u)=>{e.bindFramebuffer(e.FRAMEBUFFER,t?t.framebuffer:null),e.viewport(0,0,a,u),e.useProgram(o.program),e.drawArrays(e.TRIANGLES,0,3)},W=(o,t,a,u)=>{e.activeTexture(e.TEXTURE0+a),e.bindTexture(e.TEXTURE_2D,u),e.uniform1i(o.uniforms[t],a)},le=()=>{let o=v;H(_,s.gridWidth,s.gridHeight);let t=0,a=Re[se[o.variant]].map(r=>r.length),u=p.intro*1.75;for(let r of I){let f=r.level,i=1-o.depth*(1-Pe[f]),R=Math.pow(Math.max(0,Math.sin(p.time*.9+r.sparkle)),60)*o.twinkle,G=r.reveal<0||p.intro>=1?1:J((u-r.y/s.height-r.reveal*.25)/.35,0,1);if(G<=0)continue;let ue=f>=2&&r.alt?f+3:f,N=t*4;V[N]=r.x/s.pixel,V[N+1]=r.y/s.pixel,V[N+2]=o.variant*ee+ue,V[N+3]=Math.min(1,i*(.85+R*.6))*G*G,t++}if(e.bindFramebuffer(e.FRAMEBUFFER,_.framebuffer),e.viewport(0,0,_.width,_.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),c.length&&c.some(r=>r>.4)){e.bindTexture(e.TEXTURE_2D,q),$!==c.length?($=c.length,e.texImage2D(e.TEXTURE_2D,0,e.R32F,$,1,0,e.RED,e.FLOAT,c)):e.texSubImage2D(e.TEXTURE_2D,0,0,0,$,1,e.RED,e.FLOAT,c);let r=m.pile;e.useProgram(r.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,q),e.uniform1i(r.uniforms.uPile,0),e.uniform1f(r.uniforms.uTime,p.time),e.uniform1f(r.uniforms.uLight,1-o.depth*.1),e.bindVertexArray(T),e.drawArrays(e.TRIANGLES,0,3)}if(t>0){let r=m.flake;e.useProgram(r.program),e.uniform2f(r.uniforms.uGrid,_.width,_.height),e.uniform4f(r.uniforms.uSizes,a[1],a[2],a[3],0),e.uniform1f(r.uniforms.uLargest,a[4]),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,b),e.uniform1i(r.uniforms.uAtlas,0),e.enable(e.BLEND),e.blendEquation(e.MAX),e.bindVertexArray(te),e.bindBuffer(e.ARRAY_BUFFER,P),e.bufferData(e.ARRAY_BUFFER,V.subarray(0,t*4),e.DYNAMIC_DRAW),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,t),e.blendEquation(e.FUNC_ADD),e.disable(e.BLEND)}if(e.bindVertexArray(T),o.glow>0){let r=_;for(let f=0;f<F.length;f++){let i=F[f];H(i,Math.max(1,Math.ceil(r.width/2)),Math.max(1,Math.ceil(r.height/2))),e.useProgram(m.down.program),e.uniform2f(m.down.uniforms.uTexel,1/r.width,1/r.height),e.uniform2f(m.down.uniforms.uTarget,i.width,i.height),W(m.down,"uSource",0,r.texture),ae(m.down,i,i.width,i.height),r=i}for(let f=M.length-1;f>=0;f--){let i=f===M.length-1?F[F.length-1]:M[f+1],R=M[f];H(R,F[f].width,F[f].height),e.useProgram(m.up.program),e.uniform2f(m.up.uniforms.uTexel,1/i.width,1/i.height),e.uniform2f(m.up.uniforms.uTarget,R.width,R.height),W(m.up,"uSource",0,i.texture),W(m.up,"uBase",1,F[f].texture),ae(m.up,R,R.width,R.height)}}else M[0].width||H(M[0],1,1);let l=m.composite,h=l.uniforms;e.useProgram(l.program),e.uniform2f(h.uResolution,n.width,n.height),e.uniform2f(h.uGrid,_.width,_.height),e.uniform1f(h.uPixel,s.pixel*s.ratio),e.uniform3fv(h.uColor,o.rgb),e.uniform1f(h.uBrightness,o.brightness),e.uniform1f(h.uGlow,o.glow),e.uniform1f(h.uFade,o.fade),e.uniform1f(h.uOpacity,o.opacity),e.uniform1f(h.uLightMode,o.lightMode?1:0),W(l,"uSnow",0,_.texture),W(l,"uGlowMap",1,M[0].texture),ae(l,null,n.width,n.height)},xe=typeof requestAnimationFrame=="function"?o=>requestAnimationFrame(o):o=>setTimeout(()=>o(performance.now()),16),Se=typeof cancelAnimationFrame=="function"?o=>cancelAnimationFrame(o):o=>clearTimeout(o),fe=o=>{if(L=0,!k||re)return;let t=v,a=B?Math.min(.05,(o-B)/1e3):1/60;B=o;let u=!t.paused&&!x;!t.intro||x?p.intro=1:p.intro<1&&(p.intro=Math.min(1,p.intro+a/Ue));let l=t.mouseInteraction&&d.inside&&!x?1:0;p.push+=(l-p.push)*(1-Math.exp(-a*(l?6:3))),d.vx*=Math.exp(-a*6),d.vy*=Math.exp(-a*6),ne(t),u&&(p.time+=a,ye(t,a),_e(t,a)),le(),u||Math.abs(l-p.push)>.001?L=xe(fe):B=0},X=()=>{!L&&k&&!re&&(L=xe(fe))},K={width:1,height:1,deviceRatio:1},he=(o=K.width,t=K.height,a=K.deviceRatio)=>{K={width:o,height:t,deviceRatio:a};let u=v;o=Math.max(1,o),t=Math.max(1,t);let l=Math.min(u.dpr||a||1,2);s.width=o,s.height=t,s.ratio=l,s.pixel=Math.max(1,Math.round(u.pixelSize*l))/l,n.width=Math.max(1,Math.round(o*l)),n.height=Math.max(1,Math.round(t*l)),s.gridWidth=Math.max(1,Math.ceil(o/s.pixel)),s.gridHeight=Math.max(1,Math.ceil(t/s.pixel)),c.length!==s.gridWidth&&(c=new Float32Array(s.gridWidth)),ne(u),L||le(),X()},be=(o,t,a,u)=>{if(d.inside&&d.time){let l=Math.max(1,u-d.time)/1e3;d.vx=J((o-d.x)/l,-3e3,3e3),d.vy=J((t-d.y)/l,-3e3,3e3)}d.x=o,d.y=t,d.time=u,d.inside=a,X()},we=()=>{d.inside=!1,X()},Fe=o=>{re=o,B=0,X()},Me=o=>{k=o,k&&(B=0,X())},me=v.pixelSize,de=v.dpr;return{resize:he,pointerMove:be,pointerLeave:we,setHidden:Fe,setVisible:Me,update:o=>{v=o;let t=v;if(t.pixelSize!==me||t.dpr!==de){me=t.pixelSize,de=t.dpr,he();return}ne(t),L||le(),X()},destroy:()=>{Se(L),L=0,k=!1;for(let o of[_,...F,...M])e.deleteTexture(o.texture),e.deleteFramebuffer(o.framebuffer);for(let o of Object.values(m))e.deleteProgram(o.program);e.deleteTexture(b),e.deleteTexture(q),e.deleteBuffer(U),e.deleteBuffer(A),e.deleteBuffer(P),e.deleteVertexArray(T),e.deleteVertexArray(te),e.getExtension("WEBGL_lose_context")?.loseContext()}}}var oe=null;self.onmessage=({data:n})=>{if(n.type==="init"){try{oe=Ae(n.canvas,n.settings,n.reduce)}catch{oe=null}self.postMessage({type:oe?"ready":"fail"});return}oe?.[n.type]?.(...n.args||[])};})();
