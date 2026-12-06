const usuarioModel = require("../models/usuarioModel");
const jwt = require("jsonwebtoken");

const {
  criptografarSenha,
  verificarSenha
} = require("../utils/cripto");

// Valida o ID recebido pela requisição.
const validarId = (id) => {
  const numero = Number(id);

  return Number.isSafeInteger(numero) && numero > 0;
};

// Verifica se o usuário autenticado é dono da conta.
const verificarDonoDaConta = (req, res, id) => {
  if (req.usuario.id_usuario !== Number(id)) {
    res.status(403).json({
      mensagem: "Você não tem permissão para acessar esta conta."
    });

    return false;
  }

  return true;
};

// Valida os dados do usuário.
const validarDadosUsuario = (dados, exigirSenha = true) => {
  const { nome, email, telefone, senha } = dados || {};

  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    (
      telefone != null &&
      (typeof telefone !== "string" || !telefone.trim())
    )
  ) {
    return false;
  }

  if (
    nome.trim().length > 100 ||
    email.trim().length > 100 ||
    (telefone != null && telefone.trim().length > 20)
  ) {
    return false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return false;
  }

  if (exigirSenha && typeof senha !== "string") {
    return false;
  }

  if (
    (exigirSenha || senha !== undefined) &&
    (typeof senha !== "string" || senha.length < 8)
  ) {
    return false;
  }

  return true;
};

// Lista todos os usuários.
const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await usuarioModel.listarUsuarios();

    return res.status(200).json(usuarios);
  } catch (erro) {
    console.error("Erro ao listar usuários:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao listar usuários."
    });
  }
};

// Busca um usuário pelo ID.
const buscarUsuarioPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    if (!verificarDonoDaConta(req, res, id)) {
      return;
    }

    const usuario = await usuarioModel.buscarUsuarioPorId(Number(id));

    if (!usuario) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json(usuario);
  } catch (erro) {
    console.error("Erro ao buscar usuário:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao buscar usuário."
    });
  }
};

// Cadastra um novo usuário.
const cadastrarUsuario = async (req, res) => {
  try {
    if (!validarDadosUsuario(req.body)) {
      return res.status(400).json({
        mensagem: "Informe nome, e-mail, telefone e uma senha com pelo menos 8 caracteres."
      });
    }

    const { nome, email, senha, telefone } = req.body;

    const emailFormatado = email.trim().toLowerCase();

    const usuarioExistente = await usuarioModel.buscarUsuarioPorEmail(
      emailFormatado
    );

    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    const senhaHash = await criptografarSenha(senha);

    const id = await usuarioModel.cadastrarUsuario(
      nome.trim(),
      emailFormatado,
      senhaHash,
      telefone?.trim() || null
    );

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso.",
      id_usuario: id
    });
  } catch (erro) {
    console.error("Erro ao cadastrar usuário:", erro.message);

    if (erro.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar usuário."
    });
  }
};

// Realiza o login do usuário.
const loginUsuario = async (req, res) => {
  try {
    const { email, senha } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof senha !== "string" ||
      !senha
    ) {
      return res.status(400).json({
        mensagem: "Informe o e-mail e a senha."
      });
    }

    const usuario = await usuarioModel.buscarUsuarioPorEmail(
      email.trim().toLowerCase()
    );

    if (!usuario) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    const senhaCorreta = await verificarSenha(
      senha,
      usuario.senha
    );

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        mensagem: "Configuração de autenticação indisponível."
      });
    }

    const token = jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        email: usuario.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h"
      }
    );

    return res.status(200).json({
      mensagem: "Login realizado com sucesso.",
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
        telefone: usuario.telefone
      }
    });
  } catch (erro) {
    console.error("Erro ao realizar login:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login."
    });
  }
};

// Atualiza os dados de um usuário.
const atualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        mensagem: "Envie os dados do usuário em um formato válido."
      });
    }

    const usuarioId = Number(id);

    const usuarioAtual = await usuarioModel.buscarUsuarioPorId(usuarioId);

    if (!usuarioAtual) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    // Mantém os dados atuais quando um campo não é enviado.
    const dadosAtualizados = {
      nome: req.body.nome ?? usuarioAtual.nome,
      email: req.body.email ?? usuarioAtual.email,
      telefone: req.body.telefone !== undefined
        ? req.body.telefone
        : usuarioAtual.telefone,
      senha: req.body.senha
    };

    if (!validarDadosUsuario(dadosAtualizados, false)) {
      return res.status(400).json({
        mensagem: "Informe dados válidos. Se informar uma nova senha, ela deve ter pelo menos 8 caracteres."
      });
    }

    const emailFormatado = dadosAtualizados.email.trim().toLowerCase();

    const usuarioComEmail = await usuarioModel.buscarUsuarioPorEmail(
      emailFormatado
    );

    if (
      usuarioComEmail &&
      Number(usuarioComEmail.id_usuario) !== usuarioId
    ) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    // Só gera outro hash quando uma nova senha é enviada.
    const senhaHash = dadosAtualizados.senha !== undefined
      ? await gerarHashSenha(dadosAtualizados.senha)
      : null;

    const resultado = await usuarioModel.atualizarUsuario(
      usuarioId,
      dadosAtualizados.nome.trim(),
      emailFormatado,
      dadosAtualizados.telefone?.trim() || null,
      senhaHash
    );

    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Usuário atualizado com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao atualizar usuário:", erro.message);

    if (erro.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar usuário."
    });
  }
};

// Exclui um usuário.
const excluirUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    if (!verificarDonoDaConta(req, res, id)) {
      return;
    }

    const resultado = await usuarioModel.excluirUsuario(Number(id));

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Usuário excluído com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao excluir usuário:", erro.message);

    if (
      erro.code === "ER_ROW_IS_REFERENCED_2" ||
      erro.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensagem: "Não é possível excluir este usuário porque existem doações vinculadas a ele."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao excluir usuário."
    });
  }
};

// Exporta as funções do Controller.
module.exports = {
  listarUsuarios,
  buscarUsuarioPorId,
  cadastrarUsuario,
  loginUsuario,
  atualizarUsuario,
  excluirUsuario
};