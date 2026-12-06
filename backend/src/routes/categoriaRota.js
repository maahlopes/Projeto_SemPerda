const express = require("express");

// Cria o sistema de rotas.
const router = express.Router();

// Importa as funções do Controller de categorias.
const categoriaController = require("../controllers/categoriaController");

// Lista todas as categorias.
router.get("/", categoriaController.listarCategorias);

// Busca uma categoria pelo ID.
router.get("/:id", categoriaController.buscarCategoriaPorId);

// Cadastra uma nova categoria.
router.post("/", categoriaController.cadastrarCategoria);

// Atualiza uma categoria completamente.
router.put("/:id", categoriaController.atualizarCategoria);

// Atualiza parcialmente uma categoria.
router.patch("/:id", categoriaController.atualizarParcialmenteCategoria);

// Exclui uma categoria.
router.delete("/:id", categoriaController.excluirCategoria);

// Exporta as rotas.
module.exports = router;