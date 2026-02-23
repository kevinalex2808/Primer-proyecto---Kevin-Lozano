-- 1. Creamos la vista para tener el reporte siempre a mano
CREATE OR REPLACE VIEW vw_metricas_usuarios AS
SELECT 
    u.id AS usuario_id, 
    u.nombre AS usuario_nombre,
    COUNT(t.id) AS total_tareas,
    SUM(CASE WHEN t.estado = 'completada' THEN 1 ELSE 0 END) AS tareas_completadas,
    SUM(CASE WHEN t.estado != 'completada' OR t.estado IS NULL THEN 1 ELSE 0 END) AS tareas_pendientes,
    -- Calculamos el porcentaje directamente para evitar el error de referencia
    CASE 
        WHEN COUNT(t.id) = 0 THEN 0
        ELSE ROUND((SUM(CASE WHEN t.estado = 'completada' THEN 1 ELSE 0 END)::numeric / COUNT(t.id)) * 100, 2)
    END AS porcentaje_completadas
FROM usuarios u
LEFT JOIN tareas t ON u.id = t.usuario_id
GROUP BY u.id, u.nombre
ORDER BY tareas_completadas DESC;

-- 2. Ejecutamos
SELECT * FROM vw_metricas_usuarios;
