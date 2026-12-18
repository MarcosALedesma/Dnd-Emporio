# Dnd Emporio

## Subirlo a GitHub Pages
1. Creá un repositorio y subí todos estos archivos a la raíz.
2. Settings > Pages > "Deploy from a branch" > `main` / `(root)` > Save.
3. En un par de minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Archivos
- `index.html`, `estilos.css`: la web.
- `js/`: el código, dividido en `base.js`, `reglas.js`, `lista.js`, `panel.js`, `mochila.js` y `main.js`.
- `datos/`: un archivo por libro (`phb14.js`, `dmg14.js`, `xge.js`, `tce.js`...). Para agregar un libro nuevo se crea su archivo y se suma al `index.html`.
- `iconos.js`: los iconos SVG.
- `libros.js`: libros del filtro.
- `extras.js`: tus items y ajustes.

## Agregar expansiones e items
1. Editá `extras.js`: el formato está más abajo.
2. El campo `libro` usa las claves de `libros.js`.
3. En `AJUSTES` el DM puede cambiar precios o cómo se consigue un objeto.

## Formato de `extras.js`
Cada item va dentro de `window.EXTRAS = [ ... ];`

```js
{
  "nombre": "Espada del Cuervo",
  "nombre_en": "Raven Sword",
  "libro": "CASERO",
  "rareza": "raro",
  "categoria": "arma",
  "sintoniza": true,
  "clases": ["paladin"],
  "usan": ["guerrero", "paladin"],
  "precio": 4500,
  "descripcion": "Con tus palabras.",
  "comprar": false,
  "fabricar": false,
  "botin": "En la cripta del Rey Cuervo"
}
```

- `libro`: una clave de `libros.js` (XGE, TCE, FTD...).
- `clases`: las únicas que pueden sintonizarlo. `usan`: quiénes tienen competencia con el arma o armadura.
- `comprar`, `fabricar`, `botin` son opcionales: un texto reemplaza la regla general y `false` quita esa vía.
- `rareza`: mundano, comun, pococomun, raro, muyraro, legendario, artefacto, varia.
- `categoria`: arma, armadura, pocion, anillo, varita, pergamino, maravilloso, montura, vehiculo, herramienta, paquete, equipo.
- `clases` y `usan`: barbaro, bardo, clerigo, druida, guerrero, monje, paladin, explorador, picaro, hechicero, brujo, mago, artifice.

Para cambiar un objeto que ya está, usá `window.AJUSTES` con su nombre en inglés:

```js
window.AJUSTES = {
  "Bag of Holding": { "precio": 500, "comprar": false, "botin": "La tiene el herrero" }
};
```

## Créditos
- Objetos (reglas 2014): SRD 5.1, Wizards of the Coast LLC, CC BY 4.0 (vía 5e-bits/5e-database).
- Español: traducción oficial del SRD, tomada de github.com/CarlosEmerito/latabernadeeme (CC BY 4.0). Los nombres de equipo se cruzaron a mano.
- Iconos: game-icons.net (Lorc, Delapouite, Carl Olsen, Willdabeast y otros), CC BY 3.0.

## Objetos de la Guía del Dungeon Master

Los objetos que no vienen en el SRD tienen solo datos de índice (nombre, tipo, rareza, sintonización, clases y página del libro), sin el texto del manual. Lo mismo vale para Xanathar, Tasha, Fizban, Bigby, el Libro de las Muchas Cosas, Eberron, Wildemount, Theros, Ravnica, Strixhaven y Van Richten. Los nombres de los libros que solo existen en inglés están traducidos por mí. Del Manual del Jugador se sumaron juegos, comida, alojamiento y mercancías. No subas los PDF de los libros al repositorio: `.gitignore` ya los excluye.
