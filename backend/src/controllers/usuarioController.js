const usuarioModel = require("../models/usuarioModel");

const {
    criptografarSenha,
    verificarSenha
} = require("../utils/cripto");

// Campos permitidos para cadastro e atualização.
const camposPermitidos = [
    "nome",
    "email",
    "telefone",
    "senha"
];

// Valida o ID recebido pela requisição.
const validarId = (id) => {
    if (
        id === null ||
        id === undefined ||
        String(id).trim() === ""
    ) {
        return false;
    }

    const numero = Number(id);

    return Number.isSafeInteger(numero) && numero > 0;
};

// Verifica se os dados recebidos são um objeto válido.
const validarObjeto = (dados) => {
    return (
        dados &&
        typeof dados === "object" &&
        !Array.isArray(dados)
    );
};

// Verifica se foram enviados campos não permitidos.
const possuiCampoNaoPermitido = (dados) => {
    return Object.keys(dados).some(
        campo => !camposPermitidos.includes(campo)
    );
};

// Valida os dados do usuário.
const validarDadosUsuario = (dados, exigirSenha = false) => {
    if (!validarObjeto(dados)) {
        return false;
    }

    const { nome, email, telefone, senha } = dados;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        typeof email !== "string" ||
        !email.trim()
    ) {
        return false;
    }

    if (
        nome.trim().length > 100 ||
        email.trim().length > 100
    ) {
        return false;
    }

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return false;
    }

    if (
        telefone !== undefined &&
        telefone !== null &&
        typeof telefone !== "string"
    ) {
        return false;
    }

    if (
        typeof telefone === "string" &&
        telefone.trim().length > 20
    ) {
        return false;
    }

    if (
        exigirSenha &&
        (typeof senha !== "string" || senha.length < 8)
    ) {
        return false;
    }

    if (
        senha !== undefined &&
        (typeof senha !== "string" || senha.length < 8)
    ) {
        return false;
    }

    return true;
};

// Salva os dados atualizados do usuário.
const salvarAtualizacaoUsuario = async (
    id,
    dados,
    res
) => {
    const nome = dados.nome.trim();

    const email = dados.email
        .trim()
        .toLowerCase();

    const telefone =
        dados.telefone == null ||
        dados.telefone.trim() === ""
            ? null
            : dados.telefone.trim();

    // Verifica se o e-mail já pertence a outro usuário.
    const usuarioComEmail =
        await usuarioModel.buscarUsuarioPorEmail(email);

    if (
        usuarioComEmail &&
        Number(usuarioComEmail.id_usuario) !== id
    ) {
        return res.status(409).json({
            mensagem: "Este e-mail já está cadastrado."
        });
    }

    // Criptografa a nova senha somente se ela foi informada.
    const senhaHash = dados.senha !== undefined
        ? await criptografarSenha(dados.senha)
        : null;

    const resultado = await usuarioModel.atualizarUsuario(
        id,
        nome,
        email,
        telefone,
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

        const usuario = await usuarioModel.buscarUsuarioPorId(
            Number(id)
        );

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
        if (
            !validarDadosUsuario(req.body, true) ||
            possuiCampoNaoPermitido(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Informe nome, e-mail válido e uma senha com pelo menos 8 caracteres. Confira também os limites dos campos."
            });
        }

        const { nome, email, senha, telefone } = req.body;

        const emailFormatado = email
            .trim()
            .toLowerCase();

        // Verifica se o e-mail já está cadastrado.
        const usuarioExistente =
            await usuarioModel.buscarUsuarioPorEmail(emailFormatado);

        if (usuarioExistente) {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        // Criptografa a senha antes de salvar no banco.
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

        // Compara a senha informada com o hash armazenado.
        const senhaCorreta = await verificarSenha(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        // Retorna somente os dados públicos do usuário.
        return res.status(200).json({
            mensagem: "Login realizado com sucesso.",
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

// Atualiza todos os dados do usuário.
const atualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        if (
            !validarObjeto(req.body) ||
            possuiCampoNaoPermitido(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Envie os dados do usuário em um formato válido."
            });
        }

        // PUT exige nome e e-mail.
        if (
            !Object.prototype.hasOwnProperty.call(req.body, "nome") ||
            !Object.prototype.hasOwnProperty.call(req.body, "email")
        ) {
            return res.status(400).json({
                mensagem: "Informe o nome e o e-mail do usuário."
            });
        }

        if (!validarDadosUsuario(req.body)) {
            return res.status(400).json({
                mensagem: "Informe dados válidos. Se informar uma nova senha, ela deve ter pelo menos 8 caracteres."
            });
        }

        const usuarioId = Number(id);

        const usuarioAtual = await usuarioModel.buscarUsuarioPorId(
            usuarioId
        );

        if (!usuarioAtual) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        const dadosAtualizados = {
            nome: req.body.nome,
            email: req.body.email,
            telefone: req.body.telefone ?? null,
            senha: req.body.senha
        };

        return await salvarAtualizacaoUsuario(
            usuarioId,
            dadosAtualizados,
            res
        );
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

// Atualiza parcialmente os dados do usuário.
const atualizarParcialmenteUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID inválido."
            });
        }

        if (!validarObjeto(req.body)) {
            return res.status(400).json({
                mensagem: "Envie os dados do usuário em um objeto válido."
            });
        }

        const camposEnviados = Object.keys(req.body);

        if (camposEnviados.length === 0) {
            return res.status(400).json({
                mensagem: "Informe pelo menos um campo para atualizar."
            });
        }

        if (possuiCampoNaoPermitido(req.body)) {
            return res.status(400).json({
                mensagem: "Um ou mais campos enviados não são permitidos."
            });
        }

        const usuarioId = Number(id);

        const usuarioAtual = await usuarioModel.buscarUsuarioPorId(
            usuarioId
        );

        if (!usuarioAtual) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        // Combina os dados atuais com os novos dados recebidos.
        const dadosAtualizados = {
            nome: usuarioAtual.nome,
            email: usuarioAtual.email,
            telefone: usuarioAtual.telefone,
            senha: undefined,
            ...req.body
        };

        if (!validarDadosUsuario(dadosAtualizados)) {
            return res.status(400).json({
                mensagem: "Os dados enviados são inválidos. Confira nome, e-mail, telefone e senha."
            });
        }

        return await salvarAtualizacaoUsuario(
            usuarioId,
            dadosAtualizados,
            res
        );
    } catch (erro) {
        console.error("Erro ao atualizar parcialmente o usuário:", erro.message);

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

        const resultado = await usuarioModel.excluirUsuario(
            Number(id)
        );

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
    atualizarParcialmenteUsuario,
    excluirUsuario
};