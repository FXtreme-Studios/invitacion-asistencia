(function(){
'use strict';
var NIVELES={'muy poco':10,'poco':22,'medio':40,'un poco más':62,'mucho':95};
var VELOC={'muy lenta':.5,'lenta':1,'media':1.6,'rápida':2.4};

function get(o,p){return p.split('.').reduce(function(a,k){return a==null?a:a[k]},o)}

fetch('evento.json', {cache: 'no-store'})
  .then(function (respuesta) {
    if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
    return respuesta.json();
  })
  .then(iniciar)
  .catch(function (error) {
    console.error('Error al cargar la invitación', error);
    var app = document.getElementById('app');
    app.textContent = 'No se pudo cargar la invitación. Revisá que evento.json sea válido y esté junto a index.html, y abrí la página desde el servidor.';
    app.classList.remove('cargando');
  });

function iniciar(d){
  var ap=d.apariencia||{},s=document.documentElement.style;
  var vars={'--fondo':ap.colorFondo,'--texto':ap.colorTexto,'--acento':ap.colorAcento,'--boton':ap.colorBoton,'--boton-t':ap.colorTextoBoton,'--escala':ap.escalaFuente,'--mapa-op':ap.mapaOpacidad};
  Object.keys(vars).forEach(function(k){if(vars[k]!=null)s.setProperty(k,vars[k])});
  var fams=[ap.tipografiaNombres,ap.tipografiaTitulos,ap.tipografiaTexto,"Cormorant Garamond","Playfair Display"].filter(Boolean);
  if(ap.tipografiaNombres)s.setProperty('--f-nombres',"'"+ap.tipografiaNombres+"',cursive");
  if(ap.tipografiaTitulos)s.setProperty('--f-titulos',"'"+ap.tipografiaTitulos+"',serif");
  if(ap.tipografiaTexto)s.setProperty('--f-texto',"'"+ap.tipografiaTexto+"',serif");
  if(fams.length){var l=document.createElement('link');l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?'+Array.from(new Set(fams)).map(function(f){var estilos=f==='Cormorant Garamond'?':ital,wght@0,400;0,500;1,400':(f==='Playfair Display'?':ital@1':'');return 'family='+encodeURIComponent(f)+estilos}).join('&')+'&display=swap';
    document.head.appendChild(l);}
  if(ap.animacionFondo===false)document.body.classList.add('sin-anim');

  document.querySelectorAll('[data-k]').forEach(function(el){var v=get(d,el.dataset.k);if(v==null||v===''){if(el.closest('.vestimenta'))el.closest('.vestimenta').hidden=true;else el.hidden=true}else el.textContent=v});
  var pie=document.querySelector('footer [data-k]');
  if (pie.textContent.includes('&')) {
    var partes=pie.textContent.split('&');
    pie.replaceChildren();
    partes.forEach(function(texto,i){
      if(i){var signo=document.createElement('span');signo.className='ampersand';signo.textContent='&';pie.appendChild(signo)}
      pie.appendChild(document.createTextNode(texto));
    });
  }
  var n=d.novios||{};document.title=(n.nombre1||'')+' '+(n.conector||'&')+' '+(n.nombre2||'')+' · Casamiento';

  var ev=d.evento||{};
  if(ev.mostrarCuentaRegresiva!==false&&ev.fechaISO)cuenta(new Date(ev.fechaISO));
  if(ev.lat!=null&&ev.lng!=null)mapa(ev);
  else document.querySelector('.mapa').hidden=true;
  configurarEnlaceDetalles();
  rsvp(d.confirmacion||{});
  musica(d.musica||{});
  marcaMuestra((d.marcaAgua||{}).texto||'');
  particulas(d.particulas||{});
  requestAnimationFrame(function(){document.getElementById('app').classList.remove('cargando')});
}

function configurarEnlaceDetalles() {
  const enlace = document.querySelector('.enlace-detalles');
  const portada = enlace.closest('.portada');
  const detalle = document.querySelector('.detalle');
  let recorrido = 0;
  let cuadro = 0;

  function actualizarVisibilidad() {
    cuadro = 0;
    const opacidad = Math.max(0, 1 - Math.max(0, window.scrollY) / recorrido);
    enlace.style.opacity = opacidad;
    enlace.inert = opacidad === 0;
  }

  function ajustarPosicion() {
    const separador = portada.getBoundingClientRect().bottom;
    const siguiente = Math.min(...Array.from(detalle.children, elemento =>
      elemento.hidden ? Infinity : elemento.getBoundingClientRect().top));
    const altoLinea = parseFloat(getComputedStyle(document.body).lineHeight);
    const espacioContenido = Math.max(altoLinea, siguiente - separador);
    const espacioVisible = document.documentElement.clientHeight - separador - window.scrollY;
    // En pantallas bajas, conserva el espacio real entre la portada y la sección siguiente.
    const espacio = Math.min(espacioContenido, espacioVisible > altoLinea ? espacioVisible : espacioContenido);
    const altoEnlace = Math.min(altoLinea * 1.6, espacio * 2 / 3);

    enlace.style.setProperty('--distancia-detalles', espacio * 2 / 3 + 'px');
    enlace.style.setProperty('--alto-detalles', altoEnlace + 'px');
    recorrido = altoLinea * 7;
    actualizarVisibilidad();
  }

  window.addEventListener('scroll', () => {
    if (!cuadro) cuadro = requestAnimationFrame(actualizarVisibilidad);
  }, {passive:true});
  window.addEventListener('resize', ajustarPosicion);
  const observador = new ResizeObserver(ajustarPosicion);
  observador.observe(portada);
  observador.observe(detalle);
  ajustarPosicion();
}

function cuenta(f){
  var c=document.getElementById('cuenta');
  function t(){var ms=f-new Date();if(!Number.isFinite(ms)||ms<=0){c.hidden=true;return}
    c.hidden=false;
    document.getElementById('cd-d').textContent=Math.floor(ms/864e5);
    document.getElementById('cd-h').textContent=Math.floor(ms/36e5)%24;
    document.getElementById('cd-m').textContent=Math.floor(ms/6e4)%60;}
  t();setInterval(t,30000);
}

function mapa(ev){
  var m=document.getElementById('mapa'),z=ev.zoomMapa||14,lat=+ev.lat,lng=+ev.lng;
  document.getElementById('mapa-link').hidden=false;
  document.getElementById('mapa-link').href='https://www.google.com/maps/search/?api=1&query='+lat+','+lng;
  var marco=m.parentElement;
  var cargar=function(){
    var css=document.createElement('link');css.rel='stylesheet';css.href='https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.2/dist/maplibre-gl.css';document.head.appendChild(css);
    var sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.2/dist/maplibre-gl.js';
    sc.onerror=function(){marco.hidden=true};
    sc.onload=function(){
      try {
      var map = new window.maplibregl.Map({
        container: m,
        style: 'https://tiles.openfreemap.org/styles/positron',
        center: [lng, lat],
        zoom: z,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: false,
        renderWorldCopies: false,
        locale: {'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar'}
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(new window.maplibregl.NavigationControl({showCompass: false}), 'top-right');
      new window.maplibregl.Marker({color:getComputedStyle(document.documentElement).getPropertyValue('--acento').trim()}).setLngLat([lng,lat]).addTo(map);
      map.on('error',function(){if(!map.isStyleLoaded())marco.hidden=true});
      map.on('load',function(){marco.hidden=false;map.resize()});
      } catch (error) { marco.hidden=true; }
    };
    document.head.appendChild(sc);
  };
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){cargar();io.disconnect()}},{rootMargin:'200px'});io.observe(m)}else cargar();
}

function rsvp(c){
  var dlg=document.getElementById('rsvp'),nombre=document.getElementById('f-nombre'),cant=document.getElementById('f-cant'),max=c.maxAsistentes||20;
  var estadoEnvio = document.getElementById('gracias');
  var enviandoCorreo = false;
  cant.max=max;nombre.placeholder=c.ejemploNombre||'';
  var abrir=function(){if(!enviandoCorreo)estadoEnvio.hidden=true;dlg.showModal();nombre.focus()};
  document.getElementById('abrir-rsvp').onclick=abrir;document.getElementById('abrir-rsvp-2').onclick=abrir;
  document.getElementById('cerrar').onclick=function(){dlg.close()};
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  var lim=function(v){return Math.max(1,Math.min(max,v||1))};
  document.getElementById('menos').onclick=function(){cant.value=lim(+cant.value-1)};
  document.getElementById('mas').onclick=function(){cant.value=lim(+cant.value+1)};

  var form = document.getElementById('form-rsvp');
  var selector = document.getElementById('canal');
  var enviar = document.getElementById('enviar');
  var toggle = document.getElementById('selector-canal');
  var telefono = String(c.whatsapp || '').replace(/\D/g, '');
  var correo = String(c.email || '').trim();
  var canales = [];
  if (telefono) canales.push({ id: 'whatsapp', texto: c.textoWhatsapp || 'Enviar por WhatsApp' });
  if (correo) canales.push({ id: 'email', texto: c.textoEmail || 'Enviar por correo' });
  var seleccionado = canales.find(function (canal) { return canal.id === c.canal; }) || canales[0];

  function desplegar(abierto) {
    selector.hidden = !abierto;
    toggle.setAttribute('aria-expanded', String(abierto));
    if (abierto) selector.querySelector(':checked').focus();
  }

  canales.forEach(function (canal) {
    var label = document.createElement('label');
    var radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'medio-confirmacion';
    radio.value = canal.id;
    radio.checked = canal === seleccionado;
    radio.addEventListener('change', function () {
      seleccionado = canal;
      enviar.textContent = canal.id === 'email' ? 'Enviar Confirmación' : canal.texto;
      estadoEnvio.hidden = true;
    });
    label.append(radio, canal.texto);
    selector.appendChild(label);
  });
  if (seleccionado) enviar.textContent = seleccionado.id === 'email' ? 'Enviar Confirmación' : seleccionado.texto;
  toggle.hidden = canales.length < 2;
  document.getElementById('canales').hidden = !canales.length;
  document.getElementById('sin-canal').hidden = !!canales.length;
  toggle.addEventListener('click', function () { desplegar(selector.hidden); });
  selector.addEventListener('click', function (event) {
    if (event.detail > 0 && event.target instanceof HTMLInputElement) {
      desplegar(false);
      toggle.focus();
    }
  });
  dlg.addEventListener('cancel', function (event) {
    if (!selector.hidden) {
      event.preventDefault();
      desplegar(false);
      toggle.focus();
    }
  });
  dlg.addEventListener('click', function (event) {
    if (!selector.hidden && !selector.contains(event.target) && !toggle.contains(event.target)) desplegar(false);
  });
  dlg.addEventListener('close', function () { desplegar(false); });
  nombre.addEventListener('input', function () { nombre.setCustomValidity(''); });
  function mostrarEstado(mensaje) {
    estadoEnvio.hidden = false;
    estadoEnvio.textContent = mensaje;
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!seleccionado || enviandoCorreo) return;
    var invitado = nombre.value.trim();
    if (!invitado) {
      nombre.setCustomValidity('Ingresá tu nombre o el de tu grupo familiar.');
      nombre.reportValidity();
      return;
    }
    var ahora=new Date(),p=function(x){return String(x).padStart(2,'0')};
    var fh=p(ahora.getDate())+'/'+p(ahora.getMonth()+1)+'/'+ahora.getFullYear()+' '+p(ahora.getHours())+':'+p(ahora.getMinutes());
    var txt='Confirmación de asistencia\n\nFecha y hora de respuesta: '+fh+'\nInvitado / grupo: '+invitado+'\nCantidad de asistentes: '+cant.value;
    if (seleccionado.id === 'whatsapp') {
      window.open('https://wa.me/'+telefono+'?text='+encodeURIComponent(txt),'_blank','noopener');
      mostrarEstado(c.mensajeGracias || 'Se abrirá WhatsApp para que envíes tu confirmación.');
      return;
    }

    enviandoCorreo = true;
    enviar.disabled = toggle.disabled = selector.disabled = true;
    mostrarEstado('Enviando confirmación…');
    try {
      var respuesta = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(correo), {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify({
          _subject: 'Confirmación: ' + invitado + ' (' + cant.value + ')',
          message: txt
        })
      });
      var resultado = await respuesta.json();
      if (!respuesta.ok || (resultado.success !== true && resultado.success !== 'true')) {
        throw new Error('FormSubmit no aceptó el envío');
      }
      mostrarEstado('¡Gracias! Tu confirmación fue enviada.');
    } catch (error) {
      mostrarEstado('No pudimos verificar el envío por correo. Podés reintentar o usar WhatsApp si está disponible.');
    } finally {
      enviandoCorreo = false;
      enviar.disabled = toggle.disabled = selector.disabled = false;
    }
  });
  var barra=document.querySelector('.barra-rsvp'),btn=document.getElementById('abrir-rsvp');
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){barra.classList.toggle('visible',e[0].boundingClientRect.bottom < 0)}).observe(btn);
}

function marcaMuestra(texto){
  if(!window.MODO_MUESTRA)return;
  var cfg=window.MARCA_AGUA||{},gr=cfg.grilla||{},tx=cfg.texto||{};
  var capa=document.createElement('div');capa.className='marca-muestra';capa.setAttribute('aria-hidden','true');
  capa.style.opacity=cfg.opacidad==null?1:cfg.opacidad;capa.style.transform='scale('+(cfg.escala||1)+')';
  if(gr.visible!==false){
    var g=document.createElement('div');g.className='marca-grilla';
    g.style.setProperty('--grilla-color',gr.color||'#3d3128');g.style.setProperty('--grilla-grosor',(gr.grosor==null?1:gr.grosor)+'px');
    g.style.setProperty('--grilla-separacion',(gr.separacion||48)+'px');g.style.opacity=gr.opacidad==null?.12:gr.opacidad;
    g.style.transform='rotate('+(gr.inclinacion||0)+'deg) scale('+(gr.escala||1)+')';capa.appendChild(g);
  }
  if(tx.visible!==false){
    var capaTexto=document.createElement('div');capaTexto.className='marca-texto';
    capaTexto.style.color=tx.color||'#3d3128';capaTexto.style.opacity=tx.opacidad==null?.24:tx.opacidad;
    capaTexto.style.fontSize=(tx.tamano||12)+'px';capaTexto.style.transform='rotate('+(tx.inclinacion||0)+'deg) scale('+(tx.escala||1)+')';
    for(var i=0;i<24;i++){var t=document.createElement('span');t.textContent=texto;capaTexto.appendChild(t)}
    capa.appendChild(capaTexto);
  }
  document.body.appendChild(capa);
}

function musica(cfg){
  var id=cfg.youtube?idYoutube(cfg.youtube):null;
  if(!cfg.archivo&&!id)return;
  var btn=document.getElementById('musica'),rotulo=document.getElementById('musica-texto');
  var volumen=cfg.volumen==null?.22:Math.max(0,Math.min(1,+cfg.volumen||0));
  var audio=null,yt=null,ytListo=false,ytCargando=false,sonando=false;
  var esperaGesto = cfg.autoplay !== false;
  btn.hidden=false;
  function quitarReintento() {
    esperaGesto = false;
    document.removeEventListener('click', reintentar, true);
    document.removeEventListener('keydown', reintentar, true);
  }
  function reintentar(event) {
    if (!esperaGesto || !event.isTrusted || btn.contains(event.target)) return;
    if (audio) audio.play().catch(falloAudio);
    else if (ytListo) yt.playVideo();
  }
  function estado(){if(sonando)quitarReintento();var t=sonando?(cfg.botonSilenciar||''):(cfg.botonActivar||'');rotulo.textContent=t;btn.setAttribute('aria-label',t);btn.setAttribute('aria-pressed',sonando?'true':'false')}
  function fallo(){quitarReintento();sonando=false;rotulo.textContent=cfg.error||'';btn.setAttribute('aria-label',cfg.error||'');btn.disabled=true}
  function falloAudio(error){
    if(error.name==='NotAllowedError'){sonando=false;estado();return}
    fallo();
  }
  function iniciarAudio(){
    audio=document.createElement('audio');audio.src=cfg.archivo;audio.loop=true;audio.preload='none';audio.volume=volumen;
    audio.addEventListener('play',function(){sonando=true;estado()});audio.addEventListener('pause',function(){sonando=false;estado()});
    audio.play().catch(falloAudio);
  }
  function crearYT(){
    if(yt||!window.YT||!window.YT.Player)return;
    var cont=document.createElement('div');cont.className='musica-youtube';cont.setAttribute('aria-hidden','true');
    var destino=cont.appendChild(document.createElement('div'));document.body.appendChild(cont);
    yt=new window.YT.Player(destino,{videoId:id,host:'https://www.youtube-nocookie.com',playerVars:{autoplay:0,controls:0,disablekb:1,loop:1,playlist:id,playsinline:1},events:{
      onReady:function(){ytListo=true;yt.setVolume(Math.round(volumen*100));yt.playVideo()},
      onStateChange:function(e){if(e.data===1||e.data===2||e.data===0){sonando=e.data===1;estado()}},onAutoplayBlocked:function(){sonando=false;estado()},onError:fallo
    }});
  }
  function iniciarYT(){
    if(ytCargando)return;ytCargando=true;
    if(window.YT&&window.YT.Player){crearYT();return}
    var anterior=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){if(typeof anterior==='function')anterior();crearYT()};
    var sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';sc.onerror=fallo;document.head.appendChild(sc);
  }
  btn.onclick=function(){
    quitarReintento();
    if(audio){if(audio.paused)audio.play().catch(falloAudio);else audio.pause();return}
    if(yt&&ytListo){if(sonando)yt.pauseVideo();else yt.playVideo();return}
    if(cfg.archivo)iniciarAudio();else iniciarYT();
  };
  estado();
  if (esperaGesto) {
    document.addEventListener('click', reintentar, true);
    document.addEventListener('keydown', reintentar, true);
    if (cfg.archivo) iniciarAudio(); else iniciarYT();
  }
}

function idYoutube(url){
  var m=String(url).match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{6,})/);
  return m?m[1]:null;
}

function particulas(cfg){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var total=typeof cfg.cantidad==='number'?cfg.cantidad:(NIVELES[cfg.cantidad]||NIVELES.poco);
  if(total<=0)return;
  var cv=document.getElementById('particulas'),ctx=cv.getContext('2d'),W,H,dpr=Math.min(window.devicePixelRatio||1,1.5);
  var col=cfg.color||'#d8b57a',op=cfg.opacidad!=null?cfg.opacidad:.5,vel=VELOC[cfg.velocidad]||1;
  function sprite(r,dura){var c=document.createElement('canvas');c.width=c.height=r*2;var g=c.getContext('2d'),gr=g.createRadialGradient(r,r,0,r,r,r);
    gr.addColorStop(0,col);gr.addColorStop(dura?.55:.25,col+(dura?'aa':'55'));gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(0,0,r*2,r*2);return c}
  var sP=sprite(16,false),sB=sprite(64,true),sF=sprite(48,false);
  function resize(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
  resize();addEventListener('resize',resize);
  var ps=[],tipos=[];if(cfg.polvo!==false)tipos.push('p','p','p');if(cfg.bokeh!==false)tipos.push('b');if(!tipos.length && cfg.flares===false)return;
  function nueva(t,ini){var b=t==='b';return{t:t,x:Math.random()*W,y:ini?Math.random()*H:H+40,r:b?18+Math.random()*34:1+Math.random()*2.4,
    vx:(Math.random()-.5)*.12*vel,vy:-(b?.04+Math.random()*.08:.08+Math.random()*.22)*vel,f:Math.random()*6.28,a:(b?.18:.5)+Math.random()*.3}}
  for(var i=0;tipos.length && i<total;i++)ps.push(nueva(tipos[i%tipos.length],true));
  var flares=[],usarF=cfg.flares!==false,proxF=performance.now()+2500;
  var corriendo=true;document.addEventListener('visibilitychange',function(){corriendo=!document.hidden;if(corriendo)requestAnimationFrame(loop)});
  var prev=performance.now();
  function loop(now){if(!corriendo)return;var dt=Math.min(50,now-prev)/16.7;prev=now;ctx.clearRect(0,0,W,H);
    for(var i=0;i<ps.length;i++){var p=ps[i];p.f+=.006*dt;p.x+=(p.vx+Math.sin(p.f)*.1)*dt;p.y+=p.vy*dt;
      if(p.y<-80||p.x<-80||p.x>W+80)ps[i]=p=nueva(p.t,false);
      var tw=p.t==='p'?.6+.4*Math.sin(p.f*3):1;ctx.globalAlpha=op*p.a*tw;var s=p.t==='b'?sB:sP,d=p.r*(p.t==='b'?2:4);ctx.drawImage(s,p.x-d/2,p.y-d/2,d,d)}
    if(usarF&&now>proxF&&flares.length<2){flares.push({x:W*(.1+Math.random()*.8),y:H*(.1+Math.random()*.7),t:0,dur:2600+Math.random()*1800,r:30+Math.random()*30});proxF=now+3500+Math.random()*6000*(NIVELES.medio/total)}
    for(var j=flares.length-1;j>=0;j--){var f=flares[j];f.t+=16.7*dt;var k=f.t/f.dur;if(k>=1){flares.splice(j,1);continue}
      var a=Math.sin(k*Math.PI)*op*.7;ctx.globalAlpha=a;ctx.drawImage(sF,f.x-f.r,f.y-f.r,f.r*2,f.r*2);
      ctx.globalAlpha=a*.6;ctx.fillStyle=col;ctx.fillRect(f.x-f.r*2.2,f.y-.5,f.r*4.4,1);ctx.fillRect(f.x-.5,f.y-f.r*1.2,1,f.r*2.4)}
    ctx.globalAlpha=1;requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
}
})();
