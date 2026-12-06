const express = require("express");

const router = express.Router();

const estabelecimentoController = require("../controllers/estabelecimentoController");

// Lista todos os estabelecimentos.
router.get("/", estabelecimentoController.listarEstabelecimentos);

// Busca um estabelecimento pelo ID.
router.get("/:id", estabelecimentoController.buscarEstabelecimentoPorId);

// Cadastra um estabelecimento.
router.post("/", estabelecimentoController.cadastrarEstabelecimento);

// Atualiza um estabelecimento completamente.
router.put("/:id", estabelecimentoController.atualizarEstabelecimento);

// Atualiza parcialmente um estabelecimento.
router.patch("/:id", estabelecimentoController.atualizarParcialmenteEstabelecimento);

// Exclui um estabelecimento.
router.delete("/:id", estabelecimentoController.excluirEstabelecimento);

module.exports = router;