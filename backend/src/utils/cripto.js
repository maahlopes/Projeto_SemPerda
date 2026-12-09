// Importa o módulo crypto do próprio Node.js.
const crypto = require("crypto");

// Criptografa a senha utilizando scrypt de derivação de chave utilizada para proteger senhas.
const criptografarSenha = (senha) => {   // Declara a função criptografarSenha.
  return new Promise((resolve, reject) => {   // Criando uma Promise para representar uma operação.
    const salt = crypto.randomBytes(16).toString("hex");   // Gerando o salt para gerar um valor aleatório.

    crypto.scrypt(senha, salt, 64, (erro, chave) => {   // Criando o hash
      // Verificando se aconteceu algum erro na verificação.
      if (erro) {
        return reject(erro);
      }

      // Transformando a chave em hexadecimal.
      const hash = chave.toString("hex");

      // Devolvendo o resultado do hash e salt pgerado pelo scrypt.
      resolve(`scrypt$${salt}$${hash}`);
    });
  });
};

// Verifica se a senha corresponde ao hash armazenado.
const verificarSenha = (senha, senhaArmazenada) => {   // Declaração da função verificarSenha.
  return new Promise((resolve, reject) => {   // Criando uma Promise.
    if (typeof senhaArmazenada !== "string") {   // Verificando o tipo da senha armazenada para evitar texto.
      return resolve(false);
    }

    // Separando as informações do hash para ficar dividido em três partes.
    const partes = senhaArmazenada.split("$");
    
    // Validando o formato do hash se está armazenado no formato certo.
    if (
      partes.length !== 3 ||
      partes[0] !== "scrypt" ||
      !/^[a-f0-9]{32}$/i.test(partes[1]) ||
      !/^[a-f0-9]{128}$/i.test(partes[2])
    ) {
      return resolve(false);
    }

    // Extraindo o salt e o hash para trasformar em variáveis.
    const [, salt, hashArmazenado] = partes;

    // Recalculando o hash para um resultado que possa ser comparado ao hash armazenado.
    crypto.scrypt(senha, salt, 64, (erro, chave) => {
      // Tratando erros do scrypt.
      if (erro) {
        return reject(erro);
      }

      // Convertendo o hash armazenado para formato em hexadecimal.
      const hash = Buffer.from(hashArmazenado, "hex");

      // Fazendo uma comparação para retornar true ou false.
      resolve(crypto.timingSafeEqual(chave, hash));
    });
  });
};

// Exporta as funções do mudule.
module.exports = {
  criptografarSenha,
  verificarSenha
};