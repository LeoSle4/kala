# Kala: demo, 8-character passwords, CI/CD and repository rename

Branches are created by `.pr/NN-*.sh` scripts the user runs (agents never run git). Delivery: one PR per task.
Tests: `./mvnw test` (backend), `npm test` (web), `npx jest` (mobile).

## Specs
- S1: "contrasena ... minimo 8 caracteres". Minimum 8 characters, letters allowed (admin password included, assumption).
- S2: "crear los 30 empleados y mostrar todos los funcionamientos dejando solo 1 para mostrar como se contestan todos".
  Replaces the earlier 10-person idea. The 30-response minimum stays unchanged.
- S3: "donde se muestren todas las encuestas desarrolladas": PULSO, WHO-5, PHQ-8 and GAD-7, every item.
- S4: "una demo ... que tambien funcione para mi repo": reproducible from the repository.
- S5: "hagamos un ci/cd para vercel y render del proyecto" (web on Vercel, backend on Render, database on Neon).
- S6: "cambiemos el nombre del repositorio a kala".

## Findings
- The phone always sends the first `items_por_envio` items by order, so the other WHO-5, PHQ-8 and GAD-7 items are
  never answered. For the demo, every item must be sent: demo-only migration location setting `items_por_envio` to
  NULL, plus a higher privacy budget for the demo company through the existing API.
- The phone shows only the first pending questionnaire; reaching the next one needs a reload.

## Tasks
- T0: publish pending Spanish comments (`.pr/01-comentarios-es.sh`) | inline | done, PR #116 merged
- T1: S1 passwords of 8 characters (backend, web, mobile, docs, tests) | inline | done, publish with .pr/02 (RED then GREEN)
- T2: S2-S4 demo seed in the repo and chaining of pending questionnaires | inline | done, publish with .pr/03
- T3: S5 CI for web and mobile, Vercel and Render deployment | inline | files done, publish with .pr/04; real deploy pending
- T4: S6 rename repository and update references | inline | .pr/05 written, run after merging 02-04

## Log
- L1 (2026-12-10): "evalua kala que falta, que complementa, cambiemos las ocntrasen1as a solo 8 digitos, hagamos que funcione con una demo pequena de demostracion de 10 personales cambiamos esos parametros, donde se muestren todas las encuestas desarrolladas, y hagamos un ci/cd para vercel y render del proyecto y cambiemos el nombre del repositorio a kala, se puede?"
- L2 (2026-12-10): "claro hoy seteamos todo a 10 para una demo que tambien funcione para mi repo, o lo otro seria crear los 30 empleados y mostrar todos los funcionamientos dejando solo 1 para mostrar como se contestan todos, sobre la contrasena me parece muy larga por eso digo minimo 8 caracteres". Chosen: 30 answered plus 1 pending.
- L3 (2026-12-10): merge done. Evidence: backend 491 tests with local PostgreSQL (1 skipped); web 114, build ok; mobile 29, typecheck ok. Local demo run: 21 items with n=30, live user answered all 4, n=31. Not checked: real Vercel/Render deploy, CI run, mobile screen on a device, web panel in a browser.
- L4 (2026-12-10): PRs 117-119 merged; backend live on Render at https://kala-api-rsh0.onrender.com (user report). kala-api.onrender.com belongs to a different app, so web/vercel.json and DEPLOY.md now use the real address (publish with .pr/06; Vercel waits for it).
