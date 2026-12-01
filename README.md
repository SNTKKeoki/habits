# Habits

App de hábitos para móvil con inicio de sesión de Google y datos guardados en tu cuenta (Firebase). Se aloja gratis en Vercel y se instala en el iPhone desde Safari.

No necesita instalar nada ni compilar: son archivos estáticos.

```
index.html            la app
cloud.js              inicio de sesión y sincronización con Firebase
config.js             ← aquí van los datos de tu proyecto de Firebase
vercel.json           ← aquí va el ID de tu proyecto de Firebase
firestore.rules       reglas de seguridad (cada usuario solo ve lo suyo)
manifest.webmanifest  datos para instalarla como app
icons/                iconos
```

---

## Paso 1 · Publicar en Vercel (para tener la dirección web)

1. Entra en https://vercel.com y regístrate con **Continue with GitHub**.
2. **Add New… → Project** → elige el repositorio `habits` → **Import**.
3. No cambies nada (Framework: *Other*) → **Deploy**.
4. Apunta tu dirección, por ejemplo `habits-jordi.vercel.app`. La llamaremos **TU-APP.vercel.app**.

(Por ahora verás «Falta conectar Firebase». Es normal.)

## Paso 2 · Crear el proyecto de Firebase

1. Entra en https://console.firebase.google.com con tu Gmail → **Crear un proyecto** → nombre `habits` → puedes desactivar Google Analytics → **Crear**.
2. Apunta el **ID del proyecto** (debajo del nombre, por ejemplo `habits-1a2b3`). Lo llamaremos **TU-PROYECTO**.

### 2a · Activar el inicio de sesión con Google
1. Menú **Compilación → Authentication → Comenzar**.
2. Pestaña **Método de acceso** → **Google** → **Habilitar** → elige tu correo de asistencia → **Guardar**.
3. Pestaña **Configuración → Dominios autorizados → Agregar dominio** → escribe `TU-APP.vercel.app` → **Agregar**.

### 2b · Crear la base de datos
1. Menú **Compilación → Firestore Database → Crear base de datos**.
2. Ubicación: `eur3 (europe-west)` → **Siguiente** → **Iniciar en modo de producción** → **Crear**.
3. Pestaña **Reglas**: borra lo que hay, pega el contenido de `firestore.rules` y pulsa **Publicar**.

### 2c · Registrar la app web
1. Rueda dentada ⚙️ → **Configuración del proyecto** → abajo, **Tus apps** → icono **</>** (Web).
2. Apodo: `habits` → (no marques Hosting) → **Registrar app**.
3. Verás un bloque `const firebaseConfig = { ... }`. Déjalo a mano para el paso 3.

## Paso 3 · Rellenar la configuración (en GitHub, desde el navegador)

En tu repositorio de GitHub, abre cada archivo → icono del lápiz ✏️ → edita → **Commit changes**.

**`config.js`**: copia los valores de tu `firebaseConfig`, **pero** en `authDomain` pon tu dirección de Vercel:

```js
export const firebaseConfig = {
  apiKey: "AIza…",
  authDomain: "TU-APP.vercel.app",        // ← tu dominio de Vercel, NO el de firebaseapp.com
  projectId: "TU-PROYECTO",
  storageBucket: "TU-PROYECTO.firebasestorage.app",
  messagingSenderId: "…",
  appId: "…"
};
```

**`vercel.json`**: cambia las dos apariciones de `TU-PROYECTO` por tu ID de proyecto.

Vercel publica los cambios solo, en menos de un minuto.

## Paso 4 · Permitir el regreso del inicio de sesión (Google Cloud)

Como el inicio de sesión pasa por tu dominio de Vercel, hay que decírselo a Google una vez:

1. Abre https://console.cloud.google.com/apis/credentials y arriba elige tu proyecto (`habits`).
2. En **IDs de clientes de OAuth 2.0**, abre **Web client (auto created by Google Service)**.
3. En **URIs de redireccionamiento autorizados** → **Agregar URI** → `https://TU-APP.vercel.app/__/auth/handler` → **Guardar**.

Puede tardar unos minutos en hacer efecto.

## Paso 5 · Instalar en el iPhone

1. Abre `https://TU-APP.vercel.app` en **Safari**.
2. Botón **Compartir** (cuadrado con flecha) → **Añadir a pantalla de inicio** → **Añadir**.
3. Abre Habits desde el icono y pulsa **Continuar con Google**.

En el ordenador, entra en la misma dirección e inicia sesión con la misma cuenta: verás los mismos datos.

## Traer los datos de la versión de Claude

En la versión de Claude: **Ajustes → Exportar datos → Copiar**. En la nueva: **Ajustes → Importar datos**, pega el texto y pulsa **Importar**.

---

## Si algo falla

- **«Este dominio no está autorizado»** → falta el paso 2a.3.
- **Se abre Google pero vuelve sin entrar, o error `redirect_uri_mismatch`** → revisa el paso 4 y que `vercel.json` tenga tu ID de proyecto.
- **«Missing or insufficient permissions»** → revisa las reglas del paso 2b.3.
- **Sigue saliendo «Falta conectar Firebase»** → `config.js` aún tiene `PEGA_AQUI_TU_API_KEY`.

## Notas

- Funciona sin conexión: los cambios se guardan en el dispositivo y se suben al volver la conexión.
- Los recordatorios avisan mientras la app está abierta (las notificaciones push en iPhone necesitarían un servidor; se puede añadir más adelante).
- Firebase y Vercel son gratis para este uso.
