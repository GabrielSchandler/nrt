// NRT Mediações — cena 3D da abertura.
// A balança do logo, em ouro, num estúdio escuro iluminado por um holofote.
// Ela começa pendendo para o lado do contrato e se equilibra conforme a pessoa rola:
// é o "Equilíbrio" do lema, contado pela própria marca.
// Sem WebGL (ou se algo falhar) nada muda: o CSS continua mostrando a foto da balança.

import * as THREE from "three";
import { EffectComposer } from "../vendor/three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "../vendor/three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "../vendor/three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "../vendor/three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "../vendor/three/addons/environments/RoomEnvironment.js";

const raiz = document.documentElement;
const secao = document.querySelector(".abertura");
const palco = document.querySelector(".abertura__palco");
const canvas = document.querySelector(".abertura__cena");
const medidor = document.querySelector(".leitura");
const graus = document.querySelector(".leitura__graus");

const mqReduz = matchMedia("(prefers-reduced-motion: reduce)");
const mqCelular = matchMedia("(max-width: 720px)");
const mqPonteiro = matchMedia("(hover: hover) and (pointer: fine)");

const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (t) => t * t * (3 - 2 * t);
const aproximar = (atual, alvo, fator) => atual + (alvo - atual) * fator;

function temWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const economizarDados = navigator.connection?.saveData === true;
if (secao && canvas && !mqReduz.matches && !economizarDados && temWebGL()) {
  try {
    iniciar();
  } catch (erro) {
    console.error("[abertura] cena 3D indisponível; mantendo a foto", erro);
    raiz.classList.remove("webgl", "cena-pronta");
  }
}

function iniciar() {
  const celular = mqCelular.matches;
  raiz.classList.add("webgl");

  /* ---------------- renderizador ---------------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  // se a placa de vídeo descartar a cena, volta a foto da balança em vez de uma tela preta
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); raiz.classList.remove("cena-pronta"); });
  canvas.addEventListener("webglcontextrestored", () => raiz.classList.add("cena-pronta"));
  renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.5 : 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const FUNDO = new THREE.Color("#011634");
  const cena = new THREE.Scene();
  cena.background = FUNDO;

  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const alvoCamera = new THREE.Vector3(0, 1.6, 0);

  /* ---------------- materiais ---------------- */
  const ouro = new THREE.MeshPhysicalMaterial({
    color: 0xc99a3e, metalness: 1, roughness: 0.27,
    clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 1.15,
  });
  const ouroFosco = ouro.clone();
  ouroFosco.roughness = 0.42;
  const madeira = new THREE.MeshStandardMaterial({ color: 0x24150c, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.6 });
  const papel = new THREE.MeshStandardMaterial({ color: 0xeee6d4, roughness: 0.92, metalness: 0 });
  const piso = new THREE.MeshStandardMaterial({ color: 0x0a2547, roughness: 0.58, metalness: 0.15, envMapIntensity: 0.35 });
  const parede = new THREE.MeshStandardMaterial({ color: 0x041d3c, roughness: 0.95, metalness: 0 });

  const malha = (geo, mat, sombra = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = sombra;
    m.receiveShadow = true;
    return m;
  };

  /* ---------------- estúdio ---------------- */
  const chao = malha(new THREE.CircleGeometry(30, 64), piso, false);
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.24;
  cena.add(chao);

  const fundo = malha(new THREE.PlaneGeometry(60, 30), parede, false);
  fundo.position.set(0, 10, -7);
  cena.add(fundo);

  /* ---------------- balança ---------------- */
  const balanca = new THREE.Group();
  cena.add(balanca);

  // pedestal de madeira e base torneada em ouro
  const plinto = malha(new THREE.CylinderGeometry(1.28, 1.36, 0.24, 64), madeira);
  plinto.position.y = -0.12;
  balanca.add(plinto);

  const perfilBase = [
    [0, 0], [1.02, 0], [1.02, 0.06], [0.9, 0.1], [0.84, 0.2], [0.56, 0.27],
    [0.4, 0.38], [0.22, 0.47], [0.16, 0.58], [0.2, 0.62], [0, 0.62],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  balanca.add(malha(new THREE.LatheGeometry(perfilBase, 72), ouro));

  const ALTURA = 3.05;
  const coluna = malha(new THREE.CylinderGeometry(0.06, 0.075, ALTURA - 0.6, 32), ouro);
  coluna.position.y = 0.6 + (ALTURA - 0.6) / 2;
  balanca.add(coluna);

  [0.66, 1.75, 2.62].forEach((y, i) => {
    const anel = malha(new THREE.TorusGeometry(i === 1 ? 0.12 : 0.1, 0.028, 16, 48), ouro);
    anel.rotation.x = Math.PI / 2;
    anel.position.y = y;
    balanca.add(anel);
  });

  // remate do topo
  const remate = new THREE.Group();
  remate.position.y = ALTURA;
  remate.add(malha(new THREE.SphereGeometry(0.13, 32, 24), ouro));
  const lanca = malha(new THREE.ConeGeometry(0.065, 0.5, 24), ouro);
  lanca.position.y = 0.36;
  remate.add(lanca);
  const ponta = malha(new THREE.SphereGeometry(0.05, 20, 16), ouro);
  ponta.position.y = 0.64;
  remate.add(ponta);
  balanca.add(remate);

  // mostrador fixo: um arco com a marca central, para o ponteiro dizer quando há equilíbrio
  const mostrador = malha(new THREE.TorusGeometry(0.46, 0.014, 8, 64, Math.PI * 0.5), ouroFosco);
  mostrador.rotation.z = Math.PI * 1.25;
  mostrador.position.set(0, ALTURA, 0.08);
  balanca.add(mostrador);
  const marcaCentro = malha(new THREE.BoxGeometry(0.02, 0.1, 0.02), ouro);
  marcaCentro.position.set(0, ALTURA - 0.5, 0.08);
  balanca.add(marcaCentro);

  // travessão, que gira
  const travessao = new THREE.Group();
  travessao.position.y = ALTURA;
  balanca.add(travessao);

  const VAO = 1.62;
  const barra = malha(new THREE.CylinderGeometry(0.04, 0.04, VAO * 2, 24), ouro);
  barra.rotation.z = Math.PI / 2;
  travessao.add(barra);
  [-1, 1].forEach((lado) => {
    const pomo = malha(new THREE.SphereGeometry(0.075, 24, 16), ouro);
    pomo.position.x = lado * VAO;
    travessao.add(pomo);
    // volutas decorativas sob o travessão
    const voluta = malha(new THREE.TorusGeometry(0.42, 0.018, 10, 48, Math.PI), ouro);
    voluta.rotation.z = Math.PI;
    voluta.position.set(lado * 0.78, 0.02, 0);
    voluta.scale.y = 0.45;
    travessao.add(voluta);
  });
  const ponteiro = malha(new THREE.ConeGeometry(0.03, 0.48, 16), ouro);
  ponteiro.rotation.z = Math.PI;
  ponteiro.position.set(0, -0.3, 0.08);
  travessao.add(ponteiro);

  // pratos pendurados
  const PROF_PRATO = 1.55;
  function criarPrato() {
    const grupo = new THREE.Group();
    const gancho = malha(new THREE.TorusGeometry(0.06, 0.016, 10, 24), ouro);
    gancho.position.y = -0.05;
    grupo.add(gancho);
    const RAIO = 0.62;
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const ini = new THREE.Vector3(0, -0.1, 0);
      const fim = new THREE.Vector3(Math.cos(ang) * RAIO * 0.98, -PROF_PRATO, Math.sin(ang) * RAIO * 0.98);
      const comp = ini.distanceTo(fim);
      const fio = malha(new THREE.CylinderGeometry(0.007, 0.007, comp, 6), ouroFosco);
      fio.position.copy(ini).lerp(fim, 0.5);
      fio.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fim.clone().sub(ini).normalize());
      grupo.add(fio);
    }
    const perfil = [
      [0, -0.2], [0.22, -0.2], [0.42, -0.16], [0.54, -0.09], [0.61, -0.02], [0.64, 0.01], [0.62, 0.02],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(perfil, 72);
    const mat = ouro.clone();
    mat.side = THREE.DoubleSide;
    const prato = malha(geo, mat);
    prato.position.y = -PROF_PRATO;
    grupo.add(prato);
    return grupo;
  }
  const pratoEsq = criarPrato();
  const pratoDir = criarPrato();
  pratoEsq.position.x = -VAO;
  pratoDir.position.x = VAO;
  travessao.add(pratoEsq, pratoDir);

  // conteúdo: o contrato de um lado, as moedas do outro
  const pilha = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const folha = malha(new THREE.BoxGeometry(0.6, 0.014, 0.44), papel);
    folha.position.y = i * 0.016;
    folha.rotation.y = (Math.sin(i * 12.9) * 0.18);
    folha.position.x = Math.sin(i * 3.1) * 0.03;
    pilha.add(folha);
  }
  const selo = malha(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24), ouro);
  selo.position.set(0.18, 12 * 0.016 + 0.004, 0.12);
  pilha.add(selo);
  pilha.position.y = -PROF_PRATO - 0.19;
  pratoEsq.add(pilha);

  const moedas = new THREE.Group();
  const geoMoeda = new THREE.CylinderGeometry(0.15, 0.15, 0.032, 40);
  [[-0.14, 0, 9], [0.17, 0.06, 7], [0.02, -0.2, 5]].forEach(([x, z, n]) => {
    for (let i = 0; i < n; i++) {
      const m = malha(geoMoeda, ouro);
      m.position.set(x + Math.sin(i * 7.7) * 0.01, i * 0.034, z);
      moedas.add(m);
    }
  });
  moedas.position.y = -PROF_PRATO - 0.18;
  pratoDir.add(moedas);

  /* ---------------- luz ---------------- */
  cena.add(new THREE.HemisphereLight(0x5a78b0, 0x020812, 0.55));

  const holofote = new THREE.SpotLight(0xffdcab, 520, 0, 0.36, 0.75, 2);
  holofote.position.set(-3.2, 9.2, 4.6);
  holofote.target.position.set(0, 1.3, 0);
  holofote.castShadow = true;
  holofote.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048);
  holofote.shadow.bias = -0.0004;
  holofote.shadow.normalBias = 0.02;
  holofote.shadow.radius = 4;
  cena.add(holofote, holofote.target);

  const contraluz = new THREE.DirectionalLight(0x86a8ff, 1.6);
  contraluz.position.set(3.5, 4.5, -6);
  cena.add(contraluz);

  const preenchimento = new THREE.PointLight(0xd9b566, 7, 14, 2);
  preenchimento.position.set(2.6, 0.9, 3.4);
  cena.add(preenchimento);

  // feixe visível do holofote (cone aditivo com bordas suaves)
  const feixeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uCor: { value: new THREE.Color(0xffd79a) }, uForca: { value: 0.11 } },
    vertexShader: `
      varying float vAltura; varying vec3 vNormal; varying vec3 vVista;
      void main() {
        vAltura = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalMatrix * normal;
        vVista = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uCor; uniform float uForca;
      varying float vAltura; varying vec3 vNormal; varying vec3 vVista;
      void main() {
        // no vértice do cone a normal pode ser zero: normalize() daria NaN, e o brilho
        // (bloom) espalha NaN em blocos pretos. Por isso a conta é protegida.
        float comp = length(vNormal) * length(vVista);
        float cosseno = comp > 1e-5 ? dot(vNormal, vVista) / comp : 0.0;
        float borda = pow(clamp(abs(cosseno), 0.0, 1.0), 2.2);
        float queda = pow(clamp(vAltura, 0.0, 1.0), 1.6);
        gl_FragColor = vec4(uCor, clamp(borda * queda * uForca, 0.0, 1.0));
      }`,
  });
  const ALT_FEIXE = 10.5;
  const feixe = new THREE.Mesh(new THREE.ConeGeometry(2.6, ALT_FEIXE, 48, 1, true), feixeMat);
  const dirFeixe = holofote.target.position.clone().sub(holofote.position).normalize();
  feixe.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirFeixe);
  feixe.position.copy(holofote.position).addScaledVector(dirFeixe, ALT_FEIXE / 2);
  cena.add(feixe);

  // poeira no feixe
  const QTD = celular ? 140 : 320;
  const pos = new Float32Array(QTD * 3);
  const sementes = new Float32Array(QTD);
  for (let i = 0; i < QTD; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 7 - 0.6;
    pos[i * 3 + 1] = Math.random() * 6.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 5;
    sementes[i] = Math.random() * 100;
  }
  const geoPoeira = new THREE.BufferGeometry();
  geoPoeira.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sprite = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,236,200,1)");
    grad.addColorStop(0.4, "rgba(255,220,160,.35)");
    grad.addColorStop(1, "rgba(255,220,160,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const poeira = new THREE.Points(geoPoeira, new THREE.PointsMaterial({
    size: 0.05, map: sprite, transparent: true, opacity: 0.7, depthWrite: false,
    blending: THREE.AdditiveBlending, color: 0xffe2a8,
  }));
  cena.add(poeira);

  // mostrador no chão: anéis graduados que giram devagar e acendem com o equilíbrio
  function texturaMostrador() {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d");
    g.translate(512, 512);
    g.strokeStyle = "rgba(255,220,150,1)";
    g.fillStyle = "rgba(255,220,150,1)";
    g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 470, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, 0, 400, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 120; i++) {
      const ang = (i / 120) * Math.PI * 2;
      const maior = i % 10 === 0;
      const r1 = maior ? 410 : 440, r2 = 462;
      g.lineWidth = maior ? 4 : 1.6;
      g.beginPath();
      g.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      g.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
      g.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      g.beginPath(); g.arc(Math.cos(ang) * 490, Math.sin(ang) * 490, 9, 0, Math.PI * 2); g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }
  const matMostrador = new THREE.MeshBasicMaterial({
    map: texturaMostrador(), color: 0xffd89a, transparent: true, opacity: 0.2,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const mostradorChao = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), matMostrador);
  mostradorChao.rotation.x = -Math.PI / 2;
  mostradorChao.position.y = -0.235;
  cena.add(mostradorChao);
  const anelInterno = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.52, 128),
    new THREE.MeshBasicMaterial({ color: 0xffd89a, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  anelInterno.rotation.x = -Math.PI / 2;
  anelInterno.position.y = -0.234;
  cena.add(anelInterno);

  /* ---------------- pós-processamento: brilho dourado nas arestas e anti-serrilhado ---------------- */
  const alvoRender = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, alvoRender);
  composer.addPass(new RenderPass(cena, camera));
  const brilho = new UnrealBloomPass(new THREE.Vector2(1, 1), celular ? 0.2 : 0.26, 0.5, 0.9);
  composer.addPass(brilho);
  composer.addPass(new OutputPass());

  /* ---------------- tamanho e enquadramento ---------------- */
  let L = 1, A = 1, retratoAtual = false;
  function dimensionar() {
    L = palco.clientWidth;
    A = palco.clientHeight;
    renderer.setSize(L, A, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(L, A);
    camera.aspect = L / A;
    const retrato = L / A < 0.9;
    retratoAtual = retrato;
    // a balança ocupa a metade direita no computador e a parte de baixo no celular
    if (retrato) camera.setViewOffset(L, A, 0, -A * (L > 700 ? 0.3 : 0.27), L, A);
    else camera.setViewOffset(L, A, -L * 0.25, 0, L, A);
    camera.fov = retrato ? 40 : 30;
    camera.updateProjectionMatrix();
    desenhar();
  }

  /* ---------------- física do equilíbrio ---------------- */
  const PENDOR = 0.27;
  // começa balançando, como se tivesse acabado de ser posta na mesa
  let angulo = PENDOR, velocidade = mqReduz.matches ? 0 : -1.6;
  const inicio = performance.now();
  const DURACAO_ENTRADA = 2400;
  let progresso = mqReduz.matches ? 1 : 0;
  let px = 0, py = 0, pxSuave = 0, pySuave = 0;

  function lerProgresso() {
    if (mqReduz.matches) return 1;
    const total = secao.offsetHeight - innerHeight;
    if (total <= 0) return 1;
    return limitar((scrollY - secao.offsetTop) / total);
  }

  // um toque na cena dá um empurrão na balança
  canvas.addEventListener("pointerdown", (e) => {
    const lado = e.clientX - palco.getBoundingClientRect().left > L * (L / A < 0.9 ? 0.5 : 0.74) ? -1 : 1;
    velocidade += lado * 0.9;
  });
  if (mqPonteiro.matches) {
    addEventListener("pointermove", (e) => {
      px = (e.clientX / innerWidth) * 2 - 1;
      py = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }

  /* ---------------- quadro ---------------- */
  let ultimo = performance.now();
  let quadros = 0;
  // Se o dispositivo renderizar devagar, reduz a resolução e preserva a cena.
  let somaDt = 0, amostras = 0, economico = false;
  // os primeiros quadros são lentos em qualquer aparelho (o navegador compila a cena): ficam de fora da medição
  const forcarEconomico = new URLSearchParams(location.search).has("economico");
  let aquecimento = 45;
  function medirDesempenho(dt) {
    if (economico || amostras > 90) return;
    if (aquecimento > 0) { aquecimento--; return; }
    somaDt += dt; amostras++;
    if (amostras === 90 && (forcarEconomico || somaDt / amostras > 1 / 28)) {
      economico = true;
      brilho.enabled = false;
      renderer.setPixelRatio(1);
      composer.setPixelRatio(1);
      renderer.shadowMap.type = THREE.PCFShadowMap;
      dimensionar();
    }
  }
  let rodando = false, visivel = true, idQuadro = 0;

  function desenhar() {
    const agora = performance.now();
    const t = agora / 1000;
    const dt = Math.min((agora - ultimo) / 1000, 0.12) || 1 / 60;
    ultimo = agora;
    medirDesempenho(dt);

    progresso = aproximar(progresso, lerProgresso(), 1 - Math.exp(-dt * 7));
    const e = suave(progresso);
    // entrada: a câmera chega de longe e as luzes acendem
    const ent = mqReduz.matches ? 1 : 1 - Math.pow(1 - limitar((agora - inicio) / DURACAO_ENTRADA), 3);

    // mola amortecida em direção ao alvo; perto do fim fica só um respiro
    const alvo = PENDOR * (1 - e) + (mqReduz.matches ? 0 : Math.sin(t * 0.9) * 0.012 * e);
    // subpassos fixos: a física anda igual a 30 ou a 144 quadros por segundo
    const passos = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / passos;
    for (let i = 0; i < passos; i++) {
      velocidade += (-(angulo - alvo) * 9 - velocidade * 2.6) * h;
      angulo += velocidade * h;
    }
    if (mqReduz.matches) { angulo = 0; velocidade = 0; }

    travessao.rotation.z = angulo;
    pratoEsq.rotation.z = -angulo;
    pratoDir.rotation.z = -angulo;
    pratoEsq.rotation.x = Math.sin(t * 1.3) * 0.015 * (1 - e);
    pratoDir.rotation.x = Math.sin(t * 1.1 + 1) * 0.015 * (1 - e);

    // câmera: aproxima e gira um pouco com a rolagem; acompanha o mouse
    const k = 1 - Math.exp(-dt * 3);
    pxSuave = aproximar(pxSuave, px, k);
    pySuave = aproximar(pySuave, py, k);
    // em tela em pé a câmera gira menos, para os pratos não saírem pela borda
    const orbita = (0.32 - e * 0.42 + pxSuave * 0.12 + (1 - ent) * 0.55) * (retratoAtual ? 0.35 : 1);
    const dist = (retratoAtual ? 17 : 12.4) - e * 0.8 + (1 - ent) * 6;
    camera.position.set(Math.sin(orbita) * dist, 3.1 + e * 0.1 - pySuave * 0.35 + (1 - ent) * 2.2, Math.cos(orbita) * dist);
    camera.lookAt(alvoCamera);

    // a luz fica mais quente e intensa quando a balança se equilibra
    holofote.intensity = (300 + e * 170) * ent;
    feixeMat.uniforms.uForca.value = (0.08 + e * 0.07) * ent;
    preenchimento.intensity = 7 * ent;
    mostradorChao.rotation.z = t * 0.06;
    anelInterno.rotation.z = -t * 0.12;
    matMostrador.opacity = (0.16 + e * 0.5) * ent;
    anelInterno.material.opacity = (0.15 + e * 0.45) * ent;

    // poeira subindo devagar
    const p = geoPoeira.attributes.position.array;
    for (let i = 0; i < QTD; i++) {
      p[i * 3 + 1] += 0.0016 + Math.sin(t + sementes[i]) * 0.0008;
      p[i * 3] += Math.cos(t * 0.5 + sementes[i]) * 0.0009;
      if (p[i * 3 + 1] > 6.5) p[i * 3 + 1] = 0;
    }
    geoPoeira.attributes.position.needsUpdate = true;

    composer.render();
    quadros++;

    if (medidor) {
      const pct = Math.round(100 - Math.abs(angulo) / PENDOR * 100);
      medidor.style.setProperty("--nivel", limitar(pct / 100).toFixed(3));
      medidor.dataset.estado = pct >= 97 ? "ok" : "";
      if (graus) {
        const texto = (Math.abs(angulo) * 180 / Math.PI).toFixed(1).replace(".", ",") + "°";
        if (graus.textContent !== texto) graus.textContent = texto;
      }
    }
  }

  function quadro() {
    if (!rodando) return;
    desenhar();
    idQuadro = requestAnimationFrame(quadro);
  }
  function ligar() {
    if (rodando || mqReduz.matches || !visivel || document.hidden) return;
    rodando = true;
    idQuadro = requestAnimationFrame(quadro);
  }
  function desligar() {
    rodando = false;
    cancelAnimationFrame(idQuadro);
  }

  new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting;
    visivel ? ligar() : desligar();
  }).observe(palco);
  document.addEventListener("visibilitychange", () => (document.hidden ? desligar() : ligar()));
  if ("ResizeObserver" in window) new ResizeObserver(dimensionar).observe(palco);
  else addEventListener("resize", dimensionar);

  dimensionar();
  // espera um quadro desenhado antes de trocar a foto pela cena, para não piscar
  requestAnimationFrame(() => {
    desenhar();
    raiz.classList.add("cena-pronta");
    ligar();
  });
}
