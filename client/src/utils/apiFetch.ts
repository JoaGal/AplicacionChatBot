const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
// Las respuestas de la IA pueden tardar (el server espera a OpenAI hasta 30 s)
const TIMEOUT_MS = 60_000;

/** Error de nuestra API: mensaje para mostrar, código HTTP y el id para buscarlo en los logs del server */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public requestId?: string,
  ) {
    super(message);
  }
}

/** Hace un pedido a nuestro server. Si algo sale mal, siempre lanza un ApiError. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;

  // 1) Errores de conexión: el server no respondió (apagado, reiniciándose o sin internet) o tardó demasiado
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", "X-Client-Id": getClientId() },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new ApiError("El servidor tardó demasiado en responder. Probá de nuevo.", 0);
    }
    throw new ApiError("No se pudo conectar con el servidor. Revisá que esté encendido.", 0);
  }

  // 2) Errores de la API: el server respondió con 4xx o 5xx (fetch no los lanza solo)
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(body?.error ?? "Error inesperado.", res.status, body?.requestId);
  }

  return body as T;
}

/** ID anónimo de este navegador (no hay login). Se crea la primera vez y queda guardado. */
function getClientId() {
  let id = localStorage.getItem("client-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("client-id", id);
  }
  return id;
}
