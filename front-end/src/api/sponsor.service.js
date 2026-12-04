// MiniProj2: pedidos à API de patrocinadores (fetch nativo, ver request.js)
import { request } from "./request.js";

export const sponsorService = {
  getSponsors(token) {
    return request("GET", "/sponsors", token);
  },
  getSponsorsByAnimal(token, animalId) {
    return request("GET", `/animals/${animalId}/sponsors`, token);
  },
  addSponsor(token, payload) {
    return request("POST", "/sponsors", token, payload);
  },
  // PUT com o registo completo
  editSponsor(token, payload) {
    return request("PUT", `/sponsors/${payload._id}`, token, payload);
  },
  removeSponsor(token, id) {
    return request("DELETE", `/sponsors/${id}`, token);
  }
};

export default sponsorService;
