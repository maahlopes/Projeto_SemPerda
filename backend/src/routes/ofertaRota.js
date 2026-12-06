const express = require("express");

const router = express.Router();

const ofertaController = require("../controllers/ofertaController");

// Lista todas as ofertas.
router.get("/", ofertaController.listarOfertas);

// Busca uma oferta pelo ID.
router.get("/:id", ofertaController.buscarOfertaPorId);

// Cadastra uma oferta.
router.post("/", ofertaController.cadastrarOferta);

// Atualiza uma oferta completamente.
router.put("/:id", ofertaController.atualizarOferta);

// Atualiza uma oferta parcialmente.
router.patch("/:id", ofertaController.atualizarParcialmenteOferta);

// Exclui uma oferta.
router.delete("/:id", ofertaController.excluirOferta);

module.exports = router;