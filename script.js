// Signature Three.js visual: a luminous 3D knowledge sphere with orbiting nodes.
(() => {
  const canvas = document.querySelector('#network');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && window.THREE) {
    const THREE = window.THREE;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    camera.position.set(0, 0, 19);
    const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
    const root = new THREE.Group();
    root.position.set(5.9, .1, -1.8);
    scene.add(root);

    // Geodesic shell and inner mesh
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3.05, 2),
      new THREE.MeshBasicMaterial({color:0x65c7e7, wireframe:true, transparent:true, opacity:.19})
    );
    root.add(shell);
    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.15, 1),
      new THREE.MeshBasicMaterial({color:0x9bdcf0, wireframe:true, transparent:true, opacity:.12})
    );
    root.add(inner);

    // A constellation of points on the sphere surface
    const starPositions = [];
    const count = 210;
    for(let i=0;i<count;i++){
      const y = 1 - (i/(count-1))*2;
      const radius = Math.sqrt(1-y*y);
      const angle = Math.PI*(3-Math.sqrt(5))*i;
      starPositions.push(Math.cos(angle)*radius*3.08, y*3.08, Math.sin(angle)*radius*3.08);
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
    root.add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0x9ee8f5,size:.035,transparent:true,opacity:.72})));

    // Three orbit paths and glowing orbiting markers
    const orbitSpecs = [
      {r:3.7, color:0x7bd5eb, tilt:.35, speed:.003},
      {r:4.25,color:0x80aee0,tilt:1.0,speed:-.002},
      {r:3.35,color:0xd6b98b,tilt:1.48,speed:.0015}
    ];
    const orbiters=[];
    orbitSpecs.forEach((spec,index)=>{
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r,.009,8,180),
        new THREE.MeshBasicMaterial({color:spec.color,transparent:true,opacity:.27})
      );
      ring.rotation.x=spec.tilt;
      ring.rotation.y=index*.7;
      root.add(ring);
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(index===2?.075:.055,16,16),
        new THREE.MeshBasicMaterial({color:spec.color})
      );
      root.add(node);
      orbiters.push({node,spec,phase:index*2.1});
    });

    // Subtle connection arcs between selected surface points
    const arcPositions=[];
    for(let i=0;i<starPositions.length/3;i+=7){
      const j=(i+29)%(starPositions.length/3);
      arcPositions.push(
        starPositions[i*3],starPositions[i*3+1],starPositions[i*3+2],
        starPositions[j*3],starPositions[j*3+1],starPositions[j*3+2]
      );
    }
    const arcGeo=new THREE.BufferGeometry();
    arcGeo.setAttribute('position',new THREE.Float32BufferAttribute(arcPositions,3));
    root.add(new THREE.LineSegments(arcGeo,new THREE.LineBasicMaterial({color:0x8bd8ec,transparent:true,opacity:.10})));

    function resize(){
      const w=canvas.clientWidth||innerWidth, h=canvas.clientHeight||innerHeight;
      renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    addEventListener('resize',resize,{passive:true});resize();

    let raf=0;
    function draw(){
      if(!reduceMotion){
        root.rotation.y+=.0018;
        root.rotation.x=Math.sin(performance.now()*.00022)*.055;
        orbiters.forEach(({node,spec,phase})=>{
          const t=performance.now()*.00035*spec.speed*1000+phase;
          const x=Math.cos(t)*spec.r;
          const z=Math.sin(t)*spec.r;
          const y=Math.sin(t*.72)*spec.r*.24;
          node.position.set(x,y,z);
        });
      }
      renderer.render(scene,camera);
      if(!reduceMotion) raf=requestAnimationFrame(draw);
    }
    draw();
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){cancelAnimationFrame(raf)}
      else if(!reduceMotion) draw();
    });
  }

  // Reading progress line
  const progress=document.createElement('div');
  progress.id='page-progress';
  document.body.appendChild(progress);
  let ticking=false;
  function updateProgress(){
    const max=document.documentElement.scrollHeight-innerHeight;
    const value=max>0?(scrollY/max)*100:0;
    progress.style.width=`${Math.min(100,Math.max(0,value))}%`;
    ticking=false;
  }
  addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true}},{passive:true});
  updateProgress();

  const menuButton=document.querySelector('.menu-toggle');
  const nav=document.querySelector('.nav');
  menuButton?.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded',String(open));
  });
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded','false');
  }));

  const items=document.querySelectorAll('.reveal');
  if('IntersectionObserver'in window&&!reduceMotion){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },{threshold:.08,rootMargin:'0px 0px -45px 0px'});
    items.forEach((el,index)=>{
      el.style.transitionDelay=`${Math.min(index%3,2)*90}ms`;
      observer.observe(el);
    });
  }else items.forEach(el=>el.classList.add('visible'));

  const year=document.querySelector('#year');
  if(year)year.textContent=new Date().getFullYear();
})();