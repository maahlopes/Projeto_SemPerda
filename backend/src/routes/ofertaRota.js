// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações das ofertas.
const ofertaController = require("../controllers/ofertaController");

// Lista todos as ofertas cadastradas.
router.get("/", ofertaController.listarOfertas);

// Busca uma oferta cadastrada pelo ID.
router.get("/:id", ofertaController.buscarOfertaPorId);

// Cadastra uma nova oferta.
router.post("/", ofertaController.cadastrarOferta);

// Atualiza todos os dados da oferta cadastrada.
router.put("/:id", ofertaController.atualizarOferta);

// Atualiza parcialmente os dados da oferta cadastrada.
router.patch("/:id", ofertaController.atualizarParcialmenteOferta);

// Exclui uma oferta cadastrada.
router.delete("/:id", ofertaController.excluirOferta);

// Importa o roteador das rotas da API.
module.exports = router;