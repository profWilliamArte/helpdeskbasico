# 🚀 Guía: Sistema de Helpdesk con React + Supabase

Esta guía está diseñada para que aprendas a integrar **Supabase** en un proyecto de **React**, realizando las operaciones fundamentales de una aplicación: **C**reate, **R**ead, **U**pdate y **D**elete (CRUD).

---

## 📋 Requisitos Previos
*   Proyecto de React inicializado con Vite.
*   Cuenta en Supabase y una base de datos preparada.

---

## 🏗️ Paso 0: Crear Proyecto en Supabase
El primer paso es tener un lugar donde guardar la información.

1. Entra a [Supabase.com](https://supabase.com) e inicia sesión (puedes usar tu cuenta de GitHub).
2. Haz clic en el botón **"New Project"**.
3. Selecciona una **Organización** (o crea una nueva).
4. Configura tu proyecto:
   *   **Name**: `HelpDesk-Curso-React`
   *   **Database Password**: Elige una contraseña segura (¡y anótala!). (PosJIRIRkzTieZJA)
   *   **Region**: Selecciona la más cercana a ti.
5. Haz clic en **"Create new project"** y espera un par de minutos a que se configure.

---

## 🛠️ Paso 1: Preparación de la Base de Datos
Ahora que tenemos el proyecto, crearemos las tablas automáticamente con el **SQL Editor**. 

1. Abre el **SQL Editor** en la barra lateral izquierda.
2. Haz clic en **"+ New query"**.
3. Pega el siguiente código (el esquema simplificado para nuestro curso):

```sql
-- 1. Crear tabla de Categorías
create table public.categories (
  id uuid not null default gen_random_uuid (),
  name text not null,
  description text null,
  color text null default '#4f46e5'::text,
  constraint categories_pkey primary key (id)
);

-- 2. Crear tabla de Tickets
create table public.tickets (
  id uuid not null default gen_random_uuid (),
  title text not null,
  description text not null,
  status text null default 'open'::text,
  priority text null default 'medium'::text,
  category_id uuid null,
  created_at timestamp with time zone not null default now(),
  
  constraint tickets_pkey primary key (id),
  constraint tickets_category_id_fkey foreign key (category_id) references categories (id) on delete set null,
  
  -- Validaciones básicas
  constraint tickets_status_check check (status in ('open', 'in_progress', 'resolved', 'closed')),
  constraint tickets_priority_check check (priority in ('low', 'medium', 'high', 'urgent'))
);

-- 3. Datos de Prueba Iniciales
insert into public.categories (name, description, color) values
  ('Soporte Técnico', 'Asistencia general para hardware y software.', '#4f46e5'),
  ('Facturación', 'Consultas sobre pagos, facturas y suscripciones.', '#10b981'),
  ('Errores de Sistema', 'Reportes de fallos, bugs y caídas del servicio.', '#ef4444');

-- Relacionamos los tickets con las categorías usando subconsultas (Pro Tip!)
insert into public.tickets (title, description, status, priority, category_id) values
  ('Error al cargar factura', 'El sistema se queda colgado al intentar abrir el PDF.', 'open', 'high', (select id from categories where name = 'Facturación' limit 1)),
  ('Duda sobre licencia', '¿Cómo puedo renovar mi suscripción mensual?', 'in_progress', 'low', (select id from categories where name = 'Soporte Técnico' limit 1)),
  ('Error 500 en Login', 'Varios usuarios reportan error 500 al entrar.', 'open', 'urgent', (select id from categories where name = 'Errores de Sistema' limit 1));

```

4. Haz clic en **Run** (el botón verde). Verificarás que arriba a la derecha dice "Success".

> [!IMPORTANT]
> **Sobre la Seguridad (RLS):**
> Por defecto, Supabase protege tus tablas con **Row Level Security (RLS)**. Esto significa que si no creas "Políticas" de acceso, los alumnos no podrán ver ni insertar nada desde React (obtendrán un error 403).
>
> Para este curso básico, vamos a habilitar **Políticas Públicas** así:
> 1. Ve a **Database > Policies** en la barra lateral.
> 2. En la tabla `tickets`, haz clic en **New Policy** > **Get started quickly**.
> 3. Selecciona **"Enable read access for all users"** y guárdala.
> 4. Haz lo mismo con **"Enable insert access for all users"**.
> 5. Repite para la tabla `categories`.
>
> *Nota: En una app real, aquí usarías autenticación, ¡pero esto es ideal para empezar!*

---

## 🎨 Paso 2: Configuración de la App React y Tailwind
Una vez lista la base de datos, preparamos nuestro entorno de desarrollo.
Para que nuestra app se vea profesional desde el inicio, configuraremos Tailwind CSS.

1.  **Instalar Tailwind:**
    ```bash
    npm install -D tailwindcss @tailwindcss/vite
    ```
2.  **Configurar Vite:** Añade `tailwindcss()` en el array de plugins de `vite.config.js`.
3.  **Configurar CSS:** Añade `@import "tailwindcss";` en el archivo `src/index.css`.

---

## 🔑 Paso 2: Instalación y Configuración de Supabase
Ahora conectaremos nuestra aplicación con la base de datos.

1.  **Instalar Supabase SDK:**
    ```bash
    npm install @supabase/supabase-js lucide-react
    ```
2.  **Configurar variables de entorno:** Crea un archivo `.env` con tu `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

    > [!TIP]
    > **¿Dónde encuentro estas llaves en Supabase?**
    > 1. Entra a tu [Supabase Dashboard](https://supabase.com/dashboard).
    > 2. Ve a **Settings (⚙️) > API**.
    > 3. Busca Data API
    > API URL
    > RESTful endpoint for querying and managing your database
    > 4. Copia la **Project URL** y la llave **anon / public**.
    > 5. Ahora busca API KEY  
    Publishable key
    This key is safe to use in a browser if you have enabled Row Level Security (RLS) for your tables and configured policies.

    New publishable key
    Name	API Key

3.  **Crear el cliente:** Configura `src/lib/supabase.js`:
    ```javascript
    import { createClient } from '@supabase/supabase-js'
    export const supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    )
    ```

---

## 🏗️ Paso 3: Componentes e Infraestructura
Organizaremos la app con una estructura profesional.

1.  **Carpetas:** 
    *   `src/components`: Para elementos reutilizables (Botones, Header).
    *   `src/pages`: Para las vistas completas de la aplicación.
2.  **Header y Footer:** Componentes base.
3.  **Home Page:** Creamos `src/pages/Home.jsx` para alojar nuestra lista de tickets.
4.  **Configurar App.jsx:** Unificar todo en un layout principal.

---

## 📖 Paso 4: Operación READ (Leer Datos)
Aprenderemos a traer información de la base de datos para mostrarla en pantalla.

1.  **Consultar Tickets:** Usar `.select()` de Supabase.
2.  **Mostrar en Lista:** Mapear los datos en componentes React.

---

## ✍️ Paso 5: Operación CREATE (Crear Datos)
1.  **Formulario:** Crear un componente para nuevos tickets.
2.  **Insertar:** Usar `.insert()`.

---

## 🔄 Paso 6: Operación UPDATE y DELETE
1.  **Update:** Cambiar estados con `.update()`.
2.  **Delete:** Eliminar registros con `.delete()`.
