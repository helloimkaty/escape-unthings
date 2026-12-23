/* RED look: red sky, red horizon and haze (no outlines). Uses only window.__game, so it works on any build of the game. */
(() => {
  const wait = setInterval(() => { const g = window.__game; if (g && g.renderer && g.scene && g.world) { clearInterval(wait); init(g); } }, 50);
  function init(g) {
    const T = g.THREE, S = g.scene, R = g.renderer;
    const sky = S.children.find(o => o.isMesh && o.material && o.material.uniforms && o.material.uniforms.hor);
    const hemi = S.children.find(o => o.isHemisphereLight), sun = S.children.find(o => o.isDirectionalLight);
    const HAZE = 0x26040a, time = { value: 0 };
    if (sky) {
      const old = sky.material;
      sky.material = new T.ShaderMaterial({ side: old.side, depthWrite: false, fog: false, uniforms: Object.assign({}, old.uniforms, { rT: time }),
        vertexShader: 'varying vec3 dir; void main(){ dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `uniform float rT; varying vec3 dir;
          float h(vec2 p){ return fract(sin(dot(mod(p,1024.),vec2(41.7,289.1)))*43758.54); }
          float n(vec2 p){ vec2 i=floor(p),u=fract(p); u=u*u*(3.-2.*u); return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+1.),u.x),u.y); }
          float f(vec2 p){ return .5*n(p)+.27*n(p*2.1+7.)+.15*n(p*4.3+3.)+.08*n(p*8.7); }
          void main(){
            vec3 v=normalize(dir); float t=max(v.y,0.);
            vec3 c=mix(vec3(.62,.03,.06),vec3(.25,.012,.035),smoothstep(0.,.2,t));
            c=mix(c,vec3(.055,.004,.018),smoothstep(.16,.75,t));
            vec2 p=v.xz/(t+.16)*vec2(1.3,1.7)+vec2(rT*.006,0.);
            float k=f(p);
            c*=mix(1.,.32,smoothstep(.42,.68,k)*smoothstep(.02,.2,t));                      // dark clouds
            c+=vec3(.42,.02,.05)*smoothstep(.5,.4,k)*smoothstep(.27,.4,k)*smoothstep(.04,.22,t)*(1.-smoothstep(.45,.95,t))*.55;   // red-lit cloud edges
            vec3 m=normalize(vec3(-90.,52.,46.)); float d=length(v-m);
            float disc=1.-smoothstep(.066,.069,d);
            vec3 a=normalize(cross(m,vec3(0,1,0))),b=cross(a,m); vec2 q=vec2(dot(v,a),dot(v,b))/.066;
            float cr=f(q*2.2+11.); vec3 moon=mix(vec3(.93,.93,1.),vec3(.58,.6,.74),smoothstep(.42,.62,cr));
            c+=vec3(.55,.3,.42)*.012/(.02+d*d)*.35*(1.-disc);
            c=mix(c,moon,disc);
            c+=(h(gl_FragCoord.xy)-.5)/255.;
            gl_FragColor=vec4(c,1.);
          }` });
    }
    const render = R.render.bind(R), hc = new T.Color(0x8d7f9c), gc = new T.Color(0x6e2030), sc = new T.Color(0xc98a94);
    let last = performance.now();
    R.render = (s, c) => {
      if (s !== S) return render(s, c);
      const now = performance.now(); time.value += Math.min(.1, (now - last) / 1000); last = now;
      if (S.fog) S.fog.color.setHex(HAZE); R.setClearColor(HAZE);
      if (hemi) { hemi.color.copy(hc); hemi.groundColor.copy(gc); } if (sun) sun.color.copy(sc);
      render(s, c);
    };
  }
})();
