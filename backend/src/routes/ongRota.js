// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações das ONGs.
const ongController = require("../controllers/ongController");

// Lista todos as ONGs cadastradas.
router.get("/", ongController.listarOngs);

// Busca uma ONG cadastrado pelo ID.
router.get("/:id", ongController.buscarOngPorId);

// Cadastra uma nova ONG.
router.post("/", ongController.cadastrarOng);

// Atualiza todos os dados da ONG cadastrada.
router.put("/:id", ongController.atualizarOng);

// Atualiza parcialmente os dados da ONG cadastrada.
router.patch("/:id", ongController.atualizarParcialmenteOng);

// Exclui uma ONG cadastrada.
router.delete("/:id", ongController.excluirOng);

// Importa o roteador das rotas da API.
module.exports = router;