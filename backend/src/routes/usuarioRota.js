const express = require("express");

const router = express.Router();

const usuarioController = require("../controllers/usuarioController");

// Lista todos os usuários.
router.get("/", usuarioController.listarUsuarios);

// Realiza o login.
router.post("/login", usuarioController.loginUsuario);

// Busca um usuário pelo ID.
router.get("/:id", usuarioController.buscarUsuarioPorId);

// Cadastra um novo usuário.
router.post("/", usuarioController.cadastrarUsuario);

// Atualiza os dados de um usuário.
router.put("/:id", usuarioController.atualizarUsuario);

// Exclui um usuário.
router.delete("/:id", usuarioController.excluirUsuario);

module.exports = router;