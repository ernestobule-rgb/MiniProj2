// MiniProj2: pedidos à API de especialistas (fetch nativo, ver request.js)
import { request } from "./request.js";

export const expertService = {
  getExperts(token) {
    return request("GET", "/experts", token);
  },
  getExpertsByAnimal(token, animalId) {
    return request("GET", `/animals/${animalId}/experts`, token);
  },
  addExpert(token, payload) {
    return request("POST", "/experts", token, payload);
  },
  // PUT com o registo completo
  editExpert(token, payload) {
    return request("PUT", `/experts/${payload._id}`, token, payload);
  },
  removeExpert(token, id) {
    return request("DELETE", `/experts/${id}`, token);
  }
};

export default expertService;
