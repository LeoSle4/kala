-- SOLO PARA LA DEMO (datos ficticios). Se activa con
-- SPRING_FLYWAY_LOCATIONS=classpath:db/migration,classpath:db/demo
-- Cada envío incluye todas las preguntas, para que las cuatro encuestas se vean completas. Gasta mucho más
-- presupuesto de privacidad por persona: nunca lo actives en una base con datos reales.
UPDATE cuestionario SET items_por_envio = NULL;
