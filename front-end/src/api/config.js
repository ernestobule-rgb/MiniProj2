// MiniProj2: o servidor original do livro (Heroku) já não está disponível.
// Por omissão usa-se a API local; pode ser alterada com VUE_APP_API_URL num ficheiro .env.local
const API_URL = process.env.VUE_APP_API_URL || "http://localhost:8080";
export default API_URL;
