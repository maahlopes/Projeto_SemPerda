// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações dos estabelecimentos.
const estabelecimentoController = require("../controllers/estabelecimentoController");

// Lista todos os estabelecimentos cadastrados.
router.get("/", estabelecimentoController.listarEstabelecimentos);

// Busca um estabelecimento cadastrado pelo ID.
router.get("/:id", estabelecimentoController.buscarEstabelecimentoPorId);

// Cadastra um novo estabelecimento.
router.post("/", estabelecimentoController.cadastrarEstabelecimento);

// Atualiza todos os dados do estabelecimento cadastrado.
router.put("/:id", estabelecimentoController.atualizarEstabelecimento);

// Atualiza parcialmente os dados do estabelecimento cadastrado.
router.patch("/:id", estabelecimentoController.atualizarParcialmenteEstabelecimento);

// Exclui um estabelecimento cadastrado.
router.delete("/:id", estabelecimentoController.excluirEstabelecimento);

// Importa o roteador das rotas da API.
module.exports = router;