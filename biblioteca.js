console.log("=== SISTEMA DE GESTIÓN DE BIBLIOTECA EXTENDIDO ===\n");

//LIBROS
const libros = [
  {
    id: 1,
    titulo: "JavaScript",
    autor: "Douglas Crockford",
    genero: "Programación",
    disponible: true,
    prestamos: 0,
  },
  {
    id: 2,
    titulo: "Clean Code",
    autor: "Robert C. Martin",
    genero: "Programación",
    disponible: false,
    prestamos: 5,
  },
  {
    id: 3,
    titulo: "The Pragmatic Programmer",
    autor: "Andrew Hunt",
    genero: "Programación",
    disponible: true,
    prestamos: 2,
  },
  {
    id: 4,
    titulo: "Civil War",
    autor: "George Orwell",
    genero: "Ficción",
    disponible: true,
    prestamos: 10,
  },
  {
    id: 5,
    titulo: "To Kill a Mockingbird",
    autor: "Harper Lee",
    genero: "Ficción",
    disponible: false,
    prestamos: 7,
  },
];

//USUARIOS
const usuarios = [
  { id: 1, nombre: "Alice", historial: [] },
  { id: 2, nombre: "Bob", historial: [] },
];

const biblioteca = {
  obtenerDisponibles() {
    return libros.filter(({ disponible }) => disponible);
  },

  buscarAvanzado({ titulo, autor, genero }) {
    return libros.filter(
      (libro) =>
        (!titulo ||
          libro.titulo.toLowerCase().includes(titulo.toLowerCase())) &&
        (!autor || libro.autor.toLowerCase().includes(autor.toLowerCase())) &&
        (!genero || libro.genero.toLowerCase() === genero.toLowerCase())
    );
  },

  prestarLibro({ libroId, usuarioId }) {
    const libro = libros.find((l) => l.id === libroId);
    const usuario = usuarios.find((u) => u.id === usuarioId);

    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
    if (!usuario) return { exito: false, mensaje: "Usuario no encontrado" };
    if (!libro.disponible)
      return { exito: false, mensaje: "Libro no disponible" };

    libro.disponible = false;
    libro.prestamos++;
    usuario.historial.push({
      libroId,
      fechaPrestamo: new Date(),
      devuelto: false,
    });

    return {
      exito: true,
      mensaje: `Libro "${libro.titulo}" prestado a ${usuario.nombre}`,
    };
  },

  devolverLibro({ libroId, usuarioId }) {
    const libro = libros.find((l) => l.id === libroId);
    const usuario = usuarios.find((u) => u.id === usuarioId);

    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
    if (!usuario) return { exito: false, mensaje: "Usuario no encontrado" };

    const registro = usuario.historial.find(
      (h) => h.libroId === libroId && !h.devuelto
    );
    if (!registro)
      return { exito: false, mensaje: "No se encontró préstamo activo" };

    libro.disponible = true;
    registro.devuelto = true;
    registro.fechaDevolucion = new Date();

    const diasPrestamo = Math.ceil(
      (registro.fechaDevolucion - registro.fechaPrestamo) /
        (1000 * 60 * 60 * 24)
    );

    const multa = diasPrestamo > 7 ? diasPrestamo - 7 : 0;

    return {
      exito: true,
      mensaje: `Libro "${libro.titulo}" devuelto por ${usuario.nombre}. Multa: $${multa}`,
    };
  },

  obtenerEstadisticas() {
    const total = libros.length;
    const disponibles = libros.filter((l) => l.disponible).length;
    const prestados = total - disponibles;

    const porGenero = libros.reduce((acc, { genero, disponible }) => {
      acc[genero] = acc[genero] || { total: 0, disponibles: 0 };
      acc[genero].total++;
      if (disponible) acc[genero].disponibles++;
      return acc;
    }, {});

    return { total, disponibles, prestados, porGenero };
  },

  reportePopularidad(top = 3) {
    return [...libros]
      .sort((a, b) => b.prestamos - a.prestamos)
      .slice(0, top)
      .map(({ titulo, autor, prestamos }) => ({ titulo, autor, prestamos }));
  },
};

// --- DEMOSTRACIONES ---

console.log("📚 LIBROS DISPONIBLES:");
biblioteca
  .obtenerDisponibles()
  .forEach(({ titulo, autor }) => console.log(`"${titulo}" por ${autor}`));

console.log("\n🔍 BÚSQUEDA AVANZADA (Género: 'Programación'):");
biblioteca
  .buscarAvanzado({ genero: "Programación" })
  .forEach(({ titulo, autor }) => console.log(`"${titulo}" por ${autor}`));

console.log("\n📖 PRESTAMOS:");
console.log(biblioteca.prestarLibro({ libroId: 3, usuarioId: 1 }).mensaje);
console.log(biblioteca.prestarLibro({ libroId: 3, usuarioId: 2 }).mensaje);
console.log(biblioteca.prestarLibro({ libroId: 1, usuarioId: 1 }).mensaje);
console.log(biblioteca.prestarLibro({ libroId: 4, usuarioId: 1 }).mensaje);

console.log("\n📖 DEVOLUCIONES:");
console.log(biblioteca.devolverLibro({ libroId: 3, usuarioId: 1 }).mensaje);

console.log("\n📊 ESTADÍSTICAS:");
console.log(biblioteca.obtenerEstadisticas());

console.log("\n🏆 LIBROS MÁS POPULARES:");
//console.log(biblioteca.reportePopularidad());
console.table(biblioteca.reportePopularidad());
