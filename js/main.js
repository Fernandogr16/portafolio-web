/* ==========================================================================
   Portafolio · Fernando Enrique Gómez Rodríguez
   main.js — JavaScript Vanilla (ES6+), sin dependencias externas

   Índice
   00. Utilidades y datos del perfil
   01. Animaciones .reveal, encabezado .is-scrolled y navegación activa
   02. Menú móvil accesible
   03. Terminal CLI interactiva
   04. Filtro dinámico de proyectos
   05. Modal técnico <dialog>
   06. Calculadora de subneteo IPv4 / CIDR
   07. Formulario de contacto
   08. Fondo de topología de red (canvas del Hero)
   09. Barra de progreso de lectura y línea de tiempo progresiva
   10. Tarjetas: spotlight, tilt 3D y badges en cascada
   11. Arranque
   ========================================================================== */

'use strict';

/* ==========================================================================
   00. UTILIDADES Y DATOS DEL PERFIL
   ========================================================================== */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopQuery = window.matchMedia('(min-width: 64em)');

/** Fuerza un reflow para reiniciar transiciones/animaciones CSS. */
const reflow = (el) => void el.offsetWidth;
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const random = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Datos reales del CV: una sola fuente para la terminal y otros módulos. */
const PROFILE = {
  name: 'Fernando Enrique Gómez Rodríguez',
  career: 'Ingeniería en Sistemas Computacionales · especialidad en Redes',
  school: 'Instituto Tecnológico Superior de Irapuato (ITESI)',
  semester: '9.º semestre · egreso esperado: diciembre 2027',
  location: 'Irapuato, Guanajuato · disponible para reubicación, remoto o híbrido',
  goal: 'Residencias profesionales (jun–dic 2027) o puesto junior en soporte de infraestructura y redes',
  email: 'fernandoenriquegr@gmail.com',
  github: 'https://github.com/Fernandogr16',
  githubUser: 'Fernandogr16',
  cv: 'docs/01_CV_Harvard_Gomez_Rodriguez_Fernando_Enrique.pdf',
  projects: [
    { name: 'Nube Privada con OpenStack', category: 'Redes e Infraestructura', date: 'May–Jun 2026', stack: 'OpenStack, Ubuntu Server, VirtualBox, Horizon' },
    { name: 'Topologías LAN/WAN y Seguridad', category: 'Redes e Infraestructura', date: '2026', stack: 'Cisco IOS, OSPF/OSPFv3, EIGRP, VLSM, VLANs, IPv6, SSH' },
    { name: 'Videollamadas P2P y Servidor VoIP', category: 'Desarrollo Web / VoIP', date: 'Feb–Mar 2026', stack: 'Node.js, Socket.io, WebRTC, Asterisk, Zoiper' },
    { name: 'Brazo Robótico por Gestos', category: 'Hardware / IA', date: 'Oct–Dic 2025', stack: 'Arduino Uno, servomotores, cámara' }
  ],
  certs: [
    { name: 'CCNA: Introducción a las Redes', issuer: 'Cisco Networking Academy', date: '03 jun 2026', id: 'bf409b7d-6d11-4a16-9cd4-641014193fac' },
    { name: 'Fundamentos de Linux', issuer: 'Cisco Networking Academy', date: '08 jul 2026', id: '091f8ad3-2239-4cbc-8b81-3e33b3c931e7' }
  ],
  skills: {
    'Redes': 'Cisco IOS, OSPF, OSPFv3, EIGRP, VLANs, subneteo IPv4/VLSM, IPv6, SSH',
    'Sistemas': 'Ubuntu Server, Linux (administración básica), OpenStack, VirtualBox',
    'VoIP/Hardware': 'Asterisk, Zoiper, Arduino',
    'Programación': 'Python, C#, JavaScript, Node.js, HTML, CSS, SQL, SQL Server',
    'Herramientas': 'Git, GitHub, Visual Studio Code, TryHackMe'
  }
};

/* ==========================================================================
   01. REVEAL, ENCABEZADO Y NAVEGACIÓN ACTIVA
   ========================================================================== */
let revealObserver = null;

function initReveal() {
  const items = $$('.reveal');
  if (!items.length) return;

  // Sin IntersectionObserver o con movimiento reducido: no se activa .js y todo queda visible.
  if (!('IntersectionObserver' in window) || prefersReducedMotion.matches) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  // Retraso escalonado entre hermanos (máx. 4 pasos) para un efecto en cascada sutil.
  items.forEach((el) => {
    const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('reveal')) : [el];
    const index = Math.min(siblings.indexOf(el), 4);
    el.style.setProperty('--reveal-delay', `${index * 80}ms`);
  });

  document.documentElement.classList.add('js');

  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach((el) => revealObserver.observe(el));
}

function initHeaderShadow() {
  const header = $('.site-header');
  if (!header) return;

  if (!('IntersectionObserver' in window)) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return;
  }

  // Centinela de 1px al inicio del documento: cuando deja de verse, el usuario ya hizo scroll.
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none;';
  document.body.prepend(sentinel);

  new IntersectionObserver(([entry]) => {
    header.classList.toggle('is-scrolled', !entry.isIntersecting);
  }).observe(sentinel);
}

function initActiveNav() {
  const links = $$('[data-nav-link]');
  const sections = links
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter(Boolean);
  if (!sections.length || !('IntersectionObserver' in window)) return;

  const setActive = (id) => {
    links.forEach((link) => {
      const isCurrent = link.hash === `#${id}`;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  // Una sección es "activa" cuando cruza la franja central del viewport.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach((section) => observer.observe(section));

  // Caso borde: al llegar al final de la página se marca la última sección (Contacto).
  window.addEventListener('scroll', () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) setActive(sections[sections.length - 1].id);
  }, { passive: true });
}

/* ==========================================================================
   02. MENÚ MÓVIL ACCESIBLE
   ========================================================================== */
function initMobileNav() {
  const toggle = $('[data-nav-toggle]');
  const menu = $('[data-nav-menu]');
  if (!toggle || !menu) return;

  const label = $('.visually-hidden', toggle);
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const setOpen = (open, { returnFocus = false } = {}) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';

    if (open) {
      // La transición de "visibility" mantiene el panel oculto en el instante 0;
      // se espera un momento para que sea enfocable y se mueve el foco al primer enlace.
      setTimeout(() => { if (isOpen()) $('a', menu)?.focus({ preventScroll: true }); }, 60);
    } else if (returnFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));

  // Cerrar al elegir cualquier enlace del menú (incluye "Descargar CV").
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a') && isOpen()) setOpen(false);
  });

  // Cerrar con Esc y devolver el foco al botón.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setOpen(false, { returnFocus: true });
  });

  // Cerrar al hacer clic sobre la capa oscura (fuera del panel y del botón).
  document.addEventListener('click', (event) => {
    if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });

  // Al pasar a escritorio el menú es horizontal: se limpia el estado móvil.
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches && isOpen()) setOpen(false);
  });
}

/* ==========================================================================
   03. TERMINAL CLI INTERACTIVA
   ========================================================================== */
function initTerminal() {
  const terminal = $('[data-terminal]');
  if (!terminal) return;

  const body = $('[data-terminal-body]', terminal);
  const output = $('[data-terminal-output]', terminal);
  const form = $('[data-terminal-form]', terminal);
  const input = $('[data-terminal-input]', terminal);
  const PROMPT = 'fernando@itesi:~$';
  const MAX_LINES = 250;

  const history = [];
  let historyIndex = 0;
  let draft = '';
  let busy = false;

  /* ---------- Salida ---------- */
  const scrollToEnd = () => { body.scrollTop = body.scrollHeight; };

  const trimOutput = () => {
    while (output.children.length > MAX_LINES) output.firstElementChild.remove();
  };

  /** Imprime una línea de texto plano (textContent: sin riesgo de inyección HTML). */
  const print = (text = '', type = '') => {
    const line = document.createElement('p');
    line.className = `terminal__line${type ? ` terminal__line--${type}` : ''}`;
    line.textContent = text === '' ? ' ' : text;
    output.append(line);
    trimOutput();
    scrollToEnd();
    return line;
  };

  /** Imprime una línea con un enlace externo seguro. */
  const printLink = (prefix, label, href, { external = true, download = false } = {}) => {
    const line = print(prefix);
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    if (external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    if (download) link.setAttribute('download', '');
    line.append(link);
    scrollToEnd();
  };

  const row = (left, right, width = 22) => `  ${left.padEnd(width)}${right}`;

  /* ---------- Comandos ---------- */
  const SECTIONS = { inicio: 'inicio', proyectos: 'proyectos', stack: 'stack', trayectoria: 'trayectoria', contacto: 'contacto' };

  const commands = {
    help: {
      description: 'Muestra esta ayuda',
      run() {
        print('Comandos disponibles:', 'accent');
        Object.entries(commands)
          .filter(([, cmd]) => !cmd.hidden)
          .forEach(([name, cmd]) => print(row(name, cmd.description)));
        print('');
        print('Atajos: ↑/↓ historial · Tab autocompletar · Ctrl+L limpiar', 'muted');
      }
    },
    whoami: {
      description: 'Quién soy',
      run() {
        print(PROFILE.name, 'accent');
        print(row('carrera', PROFILE.career, 12));
        print(row('escuela', PROFILE.school, 12));
        print(row('avance', PROFILE.semester, 12));
        print(row('ubicación', PROFILE.location, 12));
        print(row('objetivo', PROFILE.goal, 12));
      }
    },
    'show projects': {
      description: 'Lista mis proyectos académicos',
      run() {
        print('Proyectos académicos (4):', 'accent');
        PROFILE.projects.forEach((p, i) => {
          print(`  [${i + 1}] ${p.name}`, 'command');
          print(`      ${p.category} · ${p.date}`, 'muted');
          print(`      ${p.stack}`);
        });
        print('');
        print('Tip: escribe "cd proyectos" para ir a la sección.', 'muted');
      }
    },
    'show certs': {
      description: 'Certificaciones de Cisco Networking Academy',
      run() {
        print('Certificaciones verificadas:', 'accent');
        PROFILE.certs.forEach((c) => {
          print(`  ✔ ${c.name}`, 'success');
          print(`      ${c.issuer} · finalizado ${c.date}`, 'muted');
          print(`      Cert ID: ${c.id}`, 'muted');
        });
      }
    },
    'show version': {
      description: 'Resumen estilo Cisco IOS',
      run() {
        print('Fernando IOS Software, Versión 9.0 (9.º semestre) — RELEASE', 'accent');
        print('Plataforma: ISC · especialidad en Redes · ITESI');
        print(`Uptime: estudiando desde 2022 · próximo hito: residencias 2027`);
        print('Módulos cargados: CCNA-ITN, Linux-Essentials, OpenStack, Asterisk');
        print('Configuration register: 0x2102 (curiosidad activada)', 'muted');
      }
    },
    skills: {
      description: 'Stack tecnológico por categoría',
      run() {
        print('Stack tecnológico:', 'accent');
        Object.entries(PROFILE.skills).forEach(([area, list]) => print(row(area, list, 15)));
      }
    },
    'ping github': {
      description: 'Mide la latencia real a la API de GitHub',
      run: pingGithub
    },
    contact: {
      description: 'Datos de contacto',
      run() {
        print('Contacto:', 'accent');
        printLink('  correo    ', PROFILE.email, `mailto:${PROFILE.email}`, { external: false });
        printLink('  github    ', PROFILE.github.replace('https://', ''), PROFILE.github);
        print('  formulario → escribe "cd contacto"', 'muted');
      }
    },
    cv: {
      description: 'Descarga mi CV en PDF',
      run() {
        printLink('CV estilo Harvard: ', 'descargar PDF', PROFILE.cv, { download: true });
      }
    },
    ls: {
      description: 'Lista el directorio actual',
      run() {
        print('proyectos/  certificaciones/  stack/  cv.pdf  contacto.txt', 'accent');
      }
    },
    pwd: {
      description: 'Muestra el directorio actual',
      run() { print('/home/fernando'); }
    },
    cd: {
      description: 'Navega a una sección (cd proyectos)',
      run(args) {
        const target = SECTIONS[(args[0] || '').replace(/\/$/, '')];
        if (!target) {
          print(`cd: ${args[0] || '(vacío)'}: no existe. Opciones: ${Object.keys(SECTIONS).join(', ')}`, 'error');
          return;
        }
        print(`Navegando a /${target} ...`, 'muted');
        document.getElementById(target)?.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
      }
    },
    date: {
      description: 'Fecha y hora local',
      run() {
        print(new Date().toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short' }));
      }
    },
    echo: {
      description: 'Repite el texto indicado',
      run(args, raw) { print(raw.replace(/^echo\s*/i, '')); }
    },
    history: {
      description: 'Historial de comandos',
      run() {
        if (!history.length) { print('(historial vacío)', 'muted'); return; }
        history.forEach((cmd, i) => print(`  ${String(i + 1).padStart(3)}  ${cmd}`));
      }
    },
    clear: {
      description: 'Limpia la pantalla',
      run() { output.replaceChildren(); }
    },
    sudo: {
      hidden: true,
      description: '',
      run() { print('fernando no está en el archivo sudoers. Este incidente será reportado. 😉', 'warning'); }
    }
  };

  /* Alias para que el visitante no falle por variaciones comunes. */
  const ALIASES = {
    projects: 'show projects', 'show project': 'show projects', proyectos: 'show projects',
    certs: 'show certs', 'show cert': 'show certs', certificaciones: 'show certs',
    ping: 'ping github', 'ping github.com': 'ping github',
    contacto: 'contact', ayuda: 'help', '?': 'help', cls: 'clear', dir: 'ls',
    'show skills': 'skills', 'show ver': 'show version'
  };

  /** Resuelve el texto escrito a { name, args } buscando primero frases de varias palabras. */
  const resolve = (raw) => {
    const normalized = raw.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!normalized) return null;
    if (commands[normalized]) return { name: normalized, args: [] };
    if (ALIASES[normalized]) return { name: ALIASES[normalized], args: [] };

    const words = normalized.split(' ');
    for (let n = Math.min(words.length, 3); n > 0; n -= 1) {
      const head = words.slice(0, n).join(' ');
      const name = commands[head] ? head : ALIASES[head];
      if (name) return { name, args: words.slice(n) };
    }
    return { name: null, args: [], unknown: words[0] };
  };

  async function execute(raw) {
    const text = raw.trim();
    print(`${PROMPT} ${text}`, 'command');
    if (!text) return;

    if (history[history.length - 1] !== text) history.push(text);
    historyIndex = history.length;
    draft = '';

    const parsed = resolve(text);
    if (!parsed.name) {
      print(`${parsed.unknown}: comando no encontrado. Escribe "help" para ver la lista.`, 'error');
      return;
    }

    try {
      await commands[parsed.name].run(parsed.args, text);
    } catch (error) {
      print(`Error al ejecutar "${parsed.name}": ${error.message}`, 'error');
    }
  }

  /* ---------- ping github: latencia HTTPS real contra la API pública ---------- */
  async function pingGithub() {
    const url = `https://api.github.com/users/${PROFILE.githubUser}`;
    const attempts = 4;
    const times = [];
    let profileData = null;

    print(`PING api.github.com (perfil ${PROFILE.githubUser}) vía HTTPS — ${attempts} solicitudes:`, 'muted');

    for (let seq = 1; seq <= attempts; seq += 1) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const start = performance.now();
      try {
        const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
        const elapsed = Math.round(performance.now() - start);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        profileData = profileData || data;
        times.push(elapsed);
        print(`Respuesta de api.github.com: seq=${seq} estado=${response.status} tiempo=${elapsed} ms`, 'success');
      } catch (error) {
        const reason = error.name === 'AbortError' ? 'tiempo de espera agotado' : error.message;
        print(`Sin respuesta: seq=${seq} (${reason})`, 'error');
      } finally {
        clearTimeout(timeoutId);
      }
      if (seq < attempts) await sleep(400);
    }

    const loss = Math.round(((attempts - times.length) / attempts) * 100);
    print('');
    print(`--- estadísticas de ping a api.github.com ---`, 'muted');
    print(`${attempts} enviados, ${times.length} recibidos, ${loss}% de pérdida`);
    if (times.length) {
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      print(`rtt mín/prom/máx = ${Math.min(...times)}/${avg}/${Math.max(...times)} ms`);
    }
    if (profileData) {
      print(`Usuario: ${profileData.login} · repos públicos: ${profileData.public_repos} · seguidores: ${profileData.followers}`, 'accent');
    } else {
      print('No se pudo contactar a GitHub (¿sin conexión o límite de la API?).', 'warning');
    }
    printLink('Perfil: ', PROFILE.github.replace('https://', ''), PROFILE.github);
    print('Nota: el navegador no puede enviar ICMP; se mide el tiempo de ida y vuelta HTTPS.', 'muted');
  }

  /* ---------- Secuencia de arranque (boot) ---------- */
  // Mensajes basados en los proyectos y certificaciones reales del CV.
  const BOOT_SEQUENCE = [
    { text: 'Iniciando FernandoOS 9.0 (ISC · Redes)…' },
    { text: 'eth0: enlace activo 1000 Mb/s', status: true },
    { text: 'Cisco IOS: VLANs, VLSM y SSH', status: true },
    { text: 'OSPF/OSPFv3: vecinos FULL', status: true },
    { text: 'OpenStack: controlador + cómputo', status: true },
    { text: 'Asterisk: 2 softphones Zoiper', status: true },
    { text: 'NetAcad: CCNA-ITN · Linux', status: true }
  ];

  let bootState = 'idle';           // idle → running → done
  let skipBoot = false;
  let bootPromise = Promise.resolve();

  /** Crea una línea de arranque con marca de tiempo y espacio para el estado. */
  const bootLine = (time, text) => {
    const line = document.createElement('p');
    line.className = 'terminal__line terminal__line--boot';
    const left = document.createElement('span');
    left.className = 'terminal__boot-text';
    const stamp = document.createElement('span');
    stamp.className = 'terminal__time';
    stamp.textContent = `[${time.toFixed(3).padStart(8, ' ')}] `;
    left.append(stamp, text);
    const status = document.createElement('span');
    status.className = 'terminal__status';
    line.append(left, status);
    output.append(line);
    scrollToEnd();
    return status;
  };

  async function boot() {
    bootState = 'running';
    const wait = (ms) => (skipBoot ? Promise.resolve() : sleep(ms));

    // Se conservan las líneas de bienvenida del HTML para mostrarlas al final.
    const [lastLogin, ...welcome] = [...output.children];
    output.replaceChildren(...(lastLogin ? [lastLogin] : []));

    // Durante el arranque no se anuncia cada línea al lector de pantalla.
    output.setAttribute('aria-live', 'off');
    terminal.setAttribute('aria-busy', 'true');
    terminal.classList.add('is-booting');
    input.disabled = true;

    let clock = 0;
    for (const step of BOOT_SEQUENCE) {
      clock += random(0.06, 0.19);
      const status = bootLine(clock, step.text);
      if (step.status) {
        status.classList.add('terminal__status--pending');
        await wait(random(140, 320));
        status.classList.replace('terminal__status--pending', 'terminal__status--ok');
        status.textContent = '[ OK ]';
      } else {
        await wait(260);
      }
    }

    await wait(180);
    print('Sistema listo. Todos los servicios en línea.', 'success');
    output.append(...welcome);
    scrollToEnd();

    output.setAttribute('aria-live', 'polite');
    terminal.removeAttribute('aria-busy');
    terminal.classList.remove('is-booting');
    input.disabled = false;
    bootState = 'done';
  }

  const startBoot = () => {
    if (bootState !== 'idle') return;
    skipBoot = prefersReducedMotion.matches;   // con movimiento reducido: arranque instantáneo
    bootPromise = boot();
  };

  // El arranque comienza cuando la terminal entra en pantalla (en móvil está bajo el texto del Hero).
  if ('IntersectionObserver' in window) {
    const bootObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      bootObserver.disconnect();
      startBoot();
    }, { threshold: 0.35 });
    bootObserver.observe(terminal);
  } else {
    startBoot();
  }

  /** Ejecuta un comando bloqueando la entrada mientras termina (útil para ping). */
  async function run(raw, { keepFocus = true } = {}) {
    // Si el visitante interactúa durante el arranque, se completa al instante.
    if (bootState === 'running') {
      skipBoot = true;
      await bootPromise;
    } else if (bootState === 'idle') {
      bootState = 'done';          // ya interactuó: el arranque no borrará su salida después
    }
    if (busy) return;
    busy = true;
    input.disabled = true;
    terminal.setAttribute('aria-busy', 'true');
    try {
      await execute(raw);
    } finally {
      busy = false;
      input.disabled = false;
      terminal.removeAttribute('aria-busy');
      scrollToEnd();
      if (keepFocus) input.focus({ preventScroll: true });
    }
  }

  /* ---------- Eventos ---------- */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value;
    input.value = '';
    run(value);
  });

  input.addEventListener('keydown', (event) => {
    // Historial con flechas
    if (event.key === 'ArrowUp') {
      if (!history.length) return;
      event.preventDefault();
      if (historyIndex === history.length) draft = input.value;
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
      requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
    } else if (event.key === 'ArrowDown') {
      if (!history.length) return;
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = historyIndex === history.length ? draft : history[historyIndex];
    } else if (event.key === 'Tab' && input.value.trim()) {
      // Autocompletado: solo intercepta Tab si hay texto, para no atrapar el foco del teclado.
      const prefix = input.value.trim().toLowerCase();
      const matches = Object.keys(commands).filter((name) => !commands[name].hidden && name.startsWith(prefix));
      if (matches.length === 1) {
        event.preventDefault();
        input.value = `${matches[0]}${matches[0] === 'cd' ? ' ' : ''}`;
      } else if (matches.length > 1) {
        event.preventDefault();
        print(`${PROMPT} ${input.value}`, 'command');
        print(matches.join('   '), 'muted');
      }
    } else if (event.ctrlKey && event.key?.toLowerCase() === 'l') {
      event.preventDefault();
      output.replaceChildren();
    }
  });

  // Botones rápidos: no se mueve el foco al input para no abrir el teclado en móviles.
  $$('[data-command]', terminal).forEach((button) => {
    button.addEventListener('click', () => run(button.dataset.command, { keepFocus: false }));
  });

  // Clic en el cuerpo de la terminal enfoca el input (sin romper la selección de texto).
  // Durante el arranque, un clic lo completa al instante.
  body.addEventListener('click', (event) => {
    if (bootState === 'running') { skipBoot = true; return; }
    if (event.target.closest('a')) return;
    if (window.getSelection()?.toString()) return;
    input.focus({ preventScroll: true });
  });
}

/* ==========================================================================
   04. FILTRO DINÁMICO DE PROYECTOS
   ========================================================================== */
function initProjectFilter() {
  const buttons = $$('[data-filter]');
  const grid = $('[data-projects]');
  const status = $('[data-filter-status]');
  if (!buttons.length || !grid) return;

  const cards = $$('[data-category]', grid);
  const timers = new WeakMap();
  const DURATION = prefersReducedMotion.matches ? 0 : 300;
  let prepared = false;

  /**
   * Las tarjetas también son .reveal; la regla `.js .reveal.is-visible` tiene más
   * especificidad que `.project-card.is-hiding`. Antes del primer filtrado se retira
   * .reveal (la entrada ya ocurrió o se omite) para que la transición de filtrado mande.
   */
  const prepareCards = () => {
    if (prepared) return;
    prepared = true;
    cards.forEach((card) => {
      revealObserver?.unobserve(card);
      card.classList.remove('reveal', 'is-visible');
      card.style.removeProperty('--reveal-delay');
    });
  };

  const hideCard = (card) => {
    if (card.hidden) return;
    clearTimeout(timers.get(card));
    card.classList.add('is-hiding');
    timers.set(card, setTimeout(() => { card.hidden = true; }, DURATION));
  };

  const showCard = (card) => {
    clearTimeout(timers.get(card));
    if (card.hidden) {
      card.hidden = false;
      card.classList.add('is-hiding');
      reflow(card);
    }
    requestAnimationFrame(() => card.classList.remove('is-hiding'));
  };

  const applyFilter = (button) => {
    prepareCards();
    const filter = button.dataset.filter;

    buttons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    let visible = 0;
    cards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      if (match) { visible += 1; showCard(card); } else { hideCard(card); }
    });

    if (status) {
      const label = filter === 'all' ? 'todas las categorías' : button.textContent.trim();
      status.textContent = `Mostrando ${visible} de ${cards.length} proyectos: ${label}.`;
    }
  };

  buttons.forEach((button) => button.addEventListener('click', () => applyFilter(button)));
}

/* ==========================================================================
   05. MODAL TÉCNICO <dialog>
   ========================================================================== */
function initModals() {
  const supportsDialog = typeof HTMLDialogElement === 'function';

  $$('[data-modal]').forEach((dialog) => {
    let opener = null;

    const close = () => {
      if (supportsDialog && dialog.open) dialog.close();
      else { dialog.removeAttribute('open'); onClose(); }
    };

    const onClose = () => {
      document.body.classList.remove('modal-open');
      opener?.focus({ preventScroll: true });
      opener = null;
    };

    dialog.addEventListener('close', onClose);

    // Clic fuera del cuadro: el <dialog> no tiene padding, así que un clic cuyo
    // target es el propio dialog y cae fuera de su rectángulo es un clic en el backdrop.
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right &&
                     event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) close();
    });

    $$('[data-modal-close]', dialog).forEach((btn) => btn.addEventListener('click', close));

    // Respaldo de Esc para navegadores sin soporte nativo de <dialog>.
    if (!supportsDialog) {
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && dialog.hasAttribute('open')) close();
      });
    }

    dialog._open = (trigger) => {
      opener = trigger || document.activeElement;
      document.body.classList.add('modal-open');
      if (supportsDialog) dialog.showModal();
      else dialog.setAttribute('open', '');
      // Lleva el scroll interno al inicio y enfoca el botón de cerrar.
      const modalBody = $('.modal__body', dialog);
      if (modalBody) modalBody.scrollTop = 0;
      $('[data-modal-close]', dialog)?.focus({ preventScroll: true });
    };
  });

  $$('[data-modal-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      document.getElementById(trigger.dataset.modalOpen)?._open?.(trigger);
    });
  });
}

/* ==========================================================================
   06. CALCULADORA DE SUBNETEO IPv4 / CIDR
   ========================================================================== */

/** Octeto válido 0–255 sin ceros a la izquierda (evita ambigüedad octal: "010"). */
const OCTET = '(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const CIDR_REGEX = new RegExp(`^${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}\\/(3[0-2]|[12]?\\d)$`);

const intToIp = (n) => [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join('.');
const toBinary = (n) => [24, 16, 8, 0].map((shift) => ((n >>> shift) & 255).toString(2).padStart(8, '0')).join('.');
const inRange = (ip, base, prefix) => {
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  return ((ip & mask) >>> 0) === ((base & mask) >>> 0);
};
const ipToInt = (str) => str.split('.').reduce((acc, octet) => ((acc << 8) + Number(octet)) >>> 0, 0);

/**
 * Valida y calcula una subred IPv4.
 * @returns {{ ok: true, data: object } | { ok: false, error: string }}
 */
function calculateSubnet(rawValue) {
  const value = String(rawValue).replace(/\s+/g, '');

  if (!value) return { ok: false, error: 'Escribe una dirección IPv4 con prefijo, por ejemplo 192.168.10.0/26.' };
  if (!value.includes('/')) return { ok: false, error: 'Falta el prefijo CIDR. Agrega /n al final (de /0 a /32).' };

  const match = value.match(CIDR_REGEX);
  if (!match) {
    const [ipPart, prefixPart] = value.split('/');
    const prefixNum = Number(prefixPart);
    if (prefixPart === '' || !Number.isInteger(prefixNum) || prefixNum < 0 || prefixNum > 32) {
      return { ok: false, error: 'El prefijo debe ser un número entero entre /0 y /32.' };
    }
    const octets = ipPart.split('.');
    if (octets.length !== 4) return { ok: false, error: 'La dirección debe tener 4 octetos separados por puntos (A.B.C.D).' };
    return { ok: false, error: 'Cada octeto debe ser un número de 0 a 255, sin ceros a la izquierda.' };
  }

  const prefix = Number(match[5]);
  const ip = ipToInt(value.split('/')[0]);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const total = 2 ** (32 - prefix);

  let first;
  let last;
  let hosts;
  let broadcastLabel = intToIp(broadcast);

  if (prefix === 32) {
    // /32: ruta de host único (loopbacks, rutas estáticas a un host).
    first = network; last = network; hosts = 1;
    broadcastLabel = 'N/A (host único /32)';
  } else if (prefix === 31) {
    // /31: enlace punto a punto, ambas direcciones usables (RFC 3021).
    first = network; last = broadcast; hosts = 2;
    broadcastLabel = 'N/A (punto a punto, RFC 3021)';
  } else {
    first = network + 1; last = broadcast - 1; hosts = total - 2;
  }

  return {
    ok: true,
    data: {
      input: `${intToIp(ip)}/${prefix}`,
      network: `${intToIp(network)}/${prefix}`,
      mask: `${intToIp(mask)} (/${prefix})`,
      wildcard: intToIp(wildcard),
      broadcast: broadcastLabel,
      first: intToIp(first >>> 0),
      last: intToIp(last >>> 0),
      hosts: `${hosts.toLocaleString('es-MX')}${prefix <= 30 ? ` (de ${total.toLocaleString('es-MX')} direcciones)` : ''}`,
      type: classify(ip),
      binary: toBinary(mask)
    }
  };
}

/** Clase histórica (A–E) + tipo de dirección según los RFC de rangos especiales. */
function classify(ip) {
  const firstOctet = ip >>> 24;
  let ipClass;
  if (firstOctet < 128) ipClass = 'A';
  else if (firstOctet < 192) ipClass = 'B';
  else if (firstOctet < 224) ipClass = 'C';
  else if (firstOctet < 240) ipClass = 'D';
  else ipClass = 'E';

  const ranges = [
    ['10.0.0.0', 8, 'Privada (RFC 1918)'],
    ['172.16.0.0', 12, 'Privada (RFC 1918)'],
    ['192.168.0.0', 16, 'Privada (RFC 1918)'],
    ['127.0.0.0', 8, 'Loopback (RFC 1122)'],
    ['169.254.0.0', 16, 'Link-local / APIPA (RFC 3927)'],
    ['100.64.0.0', 10, 'CGNAT compartida (RFC 6598)'],
    ['0.0.0.0', 8, 'Red "esta red" (RFC 1122)'],
    ['255.255.255.255', 32, 'Broadcast limitado'],
    ['224.0.0.0', 4, 'Multicast (RFC 5771)'],
    ['240.0.0.0', 4, 'Reservada / experimental (RFC 1112)']
  ];

  const special = ranges.find(([base, prefix]) => inRange(ip, ipToInt(base), prefix));
  return `Clase ${ipClass} · ${special ? special[2] : 'Pública'}`;
}

function initSubnetCalculator() {
  const form = $('[data-subnet-form]');
  if (!form) return;

  const input = $('[data-subnet-input]', form);
  const errorBox = $('[data-subnet-error]', form);
  const result = $('[data-subnet-result]');
  const fields = result ? $$('[data-result]', result) : [];

  const setError = (message) => {
    errorBox.textContent = message;
    input.setAttribute('aria-invalid', 'true');
  };

  const clearError = () => {
    errorBox.textContent = '';
    input.removeAttribute('aria-invalid');
  };

  const render = (data) => {
    fields.forEach((dd) => { dd.textContent = data ? data[dd.dataset.result] : '—'; });
    if (!data || !result || prefersReducedMotion.matches) return;
    result.classList.remove('is-updated');
    reflow(result);
    result.classList.add('is-updated');
  };

  /** showErrors=false durante la escritura: calcula en vivo sin anunciar errores a cada tecla. */
  const compute = ({ showErrors = true } = {}) => {
    const outcome = calculateSubnet(input.value);
    if (outcome.ok) {
      clearError();
      render(outcome.data);
      return true;
    }
    if (showErrors) {
      setError(outcome.error);
      render(null);
    }
    return false;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!compute()) input.focus();
  });

  let debounceId;
  input.addEventListener('input', () => {
    clearTimeout(debounceId);
    debounceId = setTimeout(() => compute({ showErrors: false }), 250);
  });

  input.addEventListener('blur', () => {
    if (input.value.trim()) compute();
  });

  $$('[data-cidr-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      input.value = button.dataset.cidrPreset;
      compute();
    });
  });

  result?.addEventListener('animationend', () => result.classList.remove('is-updated'));

  // Cálculo inicial con el valor por defecto (192.168.10.0/26).
  compute();
}

/* ==========================================================================
   07. FORMULARIO DE CONTACTO
   ========================================================================== */
function initContactForm() {
  const form = $('[data-contact-form]');
  if (!form) return;

  const status = $('[data-form-status]', form);
  const counter = $('[data-char-count]', form);
  const message = form.elements.message;
  const maxLength = Number(message?.getAttribute('maxlength')) || 1000;
  let submitted = false;

  const NAME_REGEX = /^[\p{L}][\p{L}\s'.-]*$/u;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const validators = {
    name(value) {
      if (!value) return 'Escribe tu nombre.';
      if (value.length < 2) return 'El nombre debe tener al menos 2 caracteres.';
      if (!NAME_REGEX.test(value)) return 'El nombre solo puede contener letras, espacios, puntos o guiones.';
      return '';
    },
    email(value) {
      if (!value) return 'Escribe tu correo electrónico.';
      if (!EMAIL_REGEX.test(value)) return 'Escribe un correo válido, por ejemplo nombre@dominio.com.';
      return '';
    },
    message(value) {
      if (!value) return 'Escribe tu mensaje.';
      if (value.length < 10) return `El mensaje debe tener al menos 10 caracteres (llevas ${value.length}).`;
      if (value.length > maxLength) return `El mensaje no puede superar ${maxLength} caracteres.`;
      return '';
    }
  };

  const validateField = (name) => {
    const field = form.elements[name];
    const errorBox = $(`[data-error-for="${name}"]`, form);
    const error = validators[name](field.value.trim());
    if (error) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    if (errorBox) errorBox.textContent = error;
    return !error;
  };

  const setStatus = (text, type) => {
    status.textContent = text;
    status.classList.toggle('is-success', type === 'success');
    status.classList.toggle('is-error', type === 'error');
  };

  const updateCounter = () => {
    if (!counter || !message) return;
    const length = message.value.length;
    counter.textContent = `${length} / ${maxLength}`;
    counter.style.color = length >= maxLength * 0.9 ? 'var(--warning)' : '';
  };

  message?.addEventListener('input', updateCounter);
  updateCounter();

  Object.keys(validators).forEach((name) => {
    const field = form.elements[name];
    // Valida al salir del campo y, tras el primer intento de envío o con error visible, mientras se escribe.
    field.addEventListener('blur', () => { if (field.value.trim() || submitted) validateField(name); });
    field.addEventListener('input', () => {
      if (submitted || field.getAttribute('aria-invalid') === 'true') validateField(name);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitted = true;

    const results = Object.keys(validators).map((name) => [name, validateField(name)]);
    const firstInvalid = results.find(([, valid]) => !valid);

    if (firstInvalid) {
      setStatus('Revisa los campos marcados antes de enviar.', 'error');
      form.elements[firstInvalid[0]].focus();
      return;
    }

    // Sin backend: se prepara el correo y se abre el cliente de correo del visitante.
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value;
    const body = `${message.value.trim()}\n\n— ${name}\n${email}`;
    const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(`[Portafolio] ${subject}`)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;

    setStatus(`¡Gracias, ${name.split(' ')[0]}! Se abrió tu aplicación de correo con el mensaje listo; solo presiona "Enviar". Si no se abrió, escríbeme a ${PROFILE.email}.`, 'success');
    form.reset();
    submitted = false;
    updateCounter();
    Object.keys(validators).forEach((fieldName) => form.elements[fieldName].removeAttribute('aria-invalid'));
  });
}

/* ==========================================================================
   08. FONDO DE TOPOLOGÍA DE RED (CANVAS 2D DEL HERO)
   Nodos que derivan lentamente, enlaces por proximidad y "paquetes" que viajan
   salto a salto entre nodos. El cursor aparta los nodos y crea enlaces temporales.
   Rendimiento: se pausa fuera de pantalla o con la pestaña oculta, limita el DPR
   a 2 y ajusta la cantidad de nodos al área. Con prefers-reduced-motion o
   ahorro de datos se dibuja un único cuadro estático.
   ========================================================================== */
function initNetworkCanvas() {
  const hero = $('.hero');
  if (!hero) return;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;

  canvas.className = 'hero__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const RGB = { link: '143, 155, 189', node: '204, 214, 246', accent: '100, 255, 218', blue: '122, 162, 247' };
  const POINTER_RADIUS = 150;
  const MAX_PACKETS = 14;

  const pointer = { x: 0, y: 0, active: false };
  let width = 0;
  let height = 0;
  let linkDistance = 140;
  let nodes = [];
  let packets = [];
  let frameId = 0;
  let lastTime = 0;
  let spawnIn = 0;
  let inView = true;

  const isStatic = () => prefersReducedMotion.matches || navigator.connection?.saveData === true;
  const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

  const createNode = () => ({
    x: random(0, width),
    y: random(0, height),
    vx: random(-0.18, 0.18),
    vy: random(-0.18, 0.18),
    hub: Math.random() < 0.14,     // ~14 % son "routers" (más visibles)
    pulse: 0
  });

  const neighborsOf = (node, exclude) => {
    const max = linkDistance * linkDistance;
    return nodes.filter((n) => n !== node && n !== exclude && dist2(n, node) < max);
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reescala posiciones existentes para no "saltar" al cambiar de tamaño.
    if (width && height) {
      nodes.forEach((n) => { n.x *= rect.width / width; n.y *= rect.height / height; });
    }
    width = rect.width;
    height = rect.height;
    linkDistance = clamp(width / 8, 110, 170);

    const target = Math.round(clamp((width * height) / 15000, 16, 70));
    while (nodes.length < target) nodes.push(createNode());
    if (nodes.length > target) { nodes.length = target; packets = []; }

    if (!frameId) draw();
  }

  function spawnPacket() {
    if (packets.length >= MAX_PACKETS || !nodes.length) return;
    const from = pick(nodes);
    const options = neighborsOf(from);
    if (!options.length) return;
    packets.push({
      from,
      to: pick(options),
      t: 0,
      speed: random(0.008, 0.016),
      hops: Math.floor(random(1, 4)),          // ruta de 1 a 3 saltos extra
      rgb: Math.random() < 0.75 ? RGB.accent : RGB.blue
    });
  }

  function update(dt) {
    for (const n of nodes) {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.x < 0 || n.x > width) { n.vx *= -1; n.x = clamp(n.x, 0, width); }
      if (n.y < 0 || n.y > height) { n.vy *= -1; n.y = clamp(n.y, 0, height); }

      // El cursor aparta suavemente los nodos cercanos.
      if (pointer.active) {
        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.1 && d < POINTER_RADIUS) {
          const force = (1 - d / POINTER_RADIUS) * 0.9 * dt;
          n.x += (dx / d) * force;
          n.y += (dy / d) * force;
        }
      }
      n.pulse = Math.max(0, n.pulse - 0.025 * dt);
    }

    spawnIn -= dt * 16.67;
    if (spawnIn <= 0) {
      spawnPacket();
      spawnIn = random(220, 520);
    }

    const maxLink = (linkDistance * 1.2) ** 2;
    packets = packets.filter((p) => {
      if (dist2(p.from, p.to) > maxLink) return false;         // el enlace "se cayó"
      p.t += p.speed * dt;
      if (p.t < 1) return true;

      p.to.pulse = 1;                                          // el nodo destino "recibe" el paquete
      if (p.hops > 0) {
        const next = neighborsOf(p.to, p.from);
        if (next.length) {
          p.from = p.to;
          p.to = pick(next);
          p.t = 0;
          p.hops -= 1;
          return true;
        }
      }
      return false;
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const max = linkDistance * linkDistance;
    ctx.lineWidth = 1;

    // Enlaces entre nodos cercanos (opacidad según distancia)
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const d2 = dist2(a, b);
        if (d2 >= max) continue;
        const alpha = (1 - Math.sqrt(d2) / linkDistance) * 0.3;
        ctx.strokeStyle = `rgba(${RGB.link}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // Enlaces temporales hacia el cursor
    if (pointer.active) {
      for (const n of nodes) {
        const d = Math.sqrt(dist2(n, pointer));
        if (d >= POINTER_RADIUS + 20) continue;
        ctx.strokeStyle = `rgba(${RGB.accent}, ${((1 - d / (POINTER_RADIUS + 20)) * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
      }
    }

    // Paquetes en tránsito (halo + núcleo; sin shadowBlur, que es costoso)
    for (const p of packets) {
      const x = p.from.x + (p.to.x - p.from.x) * p.t;
      const y = p.from.y + (p.to.y - p.from.y) * p.t;
      ctx.fillStyle = `rgba(${p.rgb}, 0.16)`;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(${p.rgb}, 0.95)`;
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nodos: routers con anillo; pulso expansivo al recibir un paquete
    for (const n of nodes) {
      if (n.pulse > 0) {
        ctx.strokeStyle = `rgba(${RGB.accent}, ${(n.pulse * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 4 + (1 - n.pulse) * 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (n.hub) {
        ctx.fillStyle = `rgba(${RGB.accent}, 0.75)`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${RGB.accent}, ${(0.22 + n.pulse * 0.4).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 5.5, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${RGB.node}, ${(0.42 + n.pulse * 0.5).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop(time) {
    // dt normalizado a 60 fps; se limita para evitar saltos tras pausas.
    const dt = lastTime ? Math.min(3, (time - lastTime) / 16.67) : 1;
    lastTime = time;
    update(dt);
    draw();
    frameId = requestAnimationFrame(loop);
  }

  const start = () => {
    if (frameId || isStatic() || !inView || document.hidden) return;
    lastTime = 0;
    frameId = requestAnimationFrame(loop);
  };

  const stop = () => {
    cancelAnimationFrame(frameId);
    frameId = 0;
  };

  // Interacción con el cursor (solo ratón/lápiz; en táctil no aporta y gasta batería).
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.active = false; });

  // Pausa cuando el Hero no se ve o la pestaña está oculta.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start(); else stop();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  prefersReducedMotion.addEventListener('change', () => {
    if (isStatic()) { stop(); packets = []; draw(); } else { start(); }
  });

  // Redimensionado eficiente: un solo recálculo por cuadro.
  let resizeFrame = 0;
  const scheduleResize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resize);
  };
  if ('ResizeObserver' in window) new ResizeObserver(scheduleResize).observe(canvas);
  else window.addEventListener('resize', scheduleResize);

  resize();
  requestAnimationFrame(() => canvas.classList.add('is-ready'));   // aparición con fade
  start();
}

/* ==========================================================================
   09. BARRA DE PROGRESO DE LECTURA Y LÍNEA DE TIEMPO PROGRESIVA
   Un solo listener de scroll, limitado a un cálculo por cuadro (rAF).
   ========================================================================== */
function initScrollEffects() {
  const header = $('.site-header');
  let bar = null;

  if (header) {
    const track = document.createElement('div');
    track.className = 'scroll-progress';
    track.setAttribute('aria-hidden', 'true');
    bar = document.createElement('span');
    bar.className = 'scroll-progress__bar';
    track.append(bar);
    header.append(track);
  }

  const timeline = $('.timeline');
  const items = timeline ? $$('.timeline__item', timeline) : [];
  let ticking = false;

  const update = () => {
    ticking = false;
    const viewport = window.innerHeight;

    if (bar) {
      const max = document.documentElement.scrollHeight - viewport;
      const progress = max > 0 ? clamp(window.scrollY / max) : 0;
      bar.style.setProperty('--scroll-progress', progress.toFixed(4));
    }

    if (timeline) {
      // La línea se "llena" hasta el 60 % de la altura de la ventana.
      const anchor = viewport * 0.6;
      const rect = timeline.getBoundingClientRect();
      const progress = clamp((anchor - rect.top) / rect.height);
      timeline.style.setProperty('--timeline-progress', progress.toFixed(4));
      items.forEach((item) => {
        item.classList.toggle('is-active', item.getBoundingClientRect().top + 10 <= anchor);
      });
    }
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();
}

/* ==========================================================================
   10. TARJETAS: SPOTLIGHT, TILT 3D Y BADGES EN CASCADA
   ========================================================================== */
function initCardEffects() {
  // Índice de cada badge para el encendido escalonado (transition-delay en CSS).
  $$('.tech-list').forEach((list) => {
    [...list.children].forEach((li, i) => li.style.setProperty('--i', String(Math.min(i, 10))));
  });

  // Spotlight y tilt solo con ratón real (en táctil no hay "hover").
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!finePointer.matches) return;

  const MAX_TILT = 6;   // grados: sutil a propósito
  const cards = $$('.project-card__inner, .stack-card, .cert-card');

  cards.forEach((card) => {
    const canTilt = !card.classList.contains('cert-card');   // certificados: solo spotlight
    let rect = null;
    let scrollAtEnter = 0;
    let frame = 0;
    let lastEvent = null;

    const apply = () => {
      frame = 0;
      if (!rect || !lastEvent) return;
      // Se usa el rectángulo medido al entrar (sin inclinación) para evitar vibraciones.
      const top = rect.top - (window.scrollY - scrollAtEnter);
      const x = lastEvent.clientX - rect.left;
      const y = lastEvent.clientY - top;
      card.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
      card.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);

      if (canTilt && !prefersReducedMotion.matches) {
        const px = clamp(x / rect.width) - 0.5;
        const py = clamp(y / rect.height) - 0.5;
        card.style.setProperty('--tilt-x', `${(-py * MAX_TILT).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(px * MAX_TILT).toFixed(2)}deg`);
      }
    };

    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      rect = card.getBoundingClientRect();
      scrollAtEnter = window.scrollY;
      card.classList.add('is-tilting');
    });

    card.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      if (!rect) { rect = card.getBoundingClientRect(); scrollAtEnter = window.scrollY; card.classList.add('is-tilting'); }
      lastEvent = event;
      if (!frame) frame = requestAnimationFrame(apply);
    });

    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      frame = 0;
      rect = null;
      card.classList.remove('is-tilting');      // vuelve a la posición con transición suave
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}

/* ==========================================================================
   11. ARRANQUE
   ========================================================================== */
function initYear() {
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
}

function init() {
  initReveal();
  initHeaderShadow();
  initActiveNav();
  initMobileNav();
  initTerminal();
  initProjectFilter();
  initModals();
  initSubnetCalculator();
  initContactForm();
  initNetworkCanvas();
  initScrollEffects();
  initCardEffects();
  initYear();
}

// El script se carga con "defer", pero se protege por si se incluye sin él.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
