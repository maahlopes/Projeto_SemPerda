// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações das categorias.
const categoriaController = require("../controllers/categoriaController");

// Lista todas categorias cadastradas.
router.get("/", categoriaController.listarCategorias);

// Busca uma categoria cadastrado pelo ID.
router.get("/:id", categoriaController.buscarCategoriaPorId);

// Cadastra uma nova categoria.
router.post("/", categoriaController.cadastrarCategoria);

// Atualiza todos os dados da categoria cadastrada.
router.put("/:id", categoriaController.atualizarCategoria);

// Atualiza parcialmente os dados da categoria cadastrada.
router.patch("/:id", categoriaController.atualizarParcialmenteCategoria);

// Exclui uma categoria cadastrada.
router.delete("/:id", categoriaController.excluirCategoria);

// Importa o roteador das rotas da API.
module.exports = router;