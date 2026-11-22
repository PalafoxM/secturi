
const container = document.querySelector('.login-parallax');
const fondoLogin = document.getElementById('login_random_background');

function seleccionarFondoLogin() {
  if (!fondoLogin) {
    return;
  }

  const fondos = (fondoLogin.dataset.backgrounds || '').split('|').filter(Boolean);
  if (!fondos.length) {
    return;
  }

  let fondoAnterior = '';

  try {
    fondoAnterior = window.sessionStorage.getItem('susi_login_background') || '';
  } catch (error) {
    fondoAnterior = '';
  }

  const fondosDisponibles = fondos.length > 1
    ? fondos.filter((fondo) => fondo !== fondoAnterior)
    : fondos;
  const indice = Math.floor(Math.random() * fondosDisponibles.length);
  const fondoSeleccionado = fondosDisponibles[indice];

  fondoLogin.src = fondoSeleccionado;

  try {
    window.sessionStorage.setItem('susi_login_background', fondoSeleccionado);
  } catch (error) {
    // El fondo sigue funcionando aunque el navegador bloquee sessionStorage.
  }
}

seleccionarFondoLogin();

const parallaxElements = document.querySelectorAll('.parallax');

let targetX = 0;
let targetY = 0;
let animationFrame;

function handleMovement(e) {
  const x = e.touches ? e.touches[0].clientX : e.clientX;
  const y = e.touches ? e.touches[0].clientY : e.clientY;

  const w = window.innerWidth / 2;
  const h = window.innerHeight / 2;

  targetX = (x - w) / w;
  targetY = (y - h) / h;

  if (!animationFrame) {
    animationFrame = requestAnimationFrame(updateParallax);
  }
}

function updateParallax() {
  parallaxElements.forEach((el) => {
    const depth = Number(el.getAttribute('data-depth')) || 1;
    const moveX = targetX * 10 * depth;
    const moveY = targetY * 10 * depth;

    el.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
  });

  animationFrame = null;
}

if (container) {
  container.addEventListener('mousemove', handleMovement);
  container.addEventListener('touchmove', handleMovement, { passive: true });
  container.addEventListener('mouseleave', function () {
    targetX = 0;
    targetY = 0;

    if (!animationFrame) {
      animationFrame = requestAnimationFrame(updateParallax);
    }
  });
}

function iniciarParticulasLogin() {
  const canvas = document.getElementById('login_particles');

  if (!canvas) {
    return;
  }

  const context = canvas.getContext('2d');
  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ancho = 0;
  let alto = 0;
  let escala = 1;
  let tiempoAnterior = 0;
  let copos = [];

  function cantidadCopos() {
    const area = ancho * alto;
    return Math.max(8, Math.min(15, Math.round(8 + (area / 2000000) * 7)));
  }

  function crearCopo(aleatorioEnPantalla) {
    const profundidad = 0.45 + Math.random() * 0.55;

    return {
      x: Math.random() * ancho,
      y: aleatorioEnPantalla ? Math.random() * alto : -20 - Math.random() * 100,
      radio: 0.9 + profundidad * 2.1 + Math.random() * 0.35,
      velocidadY: 0.16 + profundidad * 0.24 + Math.random() * 0.08,
      deriva: -0.025 + Math.random() * 0.05,
      faseBrisa: Math.random() * Math.PI * 2,
      frecuenciaBrisa: 0.00035 + Math.random() * 0.00055,
      fuerzaBrisa: 0.035 + profundidad * 0.075 + Math.random() * 0.035,
      opacidad: 0.2 + profundidad * 0.42 + Math.random() * 0.1,
      estiramiento: 0.82 + Math.random() * 0.3
    };
  }

  function ajustarCanvas() {
    const anchoAnterior = ancho;
    const altoAnterior = alto;
    ancho = window.innerWidth;
    alto = window.innerHeight;
    escala = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(ancho * escala);
    canvas.height = Math.round(alto * escala);
    canvas.style.width = ancho + 'px';
    canvas.style.height = alto + 'px';
    context.setTransform(escala, 0, 0, escala, 0, 0);

    const cantidad = cantidadCopos();
    if (!copos.length || !anchoAnterior || !altoAnterior) {
      copos = Array.from({ length: cantidad }, () => crearCopo(true));
      return;
    }

    copos.forEach((copo) => {
      copo.x = (copo.x / anchoAnterior) * ancho;
      copo.y = (copo.y / altoAnterior) * alto;
    });

    while (copos.length < cantidad) {
      copos.push(crearCopo(true));
    }
    if (copos.length > cantidad) {
      copos.length = cantidad;
    }
  }

  function dibujarCopo(copo) {
    const aparicion = Math.max(0, Math.min(1, (copo.y + 20) / 80));
    const desaparicion = Math.max(0, Math.min(1, (alto + 25 - copo.y) / 95));
    const opacidad = copo.opacidad * Math.min(aparicion, desaparicion);

    if (opacidad <= 0) {
      return;
    }

    context.save();
    context.translate(copo.x, copo.y);
    context.globalAlpha = opacidad;
    context.fillStyle = '#ffffff';
    context.shadowColor = 'rgba(255, 255, 255, 0.28)';
    context.shadowBlur = copo.radio * 1.5;
    context.beginPath();
    context.ellipse(0, 0, copo.radio, copo.radio * copo.estiramiento, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function dibujar() {
    context.clearRect(0, 0, ancho, alto);

    copos.forEach((copo) => {
      dibujarCopo(copo);
    });

    context.globalAlpha = 1;
  }

  function animar(tiempoActual) {
    const delta = tiempoAnterior
      ? Math.min(2.5, (tiempoActual - tiempoAnterior) / 16.667)
      : 1;
    tiempoAnterior = tiempoActual;

    copos.forEach((copo, indice) => {
      const brisa = Math.sin(
        tiempoActual * copo.frecuenciaBrisa + copo.faseBrisa
      ) * copo.fuerzaBrisa;

      copo.x += (copo.deriva + brisa) * delta;
      copo.y += copo.velocidadY * delta;

      const margen = 35;
      if (copo.y > alto + margen || copo.x < -margen || copo.x > ancho + margen) {
        copos[indice] = crearCopo(false);
      }
    });

    dibujar();
    window.requestAnimationFrame(animar);
  }

  ajustarCanvas();
  window.addEventListener('resize', ajustarCanvas);

  if (reducirMovimiento) {
    dibujar();
    return;
  }

  window.requestAnimationFrame(animar);
}

iniciarParticulasLogin();


function ocultarLoaderLogin() {
    const loader = document.getElementById('login_page_loader');

    if (!loader) {
        return;
    }

    loader.classList.add('is-hidden');

    setTimeout(() => {
        if (loader && loader.parentNode) {
            loader.parentNode.removeChild(loader);
        }
    }, 450);
}

function esperarImagenLogin(imagen) {
    return new Promise((resolve) => {
        const finalizar = () => {
            if (imagen.naturalWidth > 0 && typeof imagen.decode === 'function') {
                imagen.decode().catch(() => {}).finally(resolve);
                return;
            }

            resolve();
        };

        if (imagen.complete) {
            finalizar();
            return;
        }

        imagen.addEventListener('load', finalizar, { once: true });
        imagen.addEventListener('error', resolve, { once: true });
    });
}

const imagenesLogin = Array.from(document.querySelectorAll(
    '.login-parallax img, .login-brand-logos img'
));

Promise.all(imagenesLogin.map(esperarImagenLogin)).then(() => {
    requestAnimationFrame(() => {
        requestAnimationFrame(ocultarLoaderLogin);
    });
});



function iniciarGoogle() {
    $('#btn_login').hide();
    $('#btn_load').show();

    setTimeout(() => {
        window.location.href =  new URL('index.php/Auth/login', document.body.dataset.baseUrl).href;
    }, 300);
}



function mostrarLoginTradicional() {
    const accesoGoogle = document.getElementById('login_google_access');
    const accesoTradicional = document.getElementById('login_traditional_access');
    const botonAcceso = document.getElementById('mostrarLoginTradicionalBtn');

    accesoGoogle?.classList.add('is-hidden');
    accesoTradicional?.classList.add('is-active');
    accesoTradicional?.setAttribute('aria-hidden', 'false');

    if (botonAcceso) {
        botonAcceso.setAttribute('aria-label', 'Mostrar acceso con Google');
        botonAcceso.setAttribute('title', 'Acceso con Google');
    }

    window.setTimeout(() => document.getElementById('usuario')?.focus(), 50);
}

function mostrarLoginGoogle() {
    const accesoGoogle = document.getElementById('login_google_access');
    const accesoTradicional = document.getElementById('login_traditional_access');
    const botonAcceso = document.getElementById('mostrarLoginTradicionalBtn');

    accesoTradicional?.classList.remove('is-active');
    accesoTradicional?.setAttribute('aria-hidden', 'true');
    accesoGoogle?.classList.remove('is-hidden');

    if (botonAcceso) {
        botonAcceso.setAttribute('aria-label', 'Mostrar acceso con usuario y contraseña');
        botonAcceso.setAttribute('title', 'Acceso con usuario y contraseña');
    }
}

function alternarTipoLogin() {
    const accesoTradicional = document.getElementById('login_traditional_access');

    if (accesoTradicional?.classList.contains('is-active')) {
        mostrarLoginGoogle();
        return;
    }

    mostrarLoginTradicional();
}

function alternarVisibilidadContrasenia() {
    const input = document.getElementById('contrasenia');
    const boton = document.getElementById('toggleLoginPassword');

    if (!input || !boton) {
        return;
    }

    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    boton.setAttribute('aria-pressed', mostrar ? 'true' : 'false');
    boton.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
    boton.setAttribute('title', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
}

function renovarCaptchaLogin(enfocar = false) {
    const imagen = document.getElementById('loginCaptchaImage');
    const input = document.getElementById('loginCaptcha');

    if (imagen) {
        const url = new URL('index.php/Login/captcha', document.body.dataset.baseUrl);
        url.searchParams.set('refresh', '1');
        url.searchParams.set('_', Date.now().toString());
        imagen.src = url.href;
    }

    if (input) {
        input.value = '';
        if (enfocar) {
            input.focus();
        }
    }
}

async function iniciarLoginTradicional(event) {
    event.preventDefault();

    const usuario = document.getElementById('usuario')?.value.trim() || '';
    const contrasenia = document.getElementById('contrasenia')?.value || '';
    const captcha = document.getElementById('loginCaptcha')?.value.trim().toUpperCase() || '';
    const boton = document.getElementById('btnTraditionalLogin');

    if (!usuario || !contrasenia || !captcha) {
        Swal.fire('Atención', 'Ingresa tu usuario, contraseña y código de seguridad.', 'warning');
        return;
    }

    const textoOriginal = boton?.innerHTML || 'Ingresar';

    if (boton) {
        boton.disabled = true;
        boton.innerHTML = '<span class="spinner-border" aria-hidden="true"></span> Validando...';
    }

    try {
        const datos = new URLSearchParams({ usuario, contrasenia, captcha });
        const respuestaHttp = await fetch(
            new URL('index.php/Login/validar_usuario', document.body.dataset.baseUrl).href,
            {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: datos.toString()
            }
        );

        let response;
        try {
            response = await respuestaHttp.json();
        } catch (errorJson) {
            throw new Error('El servidor devolvió una respuesta no válida.');
        }

        if (response.renovar_captcha) {
            renovarCaptchaLogin(true);
        }

        if (response.error) {
            Swal.fire(
                respuestaHttp.status === 429 ? 'Acceso temporalmente bloqueado' : 'No fue posible ingresar',
                response.respuesta || 'Verifica tus credenciales y el código de seguridad.',
                respuestaHttp.status === 429 ? 'warning' : 'error'
            );
            return;
        }

        if (!respuestaHttp.ok) {
            throw new Error('Respuesta HTTP ' + respuestaHttp.status);
        }

        await Swal.fire({
            title: 'Acceso correcto',
            text: 'Bienvenida, persona servidora pública.',
            icon: 'success',
            timer: 1100,
            showConfirmButton: false
        });

        window.location.href = new URL('index.php/Inicio', document.body.dataset.baseUrl).href;
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        Swal.fire('Error de conexión', 'No fue posible validar tus credenciales. Inténtalo nuevamente.', 'error');
    } finally {
        if (boton) {
            boton.disabled = false;
            boton.innerHTML = textoOriginal;
        }
    }
}

document.getElementById('mostrarLoginTradicionalBtn')
    ?.addEventListener('click', alternarTipoLogin);

document.getElementById('mostrarLoginTradicionalBtn')
    ?.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            alternarTipoLogin();
        }
    });

document.getElementById('mostrarLoginGoogleBtn')
    ?.addEventListener('click', mostrarLoginGoogle);

document.getElementById('toggleLoginPassword')
    ?.addEventListener('click', alternarVisibilidadContrasenia);

document.getElementById('refreshLoginCaptcha')
    ?.addEventListener('click', function() {
        renovarCaptchaLogin(true);
    });

document.getElementById('loginTraditionalForm')
    ?.addEventListener('submit', iniciarLoginTradicional);

document.getElementById('iniciarGoogleBtn')
    ?.addEventListener('click', iniciarGoogle);


