#!/usr/bin/env python3
"""Seeds a demo company through the public API of a running Kala backend.

Reads KALA_ADMIN_EMAIL and KALA_ADMIN_PASSWORD from the environment. Talks only to KALA_API_URL
(default http://localhost:8090). The backend must run with the demo migration location (see scripts/demo/README.md).
It creates 30 employees who already answered the four questionnaires plus one who has not, to answer live. Passwords of the people it creates are written to a private file
(KALA_DEMO_CREDENCIALES, default ~/kala-demo-credenciales.txt) and never printed.
A secret-free report is written to KALA_REPORTE (default ./kala-demo-reporte.txt).
"""
import json
import os
import random
import secrets
import sys
import urllib.error
import urllib.request
from datetime import date, timedelta

BASE = os.environ.get("KALA_API_URL", "http://localhost:8090").rstrip("/")
ADMIN_EMAIL = os.environ.get("KALA_ADMIN_EMAIL")
ADMIN_CLAVE = os.environ.get("KALA_ADMIN_PASSWORD")
EMPRESA_NOMBRE = os.environ.get("KALA_DEMO_EMPRESA", "Costa Norte Servicios")
EMPRESA_RUC = os.environ.get("KALA_DEMO_RUC", "20607654321")
DOMINIO = os.environ.get("KALA_DEMO_DOMINIO", "costanorte.test")
RUTA_CREDENCIALES = os.path.expanduser(os.environ.get("KALA_DEMO_CREDENCIALES", f"~/kala-demo-credenciales-{DOMINIO}.txt"))
RUTA_REPORTE = os.environ.get("KALA_REPORTE", "kala-demo-reporte.txt")
SESGO = 0.40  # share of "yes" answers; shifts the scale answers too
N_RESPONDIERON = 30  # exactly the minimum the panel needs to publish a result
PRESUPUESTO_DEMO = 100.0  # every item of every questionnaire costs far more than the production limit of 20

rng = secrets.SystemRandom()
reporte: list[str] = []


def decir(linea: str) -> None:
    print(linea)
    reporte.append(linea)


def http(metodo: str, ruta: str, token: str | None = None, cuerpo: object | None = None):
    datos = None if cuerpo is None else json.dumps(cuerpo).encode()
    pedido = urllib.request.Request(BASE + ruta, data=datos, method=metodo)
    pedido.add_header("Content-Type", "application/json")
    if token:
        pedido.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(pedido, timeout=30) as r:
            texto = r.read().decode()
            return r.status, (json.loads(texto) if texto else None)
    except urllib.error.HTTPError as e:
        texto = e.read().decode()
        try:
            return e.code, json.loads(texto)
        except ValueError:
            return e.code, texto
    except urllib.error.URLError as e:
        sys.exit(f"No pude conectar con {BASE}: {e.reason}")


def exigir(estado: int, cuerpo: object, paso: str, ok=(200, 201, 202, 204)) -> object:
    if estado not in ok:
        sys.exit(f"FALLÓ '{paso}': HTTP {estado}\n{str(cuerpo)[:400]}")
    return cuerpo


def entrar(email: str, clave: str) -> str:
    estado, cuerpo = http("POST", "/api/auth/login", cuerpo={"username": email, "password": clave})
    exigir(estado, cuerpo, f"login de {email}")
    return cuerpo["accessToken"]  # type: ignore[index]


def clave_nueva() -> str:
    return secrets.token_urlsafe(6)  # 8 characters, the minimum the server accepts


def lunes_actual() -> str:
    hoy = date.today()
    return (hoy - timedelta(days=hoy.weekday())).isoformat()


NOMBRES = ["Ana", "Luis", "María", "Carlos", "Lucía", "Jorge", "Rosa", "Pedro", "Elena", "Diego", "Carmen", "Raúl",
           "Paola", "Andrés", "Sofía", "Miguel", "Valeria", "Hugo", "Camila", "Iván", "Daniela", "Óscar", "Julia", "Mateo"]
APELLIDOS = ["Quispe", "Flores", "Huamán", "Torres", "Ramos", "Castillo", "Mendoza", "Vargas", "Rojas", "Chávez",
             "Salazar", "Paredes", "Gutiérrez", "Cárdenas", "Medina", "Soto", "Aguilar", "Ponce", "Delgado", "Reyes"]


def sin_tildes(s: str) -> str:
    return s.lower().translate(str.maketrans("áéíóúñ", "aeioun"))


USADOS: set[str] = set()  # shared by every team: an email is unique across the whole company


def personas(n: int, prefijo: str):
    nuevos = 0
    while nuevos < n:
        nom, ape = rng.choice(NOMBRES), rng.choice(APELLIDOS)
        clave = f"{sin_tildes(nom)}.{sin_tildes(ape)}"
        if clave in USADOS:
            continue
        USADOS.add(clave)
        nuevos += 1
        yield f"{nom} {ape}", f"{clave}@{DOMINIO}", prefijo


def perturbar(item: dict, valor: float) -> dict:
    """Same mechanisms the phone applies (mobile/src/domain/ldp.ts), so the server receives only noisy data."""
    base = {"itemId": item["itemId"], "configuracionLdpId": item["configuracionLdpId"]}
    esc = item["escala"]
    if item["mecanismo"] == "RANDOMIZED_RESPONSE":
        verdad = valor == esc["valorMax"]
        return {**base, "respuestaRuidosa": verdad if rng.random() < item["probabilidadVerdad"] else not verdad}
    u = rng.random() - 0.5
    u = max(min(u, 0.5 - 1e-12), -0.5 + 1e-12)
    import math

    ruido = -((esc["valorMax"] - esc["valorMin"]) / item["epsilon"]) * math.copysign(1, u or 1) * math.log(1 - 2 * abs(u))
    return {**base, "valorRuidoso": valor + ruido}


def respuesta_real(item: dict, sesgo: float) -> float:
    esc = item["escala"]
    if item["mecanismo"] == "RANDOMIZED_RESPONSE":
        return esc["valorMax"] if rng.random() < sesgo else esc["valorMin"]
    medio = esc["valorMin"] + (esc["valorMax"] - esc["valorMin"]) * (0.45 + 0.4 * (1 - sesgo))
    return float(min(esc["valorMax"], max(esc["valorMin"], round(rng.gauss(medio, 1.0)))))


def main() -> None:
    if not ADMIN_EMAIL or not ADMIN_CLAVE:
        sys.exit("Faltan KALA_ADMIN_EMAIL y KALA_ADMIN_PASSWORD en esta terminal.")
    creds: list[str] = []
    # Each password is written the moment its account exists, so a failure halfway never loses the ones already created.
    fd = os.open(RUTA_CREDENCIALES, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    archivo = os.fdopen(fd, "w", encoding="utf-8")
    archivo.write("rol\tcorreo\tclave\n")

    def guardar_cred(linea: str) -> None:
        creds.append(linea)
        archivo.write(linea + "\n")
        archivo.flush()

    decir(f"Backend: {BASE}")

    admin = entrar(ADMIN_EMAIL, ADMIN_CLAVE)
    decir("1. Administrador autenticado.")

    estado, cuerpo = http("POST", "/api/empresas", admin, {"ruc": EMPRESA_RUC, "nombre": EMPRESA_NOMBRE, "rubro": "Servicios"})
    if estado == 409:
        sys.exit(f"La empresa '{EMPRESA_NOMBRE}' ya existe. Este script solo siembra una vez; cambia KALA_DEMO_RUC y KALA_DEMO_EMPRESA para otra.")
    exigir(estado, cuerpo, "crear empresa")
    estado, lista = http("GET", "/api/empresas", admin)
    empresa = next(e for e in exigir(estado, lista, "listar empresas") if e["nombre"] == EMPRESA_NOMBRE)  # type: ignore[union-attr]
    eid = empresa["id"]
    decir(f"2. Empresa '{EMPRESA_NOMBRE}' creada (id {eid}).")

    claves_personal = {"RRHH": clave_nueva(), "COORDINADOR_BIENESTAR": clave_nueva()}
    correos_personal = {"RRHH": f"rrhh@{DOMINIO}", "COORDINADOR_BIENESTAR": f"coordinacion@{DOMINIO}"}
    nombres_personal = {"RRHH": "Patricia Lozano", "COORDINADOR_BIENESTAR": "Marcos Vidal"}
    for rol, clave in claves_personal.items():
        e, c = http("POST", f"/api/admin/empresas/{eid}/personal", admin,
                    {"email": correos_personal[rol], "nombre": nombres_personal[rol], "clave": clave, "rol": rol})
        exigir(e, c, f"crear {rol}")
        guardar_cred(f"{rol}\t{correos_personal[rol]}\t{clave}")
    decir("3. Personal de RRHH y coordinación creado.")

    exigir(*http("PUT", f"/api/empresas/{eid}/presupuesto", admin, {"epsilonMaximoPersona": PRESUPUESTO_DEMO}), "fijar presupuesto")
    estado, lista = http("GET", f"/api/empresas/{eid}/cuestionarios?incluirInactivos=true", admin)
    cuestionarios = exigir(estado, lista, "listar cuestionarios")
    for q in cuestionarios:  # type: ignore[union-attr]
        if q.get("itemsPorEnvio"):
            sys.exit(f"'{q['codigo']}' envía solo {q['itemsPorEnvio']} preguntas: arranca el backend con la migración de demo.")
        if not q["activo"]:
            exigir(*http("POST", f"/api/empresas/{eid}/cuestionarios/{q['id']}/activar", admin), f"activar {q['codigo']}")
    decir(f"4. Cuestionarios activos: {', '.join(q['codigo'] for q in cuestionarios)}")

    rrhh = entrar(correos_personal["RRHH"], claves_personal["RRHH"])
    equipos = {}
    for nombre in ("Operaciones", "Comercial"):
        e, c = http("POST", "/api/equipos", rrhh, {"nombre": nombre, "empresaId": eid})
        equipos[nombre] = exigir(e, c, f"crear equipo {nombre}")["id"]  # type: ignore[index]
    decir(f"6. Equipos creados: {', '.join(equipos)}.")

    envios = fallos = 0
    for nombre, email, _ in personas(N_RESPONDIERON, "Operaciones"):
        clave = clave_nueva()
        e, c = http("POST", "/api/empleados", rrhh, {"equipoId": equipos["Operaciones"], "email": email, "nombre": nombre, "clave": clave})
        exigir(e, c, f"crear empleado {email}")
        guardar_cred(f"EMPLEADO (Operaciones)\t{email}\t{clave}")
        tok = entrar(email, clave)
        e, pendientes = http("GET", "/api/cuestionarios/pendientes", tok)
        for q in exigir(e, pendientes, "pendientes"):  # type: ignore[union-attr]
            lote = [perturbar(i, respuesta_real(i, SESGO)) for i in q["items"]]
            e, c = http("POST", "/api/checkin/lote", tok, {"respuestas": lote})
            exigir(e, c, f"responder {q['codigo']}")
            envios += len(lote)
    decir(f"7. {N_RESPONDIERON} empleados creados; {envios} respuestas enviadas.")

    clave_vivo = clave_nueva()
    correo_vivo = f"demo@{DOMINIO}"
    e, c = http("POST", "/api/empleados", rrhh,
                {"equipoId": equipos["Operaciones"], "email": correo_vivo, "nombre": "Demo en vivo", "clave": clave_vivo})
    exigir(e, c, "crear el empleado de la demo en vivo")
    guardar_cred(f"EMPLEADO PARA CONTESTAR EN VIVO\t{correo_vivo}\t{clave_vivo}")
    decir(f"   Sin responder, para la demo en vivo: {correo_vivo}")

    coord = entrar(correos_personal["COORDINADOR_BIENESTAR"], claves_personal["COORDINADOR_BIENESTAR"])
    e, c = http("POST", "/api/ayuda/contactos", coord,
                {"nombre": "Línea de apoyo emocional", "tipo": "LINEA_CRISIS", "telefono": "113", "email": None})
    exigir(e, c, "crear contacto de ayuda")
    primer_empleado = next(l for l in creds if l.startswith("EMPLEADO (Operaciones)")).split("\t")
    tok = entrar(primer_empleado[1], primer_empleado[2])
    e, c = http("POST", "/api/ayuda/solicitudes", tok, {"mensaje": "Me gustaría hablar con alguien esta semana."})
    exigir(e, c, "pedir ayuda")
    decir("8. Contacto de ayuda creado y una solicitud de ayuda enviada.")

    semana = lunes_actual()
    for nombre, id_equipo in equipos.items():
        e, c = http("GET", f"/api/dashboard/{id_equipo}?semana={semana}", rrhh)
        if e != 200:
            decir(f"9. Panel de {nombre}: HTTP {e} {str(c)[:200]}")
            continue
        decir(f"9. Panel de {nombre} (semana {semana}): resultado={c['resultado']}, respuestas={c['totalRespuestas']}")  # type: ignore[index]
        for it in c["items"]:  # type: ignore[index]
            decir(f"     - {it['tema']}: proporción={it.get('proporcionEstimada')} ± {it.get('margenError95')} media={it.get('mediaEstimada')}")

    archivo.close()
    with open(RUTA_REPORTE, "w", encoding="utf-8") as f:
        f.write("\n".join(reporte) + "\n")
    decir(f"Listo. Claves guardadas en {RUTA_CREDENCIALES} (solo tú puedes leerlo).")


if __name__ == "__main__":
    main()
