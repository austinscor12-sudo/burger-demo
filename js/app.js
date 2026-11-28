(() => {
  const N = window.NEGOCIO, P = N.productos;
  const $ = s => document.querySelector(s);
  const money = n => "$" + n.toLocaleString("es-AR");
  const KEY = "cart-" + N.nombre;

  /* ---------- Tema desde config ---------- */
  const st = document.documentElement.style;
  st.setProperty("--bg", N.colores.fondo);
  st.setProperty("--ac", N.colores.acento);
  st.setProperty("--tx", N.colores.texto);
  document.title = N.nombre + " · " + N.eslogan;
  $("meta[name=theme-color]").content = N.colores.fondo;
  const isImg = /[./]/.test(N.logo);
  $("#logo").innerHTML = isImg ? `<img src="${N.logo}" alt="">` : N.logo;
  $("#brand").textContent = N.nombre;
  $("#eslogan").textContent = N.eslogan;

  /* ---------- Estado ---------- */
  let cart = {}, entrega = "retiro", cliente = "";
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const byId = id => P.find(p => p.id === id);
  const art = p => `<div class="art${p.foto ? "" : " noimg"}" data-e="${p.emoji || "🍔"}">${p.foto ? `<img src="${p.foto}" alt="${p.nombre}" loading="lazy" onerror="this.parentNode.classList.add('noimg')">` : ""}</div>`;

  let tt;
  const toast = (m, ms = 1800) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), ms); };
  const refresh = () => { $("#cartN").textContent = count(); };

  /* ---------- Hero con los mejores platos ---------- */
  const tops = P.slice(0, 5); let cur = 0, timer;
  $("#slides").innerHTML = tops.map((p, i) => `<div class="slide${i ? "" : " on"}">${art(p)}</div>`).join("");
  $("#dots").innerHTML = tops.map((_, i) => `<i data-i="${i}"></i>`).join("");
  function show(i) {
    cur = (i + tops.length) % tops.length;
    const p = tops[cur], box = document.querySelector(".hero-in");
    document.querySelectorAll(".slide").forEach((s, k) => {
      s.classList.toggle("on", k === cur);
      const im = s.querySelector("img"); if (im) { im.style.animation = "none"; im.offsetWidth; im.style.animation = ""; }
    });
    document.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === cur));
    box.classList.add("fade");
    setTimeout(() => {
      $("#hName").textContent = p.nombre; $("#hDesc").textContent = p.desc; $("#hPrice").textContent = money(p.precio);
      box.classList.remove("fade");
    }, 250);
  }
  const play = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 5500); };
  $("#dots").onclick = e => { if (e.target.dataset.i) { show(+e.target.dataset.i); play(); } };
  $("#hBtn").onclick = () => openItem(tops[cur].id);
  document.querySelector(".hero-in").style.transition = "opacity .25s";
  show(0); play();

  /* ---------- Carta ---------- */
  $("#grid").innerHTML = P.map(p => `
    <article class="card" data-id="${p.id}">${art(p)}
      <div class="cb"><h3>${p.nombre}</h3><p>${p.desc}</p>
        <div class="cf"><b>${money(p.precio)}</b><button class="add" data-add="${p.id}" aria-label="Agregar">+</button></div>
      </div></article>`).join("");
  $("#grid").onclick = e => {
    const a = e.target.closest("[data-add]");
    if (a) { e.stopPropagation(); cart[a.dataset.add] = (cart[a.dataset.add] || 0) + 1; save(); refresh(); toast("Agregado ✓"); return; }
    const c = e.target.closest(".card"); if (c) openItem(c.dataset.id);
  };

  /* ---------- Info ---------- */
  const wa = `https://wa.me/${N.whatsapp}`;
  $("#infoBox").innerHTML = `
    <a href="${N.mapa}" target="_blank" rel="noopener"><small>📍 Dirección</small><b>${N.direccion}</b><small>Ver en el mapa →</small></a>
    <div><small>🕒 Horarios</small><b>${N.horarios}</b></div>
    <a href="${wa}" target="_blank" rel="noopener"><small>💬 WhatsApp</small><b>Escribinos</b><small>Respondemos al toque →</small></a>
    <a href="https://instagram.com/${N.instagram.replace("@", "")}" target="_blank" rel="noopener"><small>📸 Instagram</small><b>${N.instagram}</b></a>`;
  $("#foot").textContent = "© " + N.nombre + " · Versión de prueba";

  /* ---------- Paneles ---------- */
  const ov = $("#ov"), pn = $("#pn");
  const open = html => { pn.innerHTML = `<button class="x" data-x>✕</button>` + html; ov.classList.add("on"); };
  const close = () => ov.classList.remove("on");
  ov.onclick = e => { if (e.target === ov || e.target.hasAttribute("data-x")) close(); };

  function openItem(id) {
    const p = byId(id); let q = 1;
    open(`${art(p)}<div class="pb"><h3>${p.nombre}</h3><p>${p.desc}</p>
      <div class="row" style="justify-content:space-between"><div class="qty"><button data-q="-1">−</button><span id="q">1</span><button data-q="1">+</button></div><b style="font-size:1.4rem">${money(p.precio)}</b></div>
      <button class="btn full" id="addBtn">Agregar · ${money(p.precio)}</button></div>`);
    pn.onclick = e => {
      const b = e.target.closest("[data-q]");
      if (b) { q = Math.max(1, q + +b.dataset.q); $("#q").textContent = q; $("#addBtn").textContent = "Agregar · " + money(p.precio * q); }
      if (e.target.id === "addBtn") { cart[id] = (cart[id] || 0) + q; save(); refresh(); close(); toast("Agregado ✓"); }
    };
  }

  function totals() {
    const sub = Object.entries(cart).reduce((a, [id, q]) => a + byId(id).precio * q, 0);
    const env = entrega === "envio" ? N.envio : 0;
    return { sub, env, total: sub + env };
  }

  function openCart() {
    const ids = Object.keys(cart).filter(id => byId(id));
    if (!ids.length) { open(`<div class="pb"><h3>Tu pedido</h3><div class="empty">Todavía no agregaste nada 🍔</div></div>`); pn.onclick = null; return; }
    const t = totals();
    open(`<div class="pb"><h3>Tu pedido</h3>
      <div>${ids.map(id => { const p = byId(id); return `<div class="line"><div>${p.nombre}<small>${money(p.precio)} c/u</small></div>
        <div class="qty"><button data-c="${id}" data-d="-1">−</button><span>${cart[id]}</span><button data-c="${id}" data-d="1">+</button></div></div>`; }).join("")}</div>
      <div class="opts"><button class="opt${entrega === "retiro" ? " on" : ""}" data-e="retiro">🏪 Retiro<br><small>Gratis</small></button>
      <button class="opt${entrega === "envio" ? " on" : ""}" data-e="envio">🛵 Delivery<br><small>${N.envio ? "+" + money(N.envio) : "Gratis"}</small></button></div>
      <input class="inp" id="nom" placeholder="Tu nombre" value="${cliente}">
      <div class="sub"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${entrega === "envio" ? `<div class="sub"><span>Envío</span><span>${t.env ? money(t.env) : "Gratis"}</span></div>` : ""}
      <div class="tot"><span>Total</span><span>${money(t.total)}</span></div>
      <button class="btn full" id="send">Enviar pedido por WhatsApp →</button></div>`);
    pn.onclick = e => {
      const c = e.target.closest("[data-c]"), o = e.target.closest("[data-e]");
      if (c) { const id = c.dataset.c; cart[id] += +c.dataset.d; if (cart[id] < 1) delete cart[id]; save(); refresh(); openCart(); }
      if (o) { cliente = $("#nom").value; entrega = o.dataset.e; openCart(); }
      if (e.target.id === "send") send();
    };
  }

  function send() {
    cliente = $("#nom").value.trim(); const t = totals();
    const items = Object.entries(cart).map(([id, q]) => `• ${q}x ${byId(id).nombre} — ${money(byId(id).precio * q)}`).join("\n");
    const msg = `Hola ${N.nombre}! Quiero hacer un pedido${cliente ? " (" + cliente + ")" : ""}:\n\n${items}\n\n` +
      `Entrega: ${entrega === "envio" ? "Delivery" : "Retiro en local"}\n` + (t.env ? `Envío: ${money(t.env)}\n` : "") + `*Total: ${money(t.total)}*`;
    window.open(`${wa}?text=${encodeURIComponent(msg)}`, "_blank");
  }
  $("#cartBtn").onclick = openCart;
  refresh();

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  let dp; const ib = $("#install");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); dp = e; ib.hidden = false; });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) ib.hidden = false;
  ib.onclick = async () => {
    if (dp) { dp.prompt(); await dp.userChoice; dp = null; ib.hidden = true; }
    else toast("Tocá Compartir y luego «Agregar a inicio»", 4500);
  };
  addEventListener("appinstalled", () => { ib.hidden = true; });
})();
