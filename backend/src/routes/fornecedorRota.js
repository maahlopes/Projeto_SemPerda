// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações dos fornecedores.
const fornecedorController = require("../controllers/fornecedorController");

// Lista todos os fornecedores cadastradoa.
router.get("/", fornecedorController.listarFornecedores);

// Busca um fornecedor cadastrado pelo ID.
router.get("/:id", fornecedorController.buscarFornecedorPorId);

// Cadastra um novo fornecedor.
router.post("/", fornecedorController.cadastrarFornecedor);

// Atualiza todos os dados do fornecedor cadastrado.
router.put("/:id", fornecedorController.atualizarFornecedor);

// Atualiza parcialmente os dados do fornecedor cadastrado.
router.patch("/:id", fornecedorController.atualizarParcialmenteFornecedor);

// Exclui um fornecedor cadastrado.
router.delete("/:id", fornecedorController.excluirFornecedor);

// Importa o roteador das rotas da API.
module.exports = router;