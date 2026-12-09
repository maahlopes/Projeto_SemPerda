// Carrega as variáveis de configurações do arquivo .env.
require("dotenv").config();

// Importa a requisição Express.
const app = require("./src/app");

// Importa a função de teste direto do banco de dados.
const { testarConexao } = require("./src/config/database");

// Define a porta do servidor que rodará.
const PORT = process.env.PORT || 3000;

// Inicia o servidor.
const iniciarServidor = async () => {
  try {
    // Testa a conexão com o MySQL.
    await testarConexao();

    // Inicia o servidor após conectar ao banco.
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });

  } catch (erro) { // Mensagens de avisos de erros.
    console.error("Não foi possível iniciar o servidor.");
    console.error("Motivo:", erro.message);
    console.error("Código do erro:", erro.code || "Não informado");

    // Executa a encerração do projeto atual.
    process.exit(1);
  }
};

// Executa a inicialização do servidor.
iniciarServidor();