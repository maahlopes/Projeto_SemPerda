// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações de produtos.
const produtoController = require("../controllers/produtoController");

// Lista todos os produtos cadastrados.
router.get("/", produtoController.listarProdutos);

// Cadastra um novo produto.
router.post("/", produtoController.cadastrarProduto);

// Atualiza todos os dados do produto cadastrado.
router.put("/:id", produtoController.atualizarProduto);

// Atualiza parcialmente os dados do produto cadastrado.
router.patch("/:id", produtoController.atualizarParcialmenteProduto);

// Exclui um produto cadastrado.
router.delete("/:id", produtoController.excluirProduto);

// Importa o roteador das rotas da API.
module.exports = router;