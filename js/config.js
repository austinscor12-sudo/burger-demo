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
    { id: "clasica", nombre: "La Clásica", precio: 7500, emoji: "🍔", foto: "img/clasica.jpg",
      desc: "Carne smash 120g, cheddar, lechuga, tomate y salsa de la casa en pan de papa." },
    { id: "doble", nombre: "Doble Cheddar", precio: 9800, emoji: "🧀", foto: "img/doble.jpg",
      desc: "Doble carne smash, doble cheddar fundido, pickles y cebolla caramelizada." },
    { id: "bbq", nombre: "BBQ Bacon", precio: 10200, emoji: "🥓", foto: "img/bbq.jpg",
      desc: "Carne, panceta crocante, aros de cebolla y barbacoa ahumada." },
    { id: "crispy", nombre: "Crispy Chicken", precio: 8900, emoji: "🍗", foto: "img/crispy.jpg",
      desc: "Pollo crocante, coleslaw, pickles y mayo picante." },
    { id: "papas", nombre: "Papas Cheddar & Bacon", precio: 5400, emoji: "🍟", foto: "img/papas.jpg",
      desc: "Porción XL de papas con cheddar cremoso y panceta." }
  ]
};
