(() => {
  const N = window.NEGOCIO, P = N.productos;
  const $ = s => document.querySelector(s);
  const money = n => "$" + Math.round(n).toLocaleString("es-AR");
  const KEY = "cart2-" + N.nombre;
  const EXTRAS = N.extras || [{ n: "Bacon extra", p: 1200 }, { n: "Cheddar extra", p: 900 }, { n: "Huevo frito", p: 800 }, { n: "Papas chicas", p: 2000 }];
  const PAGOS = N.pagos || ["Efectivo", "Transferencia", "Tarjeta"];
  const HORAS = ["Lo antes posible", "En 30 min", "En 1 hora"];
  const R = N.resenas;
  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ic = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    pin: ic('<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    wa: ic('<path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.6A9 9 0 1 1 21 12z"/><path d="M9 9c.5 3 2.5 5 6 6l1.2-1.5-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2z"/>'),
    ig: ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>')
  };
  const G = `<svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.1 29.3 36 24 36a12 12 0 1 1 7.9-21l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.7-.4-4z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 31.9 15l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C41 35.2 44 30 44 24c0-1.3-.1-2.7-.4-4z"/></svg>`;

  /* ---------- Tema ---------- */
  const st = document.documentElement.style;
  st.setProperty("--bg", N.colores.fondo); st.setProperty("--ac", N.colores.acento); st.setProperty("--tx", N.colores.texto);
  document.title = N.nombre + " · " + N.eslogan;
  $("meta[name=theme-color]").content = N.colores.fondo;
  $("#logo").innerHTML = /[./]/.test(N.logo) ? `<img src="${N.logo}" alt="">` : N.logo;
  $("#brand").textContent = N.nombre;
  $("#eslogan").textContent = N.eslogan;

  /* ---------- Estado ---------- */
  let cart = [], f = { entrega: "retiro", cliente: "", dir: "", ref: "", pago: PAGOS[0], hora: HORAS[0] };
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const byId = id => P.find(p => p.id === id);
  cart = cart.filter(l => byId(l.id));
  const unit = l => byId(l.id).precio + l.ex.reduce((a, i) => a + (EXTRAS[i] ? EXTRAS[i].p : 0), 0);
  const count = () => cart.reduce((a, l) => a + l.q, 0);
  const totals = () => { const sub = cart.reduce((a, l) => a + unit(l) * l.q, 0), env = f.entrega === "envio" ? (N.envio || 0) : 0; return { sub, env, total: sub + env }; };
  const art = p => `<div class="art${p.foto ? "" : " noimg"}" data-e="${p.emoji || "🍔"}">${p.foto ? `<img src="${p.foto}" alt="${p.nombre}" loading="lazy" onerror="this.parentNode.classList.add('noimg')">` : ""}</div>`;
  let tt;
  const toast = (m, ms = 1800) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), ms); };
  function addLine(id, q, ex, nota) {
    const k = id + "|" + ex.join(",") + "|" + nota, l = cart.find(x => x.k === k);
    l ? l.q += q : cart.push({ k, id, q, ex, nota }); save(); refresh();
  }

  /* ---------- Horarios / abierto ahora ---------- */
  const HS = N.horariosSemana;
  const mins = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  function estado() {
    if (!HS) return null;
    const n = new Date(), d = n.getDay(), cur = n.getHours() * 60 + n.getMinutes();
    const rg = i => HS[i] ? HS[i].split("-").map(mins) : null;
    const t = rg(d), y = rg((d + 6) % 7);
    if (t && (t[1] > t[0] ? cur >= t[0] && cur < t[1] : cur >= t[0])) return { open: true, txt: "Abierto ahora · hasta " + HS[d].split("-")[1] };
    if (y && y[1] < y[0] && cur < y[1]) return { open: true, txt: "Abierto ahora · hasta " + HS[(d + 6) % 7].split("-")[1] };
    for (let k = 0; k < 7; k++) { const i = (d + k) % 7, r = rg(i); if (r && (k > 0 || cur < r[0])) return { open: false, txt: "Cerrado · abre " + (k === 0 ? "hoy" : k === 1 ? "mañana" : DIAS[i].toLowerCase()) + " " + HS[i].split("-")[0] }; }
    return { open: false, txt: "Cerrado" };
  }

  /* ---------- Hero ---------- */
  const tops = P.slice(0, 5); let cur = 0, timer;
  $("#slides").innerHTML = tops.map((p, i) => `<div class="slide${i ? "" : " on"}">${art(p)}</div>`).join("");
  $("#dots").innerHTML = tops.map((_, i) => `<i data-i="${i}"></i>`).join("");
  function show(i) {
    cur = (i + tops.length) % tops.length;
    const p = tops[cur], box = document.querySelector(".hero-in");
    document.querySelectorAll(".slide").forEach((s, k) => { s.classList.toggle("on", k === cur); const im = s.querySelector("img"); if (im) { im.style.animation = "none"; im.offsetWidth; im.style.animation = ""; } });
    document.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === cur));
    box.classList.add("fade");
    setTimeout(() => { $("#hName").textContent = p.nombre; $("#hDesc").textContent = p.desc; $("#hPrice").textContent = money(p.precio); box.classList.remove("fade"); }, 250);
  }
  const play = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 5500); };
  $("#dots").onclick = e => { if (e.target.dataset.i) { show(+e.target.dataset.i); play(); } };
  $("#hBtn").onclick = () => openItem(tops[cur].id);
  show(0); play();

  /* ---------- Franja de datos ---------- */
  const es = estado();
  $("#hero").insertAdjacentHTML("afterend", `<div class="strip rv"><div class="sw">
    ${R ? `<a href="#resenas"><b class="big"><span id="cnt" data-v="${R.puntaje}">0</span> ★</b><small>${R.total} opiniones en Google</small></a>` : ""}
    ${es ? `<div><b class="st ${es.open ? "ok" : "no"}"><i></i>${es.txt}</b><small>${N.horarios}</small></div>` : `<div><b>${N.horarios}</b><small>Horarios</small></div>`}
    <div><b>${N.envio ? money(N.envio) : "Gratis"}</b><small>Delivery en la zona</small></div></div></div>`);

  /* ---------- Carta ---------- */
  $("#grid").innerHTML = P.map((p, i) => `
    <article class="card rv" style="--d:${i * 70}ms" data-id="${p.id}">${p.tag ? `<span class="tag">${p.tag}</span>` : ""}${art(p)}
      <div class="cb"><h3>${p.nombre}</h3><p>${p.desc}</p>
        <div class="cf"><b>${money(p.precio)}</b><button class="add" data-add="${p.id}" aria-label="Agregar">+</button></div></div></article>`).join("");
  $("#grid").onclick = e => {
    const a = e.target.closest("[data-add]");
    if (a) { e.stopPropagation(); addLine(a.dataset.add, 1, [], ""); toast("Agregado ✓"); return; }
    const c = e.target.closest(".card"); if (c) openItem(c.dataset.id);
  };

  /* ---------- Reseñas ---------- */
  if (R) {
    const mx = Math.max(...Object.values(R.dist), 1);
    $("#info").insertAdjacentHTML("beforebegin", `<section class="wrap" id="resenas"><h2>Lo que dicen de nosotros</h2>
      <div class="rev rv"><div class="rsum"><div class="rbig">${R.puntaje.toFixed(1)}</div><div class="stars" style="--p:${R.puntaje / 5 * 100}%">★★★★★</div><small>${R.total} opiniones en Google</small></div>
      <div class="bars">${[5, 4, 3, 2, 1].map(n => `<div><span>${n}</span><i><u style="--w:${Math.max(R.dist[n] / mx * 100, 3)}%"></u></i></div>`).join("")}</div></div>
      <div class="coms">${(R.comentarios || []).map((c, i) => `<blockquote class="rv" style="--d:${i * 90}ms"><div class="stars sm" style="--p:100%">★★★★★</div>“${c.texto}”<footer><span class="av">${c.autor[0]}</span>${c.autor}<em>Google</em></footer></blockquote>`).join("")}</div>
      <div class="rate rv"><h3>¿Qué te pareció <em>${N.nombre}</em>?</h3><p>Tu opinión nos ayuda a crecer. ¡Tardás 10 segundos!</p>
      <div class="pick" id="pick">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div>
      <a class="gbtn" href="${R.link}" target="_blank" rel="noopener">${G} Calificanos en Google</a></div></section>`);
    const pk = $("#pick"), paint = n => [...pk.children].forEach((b, i) => b.classList.toggle("on", i < n));
    pk.onmouseover = e => e.target.dataset.n && paint(+e.target.dataset.n);
    pk.onmouseleave = () => paint(0);
    pk.onclick = e => { if (e.target.dataset.n) { paint(+e.target.dataset.n); setTimeout(() => window.open(R.link, "_blank"), 350); } };
  }

  /* ---------- Contacto ---------- */
  const wa = `https://wa.me/${N.whatsapp}`, ig = N.instagram.replace("@", "");
  const q = encodeURIComponent(N.direccion);
  const hoy = new Date().getDay();
  $("#infoBox").innerHTML = `
    <div class="map rv"><iframe title="Mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&z=16&output=embed"></iframe>
      <div class="mapc"><span class="ico">${IC.pin}</span><div><b>${N.direccion}</b><small>Te esperamos</small></div><a class="btn sm" href="${N.mapa}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
    <div class="side">
      <div class="box rv"><div class="bh"><span class="ico">${IC.clock}</span><b>Horarios</b>${es ? `<em class="st ${es.open ? "ok" : "no"}"><i></i>${es.open ? "Abierto" : "Cerrado"}</em>` : ""}</div>
        ${HS ? `<ul class="hrs">${[1, 2, 3, 4, 5, 6, 0].map(d => `<li class="${d === hoy ? "td" : ""}"><span>${DIAS[d]}</span><span>${HS[d] ? HS[d].replace("-", " – ") : "Cerrado"}</span></li>`).join("")}</ul>` : `<p class="mu">${N.horarios}</p>`}</div>
      <a class="box lnk rv" href="${wa}" target="_blank" rel="noopener" style="--d:80ms"><span class="ico">${IC.wa}</span><div><b>WhatsApp</b><small>Consultas y pedidos al toque</small></div><span class="ar">→</span></a>
      <a class="box lnk rv" href="https://instagram.com/${ig}" target="_blank" rel="noopener" style="--d:160ms"><span class="ico">${IC.ig}</span><div><b>${N.instagram}</b><small>Seguinos en Instagram</small></div><span class="ar">→</span></a>
    </div>`;
  $("#foot").innerHTML = `<b>${N.nombre}</b><br>© ${new Date().getFullYear()} · Versión de prueba`;

  /* ---------- Paneles ---------- */
  const ov = $("#ov"), pn = $("#pn");
  const open = html => { pn.innerHTML = `<button class="x" data-x>✕</button>` + html; ov.classList.add("on"); document.body.classList.add("lock"); refresh(); };
  const close = () => { ov.classList.remove("on"); document.body.classList.remove("lock"); refresh(); };
  ov.onclick = e => { if (e.target === ov || e.target.hasAttribute("data-x")) close(); };

  function openItem(id) {
    const p = byId(id), ex = new Set(); let qy = 1;
    const price = () => (p.precio + [...ex].reduce((a, i) => a + EXTRAS[i].p, 0)) * qy;
    open(`${art(p)}<div class="pb"><h3>${p.nombre}</h3><p class="mu">${p.desc}</p>
      <div><small class="lb">Sumale algo (opcional)</small><div class="chips">${EXTRAS.map((x, i) => `<button class="chip" data-ex="${i}">${x.n} <small>+${money(x.p)}</small></button>`).join("")}</div></div>
      <div><small class="lb">Aclaraciones</small><textarea class="inp" id="nota" rows="2" placeholder="Ej: sin cebolla, carne bien cocida…"></textarea></div>
      <div class="row sp"><div class="qty"><button data-q="-1">−</button><span id="q">1</span><button data-q="1">+</button></div><b class="pr" id="pp">${money(p.precio)}</b></div>
      <button class="btn full" id="addBtn">Agregar al pedido</button></div>`);
    const upd = () => { $("#q").textContent = qy; $("#pp").textContent = money(price()); };
    pn.onclick = e => {
      const b = e.target.closest("[data-q]"), c = e.target.closest("[data-ex]");
      if (b) { qy = Math.max(1, qy + +b.dataset.q); upd(); }
      if (c) { const i = +c.dataset.ex; ex.has(i) ? ex.delete(i) : ex.add(i); c.classList.toggle("on"); upd(); }
      if (e.target.id === "addBtn") { addLine(id, qy, [...ex].sort(), $("#nota").value.trim()); close(); toast("Agregado ✓"); }
    };
  }

  function msg() {
    const t = totals();
    const items = cart.map(l => `• ${l.q}x ${byId(l.id).nombre} — ${money(unit(l) * l.q)}` + (l.ex.length ? `\n   + ${l.ex.map(i => EXTRAS[i].n).join(", ")}` : "") + (l.nota ? `\n   Nota: ${l.nota}` : "")).join("\n");
    return `Hola ${N.nombre}! Quiero hacer un pedido${f.cliente ? " a nombre de " + f.cliente : ""}:\n\n${items}\n\n` +
      `Entrega: ${f.entrega === "envio" ? "Delivery" + (f.dir ? " → " + f.dir : "") + (f.ref ? " (" + f.ref + ")" : "") : "Retiro en local"}\nPago: ${f.pago}\nHora: ${f.hora}\n\n` +
      `Subtotal: ${money(t.sub)}\n` + (t.env ? `Envío: ${money(t.env)}\n` : "") + `*Total: ${money(t.total)}*`;
  }

  function openCart() {
    if (!cart.length) { open(`<div class="pb"><h3>Tu pedido</h3><div class="empty">Todavía no agregaste nada 🍔<br><button class="btn" style="margin-top:16px" data-x>Ver la carta</button></div></div>`); pn.onclick = null; return; }
    const t = totals(), ch = (arr, k) => arr.map(v => `<button class="chip${f[k] === v ? " on" : ""}" data-k="${k}" data-v="${v}">${v}</button>`).join("");
    open(`<div class="pb"><h3>Tu pedido</h3>
      <div>${cart.map((l, i) => `<div class="line"><div class="li"><b>${byId(l.id).nombre}</b>
        ${l.ex.length ? `<small>+ ${l.ex.map(x => EXTRAS[x].n).join(", ")}</small>` : ""}${l.nota ? `<small>“${l.nota}”</small>` : ""}<small>${money(unit(l))} c/u</small></div>
        <div class="qty"><button data-c="${i}" data-d="-1">−</button><span>${l.q}</span><button data-c="${i}" data-d="1">+</button></div><b class="lp">${money(unit(l) * l.q)}</b></div>`).join("")}</div>
      <div><small class="lb">Entrega</small><div class="opts"><button class="opt${f.entrega === "retiro" ? " on" : ""}" data-k="entrega" data-v="retiro">🏪 Retiro<br><small>Gratis</small></button>
        <button class="opt${f.entrega === "envio" ? " on" : ""}" data-k="entrega" data-v="envio">🛵 Delivery<br><small>${N.envio ? "+" + money(N.envio) : "Gratis"}</small></button></div></div>
      <input class="inp" id="nom" data-f="cliente" placeholder="Tu nombre" value="${f.cliente}">
      ${f.entrega === "envio" ? `<input class="inp" id="dir" data-f="dir" placeholder="Dirección de entrega" value="${f.dir}"><input class="inp" data-f="ref" placeholder="Referencia (opcional)" value="${f.ref}">` : ""}
      <div><small class="lb">Pago</small><div class="chips">${ch(PAGOS, "pago")}</div></div>
      <div><small class="lb">¿Para cuándo?</small><div class="chips">${ch(HORAS, "hora")}</div></div>
      <div><small class="lb">Vista previa del mensaje</small><pre class="prev" id="prev">${msg()}</pre></div>
      <div class="sub"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${t.env ? `<div class="sub"><span>Envío</span><span>${money(t.env)}</span></div>` : ""}
      <div class="tot"><span>Total</span><span>${money(t.total)}</span></div>
      <button class="btn full" id="send">Enviar pedido por WhatsApp →</button></div>`);
    pn.oninput = e => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value.trim(); $("#prev").textContent = msg(); } };
    pn.onclick = e => {
      const c = e.target.closest("[data-c]"), k = e.target.closest("[data-k]");
      if (c) { const l = cart[+c.dataset.c]; l.q += +c.dataset.d; if (l.q < 1) cart.splice(+c.dataset.c, 1); save(); refresh(); openCart(); }
      if (k) { f[k.dataset.k] = k.dataset.v; openCart(); }
      if (e.target.id === "send") {
        if (!f.cliente) { toast("Ponele tu nombre al pedido"); $("#nom").focus(); return; }
        if (f.entrega === "envio" && !f.dir) { toast("Falta la dirección de entrega"); $("#dir").focus(); return; }
        window.open(`${wa}?text=${encodeURIComponent(msg())}`, "_blank");
      }
    };
  }
  $("#cartBtn").onclick = openCart;

  /* ---------- Barra flotante del pedido ---------- */
  document.body.insertAdjacentHTML("beforeend", `<button class="fbar" id="fbar"><span><b id="fN"></b></span><span>Ver pedido · <b id="fT"></b></span></button>`);
  $("#fbar").onclick = openCart;
  function refresh() {
    const n = count(); $("#cartN").textContent = n;
    $("#fN").textContent = n + (n === 1 ? " producto" : " productos"); $("#fT").textContent = money(totals().total);
    $("#fbar").classList.toggle("on", n > 0 && !ov.classList.contains("on"));
  }
  refresh();

  /* ---------- Movimiento ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); if (e.target.querySelector("#cnt")) countUp(); } }), { threshold: .15 });
  document.querySelectorAll(".rv").forEach(el => reduce ? el.classList.add("in") : io.observe(el));
  function countUp() { const el = $("#cnt"), v = +el.dataset.v, t0 = performance.now(); const s = now => { const k = Math.min((now - t0) / 1200, 1); el.textContent = (v * (1 - Math.pow(1 - k, 3))).toFixed(1); k < 1 && requestAnimationFrame(s); }; reduce ? el.textContent = v.toFixed(1) : requestAnimationFrame(s); }
  let tk = false;
  addEventListener("scroll", () => { if (tk) return; tk = true; requestAnimationFrame(() => { const y = scrollY; document.querySelector(".top").classList.toggle("solid", y > 40); if (!reduce && y < innerHeight) $("#slides").style.transform = `translateY(${y * .25}px)`; tk = false; }); }, { passive: true });

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  let dp; const ib = $("#install");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); dp = e; ib.hidden = false; });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) ib.hidden = false;
  ib.onclick = async () => { if (dp) { dp.prompt(); await dp.userChoice; dp = null; ib.hidden = true; } else toast("Tocá Compartir y luego «Agregar a inicio»", 4500); };
  addEventListener("appinstalled", () => { ib.hidden = true; });
})();