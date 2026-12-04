// MiniProj2: pedido à API com fetch, partilhado pelos serviços de patrocinadores e especialistas
import API_URL from "./config.js";
import { FIELD_LABELS } from "@/labels";

export async function request(method, path, token, payload) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: payload === undefined ? undefined : JSON.stringify(payload)
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (response.ok) return data;
  throw Error(handleResponses(response.status, data));
}

// Mensagem para o utilizador a partir do código HTTP (e, no 400, dos campos com erro)
export function handleResponses(code, data = {}) {
  switch (code) {
    case 400: {
      const fields = Array.isArray(data.body)
        ? [...new Set(data.body.map(error => {
              const field = String(error.param).replace(/\[\d+\]$/, "");
              return FIELD_LABELS[field] || field;
            }))]
        : [];
      return fields.length > 0
        ? `Dados inválidos: ${fields.join(", ")}.`
        : "Dados inválidos!";
    }
    case 401:
      return "Não está autorizado a executar esta ação!";
    case 403:
      return "Só o administrador pode executar esta ação!";
    case 404:
      return "O registo não foi encontrado!";
    case 409:
      return "Já existe um registo com este e-mail!";
    default:
      return "Mensagem desconhecida";
  }
}
