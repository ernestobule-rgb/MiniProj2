// MiniProj2: o Vue CLI 4 (webpack 4) usa o algoritmo md4, que o Node 17+ já não disponibiliza
// por omissão (erro ERR_OSSL_EVP_UNSUPPORTED). Substitui-se por sha256, sem ser preciso
// definir NODE_OPTIONS=--openssl-legacy-provider (funciona também no Windows).
const crypto = require("crypto");
const createHash = crypto.createHash;
crypto.createHash = (algorithm, ...args) => createHash(algorithm === "md4" ? "sha256" : algorithm, ...args);

module.exports = {
  devServer: {
    port: 8081
  }
};
