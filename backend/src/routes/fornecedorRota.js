// Importa o Express.
const express = require("express");

// Cria o sistema de rotas.
const router = express.Router();

// Importa as funções do Controller de fornecedores.
const fornecedorController = require("../controllers/fornecedorController");

// Lista todos os fornecedores.
router.get("/", fornecedorController.listarFornecedores);

// Busca um fornecedor pelo ID.
router.get("/:id", fornecedorController.buscarFornecedorPorId);

// Cadastra um novo fornecedor.
router.post("/", fornecedorController.cadastrarFornecedor);

// Atualiza um fornecedor completamente.
router.put("/:id", fornecedorController.atualizarFornecedor);

// Atualiza parcialmente um fornecedor.
router.patch("/:id", fornecedorController.atualizarParcialmenteFornecedor);

// Exclui um fornecedor.
router.delete("/:id", fornecedorController.excluirFornecedor);

// Exporta as rotas.
module.exports = router;