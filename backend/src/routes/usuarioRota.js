// Importa o Express da biblioteca Node.js (da pasta node_modules).
const express = require("express");

// Cria um roteador Express para organizar todas as rotas da API em arquivos separados.
const router = express.Router();

// Importa o controller responsável pelo processamento das operações de usuários.
const usuarioController = require("../controllers/usuarioController");

// Lista todos os usuários cadastrados.
router.get("/", usuarioController.listarUsuarios);

// Realiza o login dos usuários.
router.post("/login", usuarioController.loginUsuario);

// Busca um usuário cadastrado pelo ID.
router.get("/:id", usuarioController.buscarUsuarioPorId);

// Cadastra um novo usuário.
router.post("/", usuarioController.cadastrarUsuario);

// Atualiza todos os dados do usuário cadastrado.
router.put("/:id", usuarioController.atualizarUsuario);

// Atualiza parcialmente os dados do usuário cadastrado.
router.patch("/:id", usuarioController.atualizarParcialmenteUsuario);

// Exclui um usuário cadastrado.
router.delete("/:id", usuarioController.excluirUsuario);

// Importa o roteador das rotas da API.
module.exports = router;