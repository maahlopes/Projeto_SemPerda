// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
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

// Atualiza todos os dados do usuário.
router.put("/:id", usuarioController.atualizarUsuario);

// Atualiza parcialmente os dados do usuário.
router.patch("/:id", usuarioController.atualizarParcialmenteUsuario);

// Exclui um usuário.
router.delete("/:id", usuarioController.excluirUsuario);

module.exports = router;