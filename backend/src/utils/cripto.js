const crypto = require("crypto");

// Criptografa a senha utilizando scrypt.
const criptografarSenha = (senha) => {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");

    crypto.scrypt(senha, salt, 64, (erro, chave) => {
      if (erro) {
        return reject(erro);
      }

      const hash = chave.toString("hex");

      resolve(`scrypt$${salt}$${hash}`);
    });
  });
};

// Verifica se a senha corresponde ao hash armazenado.
const verificarSenha = (senha, senhaArmazenada) => {
  return new Promise((resolve, reject) => {
    if (typeof senhaArmazenada !== "string") {
      return resolve(false);
    }

    const partes = senhaArmazenada.split("$");

    if (
      partes.length !== 3 ||
      partes[0] !== "scrypt" ||
      !/^[a-f0-9]{32}$/i.test(partes[1]) ||
      !/^[a-f0-9]{128}$/i.test(partes[2])
    ) {
      return resolve(false);
    }

    const [, salt, hashArmazenado] = partes;

    crypto.scrypt(senha, salt, 64, (erro, chave) => {
      if (erro) {
        return reject(erro);
      }

      const hash = Buffer.from(hashArmazenado, "hex");

      resolve(crypto.timingSafeEqual(chave, hash));
    });
  });
};

// Exporta as funções.
module.exports = {
  criptografarSenha,
  verificarSenha
};