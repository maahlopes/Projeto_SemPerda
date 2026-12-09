// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações das doações.
const doacaoController = require("../controllers/doacaoController");

// Lista todas as doações cadastradas.
router.get("/", doacaoController.listarDoacoes);

// Busca uma doação cadastrada pelo ID.
router.get("/:id", doacaoController.buscarDoacaoPorId);

// Cadastra uma nova doação.
router.post("/", doacaoController.cadastrarDoacao);

// Atualiza todos os dados da doação cadastrada.
router.put("/:id", doacaoController.atualizarDoacao);

// Atualiza parcialmente os dados da doação cadastrada.
router.patch("/:id", doacaoController.atualizarParcialmenteDoacao);

// Exclui uma doação cadastrada.
router.delete("/:id", doacaoController.excluirDoacao);

// Importa o roteador das rotas da API.
module.exports = router;