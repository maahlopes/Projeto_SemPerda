// Importamos o Express.
const express = require("express");

// Criamos um roteador.
const router = express.Router();

// Importamos o Controller de produtos.
const produtoController = require("../controllers/produtoController");

// (GET: /produtos) Criamos a rota para listar os produtos.
router.get("/", produtoController.listarProdutos);

// (POST: /produtos) Criamos a rota para cadastrar produtos.
router.post("/", produtoController.cadastrarProduto);

// (PUT: /produtos/:id) Criamos a rota para atualizar produtos.
router.put("/:id", produtoController.atualizarProduto);

// (PATCH: /produtos/:id) Atualiza parcialmente um produto.
router.patch("/:id", produtoController.atualizarParcialmenteProduto);

// (DELETE: /produtos/:id) Criamos a rota para excluir produtos.
router.delete("/:id", produtoController.excluirProduto);

// Exportamos o roteador.
module.exports = router;