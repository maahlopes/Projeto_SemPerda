const express = require("express");

// Cria o sistema de rotas.
const router = express.Router();

// Importa as funções do Controller de doações.
const doacaoController = require("../controllers/doacaoController");

// Lista todas as doações.
router.get("/", doacaoController.listarDoacoes);

// Busca uma doação pelo ID.
router.get("/:id", doacaoController.buscarDoacaoPorId);

// Cadastra uma nova doação.
router.post("/", doacaoController.cadastrarDoacao);

// Atualiza uma doação completamente.
router.put("/:id", doacaoController.atualizarDoacao);

// Atualiza parcialmente uma doação.
router.patch("/:id", doacaoController.atualizarParcialmenteDoacao);

// Exclui uma doação.
router.delete("/:id", doacaoController.excluirDoacao);

// Exporta as rotas.
module.exports = router;