const express = require("express");

// Cria o sistema de rotas.
const router = express.Router();

// Importa as funções do Controller de ONGs.
const ongController = require("../controllers/ongController");

// Lista todas as ONGs.
router.get("/", ongController.listarOngs);

// Busca uma ONG pelo ID.
router.get("/:id", ongController.buscarOngPorId);

// Cadastra uma nova ONG.
router.post("/", ongController.cadastrarOng);

// Atualiza uma ONG completamente.
router.put("/:id", ongController.atualizarOng);

// Atualiza parcialmente uma ONG.
router.patch("/:id", ongController.atualizarParcialmenteOng);

// Exclui uma ONG.
router.delete("/:id", ongController.excluirOng);

// Exporta as rotas.
module.exports = router;