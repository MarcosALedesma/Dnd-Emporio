# Dnd Emporio

## Subirlo a GitHub Pages
1. Creá un repositorio y subí todos estos archivos a la raíz.
2. Settings > Pages > "Deploy from a branch" > `main` / `(root)` > Save.
3. En un par de minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Archivos
- `index.html`, `estilos.css`, `app.js`: la web.
- `datos.js`: los objetos. `iconos.js`: los iconos SVG.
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
