-- =========================================================================
-- FLUJO CRUD: SIMULACIÓN DE PETICIONES API A BASE DE DATOS
-- =========================================================================

-- 1. [GET] El usuario abre la app y carga su tablón principal. 
-- Traemos las 10 tareas más recientes para no saturar la pantalla.
SELECT id, titulo, estado, fecha_limite
FROM tareas
ORDER BY fecha_creacion DESC
LIMIT 10;

-- 2. [POST] Carla completa el formulario de registro en la web.
-- Guardamos sus datos y usamos RETURNING para obtener su ID autogenerado, 
-- así podemos iniciar su sesión automáticamente sin hacer otra consulta.
INSERT INTO usuarios (nombre, email, password, roles)
VALUES ('Carla Coach', 'carla.coach@example.com', 'temporal', '["ROLE_USER"]')
RETURNING id, nombre, email;

-- 3. [POST] Carla pulsa el botón "Crear Tarea" en su panel.
-- Usamos su ID de usuario (AQUÍ PON TU ID 4) para vincular la tarea a su cuenta.
INSERT INTO tareas (titulo, descripcion, estado, usuario_id, fecha_limite)
VALUES ('Coaching inicial', 'Primera sesión de onboarding', 'pendiente', 4, CURRENT_DATE + INTERVAL '5 days')
RETURNING id, titulo;

-- 4. [PATCH] Carla hace clic en el botón "Comenzar Tarea" en la app.
-- Solo actualizamos la columna 'estado' a 'en_progreso' (AQUÍ PON EL ID DE TU TAREA, EJ: 9).
UPDATE tareas
SET estado = 'en_progreso'
WHERE id = 9
RETURNING id, titulo, estado;

-- 5. [PUT] El administrador del sistema asciende a Carla desde el panel de control.
-- Sobrescribimos todo su perfil: le cambiamos el nombre, el email y le añadimos el rol de MANAGER.
UPDATE usuarios
SET nombre = 'Carla Coach (Senior)',
    email = 'carla.senior@example.com',
    roles = '["ROLE_USER","ROLE_MANAGER"]'
WHERE id = 4
RETURNING id, nombre, email, roles;

-- 6. [DELETE] Carla decide cancelar la sesión y pulsa el icono de la papelera.
-- Borramos la tarea y usamos RETURNING para que el frontend pueda mostrar 
-- un pop-up verde que diga: "La tarea 'Coaching inicial' fue eliminada con éxito".
DELETE FROM tareas
WHERE id = 9
RETURNING id, titulo;


-- RETO PRÁCTICO


-- 1. PREPARACIÓN (GET)
SELECT id, nombre FROM usuarios;

-- 2. SIMULAR POST (Insertar un usuario nuevo)
INSERT INTO usuarios (nombre, email, password, roles)
VALUES ('Roberto Reto', 'roberto.reto@example.com', 'pass123', '["ROLE_USER"]')
RETURNING id;

-- SIMULAR POST (Insertar DOS tareas para ese usuario al mismo tiempo)
-- Sustituye el 5 por el ID real de Roberto:
INSERT INTO tareas (titulo, descripcion, estado, usuario_id, fecha_limite)
VALUES 
  ('Aprender JOINs', 'Repasar teoría', 'pendiente', 6, CURRENT_DATE + 2),
  ('Hacer el commit', 'Subir a GitLab', 'pendiente', 6, CURRENT_DATE + 3)
RETURNING id, titulo;

-- 3. SIMULAR PATCH (Actualizar el estado de la primera tarea a 'completada')
-- Usamos el ID 12
UPDATE tareas 
SET estado = 'completada' 
WHERE id = 12 
RETURNING id, estado;

-- 4. SIMULAR PUT (Actualizar perfil completo de Roberto)
-- Usamos el ID 6 de Roberto
UPDATE usuarios 
SET nombre = 'Roberto Reto (Master)', email = 'roberto.master@example.com', roles = '["ROLE_ADMIN"]'
WHERE id = 6 
RETURNING nombre, email, roles;

-- 5. SIMULAR DELETE (Borrar solo la segunda tarea)
-- Usamos el ID 13
DELETE FROM tareas 
WHERE id = 13 
RETURNING id, titulo;

-- 6. GET FINAL (Verificar que Roberto, el ID 6, sigue teniendo la primera tarea)
SELECT u.nombre AS usuario, t.titulo AS tarea_restante, t.estado
FROM usuarios u
LEFT JOIN tareas t ON u.id = t.usuario_id
WHERE u.id = 6;
