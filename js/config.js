// ============================================================
//  ÚNICO ARCHIVO A EDITAR POR CADA NEGOCIO
//  (además de manifest.webmanifest, <title> del index e /icons)
// ============================================================
window.NEGOCIO = {
  nombre: "THE KING (DON JOSE)",
  eslogan: "Hamburgueseria",
  logo: "img/logo.png",                       // emoji, o ruta de imagen: "img/logo.png"

  // Los 3 colores de la marca
  colores: {
    fondo:  "#fafafa",
    acento: "#e29064",
    texto:  "#070706"
  },

  whatsapp: "5493794860604",        // código país + área + número, sin + ni espacios
  direccion: "Av. Laprida, Av. Raul Alfonsin y, W3402 Corrientes",
  mapa: "https://maps.app.goo.gl/cp1dm5BNCRK57HGD7",
  horarios: "Lun a Dom · 07:00 a 05:00",
  instagram: "@",
  envio: 4000,                      // costo de delivery (0 = gratis)

  // 4 o 5 productos. Los de arriba salen en el fondo principal.
  // foto: ruta en /img o URL. Si no hay foto, muestra el emoji.
  productos: [
    { id: "lomito", nombre: "Lomito", precio: 11000, emoji: "", foto: "img/lomito.png",
      desc: "Carne smash 120g, cheddar, lechuga, tomate." },
    { id: "merienda", nombre: "Jugo de naranja & Pastafrola", precio: 9800, emoji: "", foto: "img/merienda.png",
      desc: "Jugos de naranja, pastafrola y tostadas." },
    { id: "medialunas", nombre: "Medialunas", precio: 4000, emoji: "", foto: "img/medialunas.png",
      desc: "Medialunas" },
    { id: "napolitana", nombre: "Napolitana con papas", precio: 12000, emoji: "", foto: "img/napolitana.png",
      desc: "Milanera napolitana con papas." },
    { id: "hamburguesa", nombre: "Hamburguesa Completa", precio: 10000, emoji: "", foto: "img/hamburguesa.png",
      desc: "Carne smash 120g, lechuga, tomate, huevo, fiambre, queso, pepino, cebolla." }
  ],

    horariosSemana: ["07:00-05:00", "07:00-05:00", "07:00-05:00", "07:00-05:00", "07:00-05:00", "07:00-05:00", "07:00-05:00"], // Dom a Sáb, null = cerrado
    resenas: {
    puntaje: 4.3, total: 16,
    dist: { 5: 10, 4: 4, 3: 0, 2: 0, 1: 2 },
    link: "https://search.google.com/local/writereview?placeid=XXXX",
    comentarios: [
      { autor: "Cliente de Google", texto: "Hermoso lugar muy rica las comidas buena atención" },
      { autor: "J.", texto: "Muy buen servicio y atención" }
    ]
  },
  pagos: ["Efectivo", "Transferencia", "Tarjeta"],
  extras: [{ n: "Bacon extra", p: 1200 }, { n: "Cheddar extra", p: 900 }, { n: "Huevo frito", p: 800 }]
};
