const ongModel = require("../models/ongModel");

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

// Valida os dados da ONG.
const validarDadosOng = (dados) => {
    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        return false;
    }

    const { nome, endereco, telefone, email } = dados;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        return false;
    }

    if (
        endereco !== undefined &&
        endereco !== null &&
        (
            typeof endereco !== "string" ||
            endereco.trim().length > 200
        )
    ) {
        return false;
    }

    if (
        telefone !== undefined &&
        telefone !== null &&
        (
            typeof telefone !== "string" ||
            telefone.trim().length > 20
        )
    ) {
        return false;
    }

    if (
        email !== undefined &&
        email !== null &&
        (
            typeof email !== "string" ||
            email.trim().length > 100
        )
    ) {
        return false;
    }

    const emailLimpo = email?.trim() || "";

    if (
        emailLimpo &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)
    ) {
        return false;
    }

    return true;
};

// Organiza os dados antes de enviar ao Model.
const normalizarDadosOng = (dados) => ({
    nome: dados.nome.trim(),
    endereco: dados.endereco?.trim() || null,
    telefone: dados.telefone?.trim() || null,
    email: dados.email?.trim() || null
});

// Trata erros do banco de dados.
const tratarErro = (erro, res, operacao) => {
    console.error(`Erro ao ${operacao} ONG:`, erro.message);

    if (
        erro.code === "ER_ROW_IS_REFERENCED_2" ||
        erro.code === "ER_ROW_IS_REFERENCED"
    ) {
        return res.status(409).json({
            mensagem: "Não é possível excluir esta ONG porque existem doações vinculadas a ela."
        });
    }

    return res.status(500).json({
        mensagem: `Erro interno ao ${operacao} ONG.`
    });
};

// Lista todas as ONGs.
const listarOngs = async (req, res) => {
    try {
        const ongs = await ongModel.listarOngs();

        return res.status(200).json(ongs);
    } catch (erro) {
        return tratarErro(erro, res, "listar");
    }
};

// Busca uma ONG pelo ID.
const buscarOngPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID da ONG inválido."
            });
        }

        const ong = await ongModel.buscarOngPorId(Number(id));

        if (!ong) {
            return res.status(404).json({
                mensagem: "ONG não encontrada."
            });
        }

        return res.status(200).json(ong);
    } catch (erro) {
        return tratarErro(erro, res, "buscar");
    }
};

// Cadastra uma nova ONG.
const cadastrarOng = async (req, res) => {
    try {
        if (!validarDadosOng(req.body)) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os limites de caracteres dos demais campos."
            });
        }

        const dados = normalizarDadosOng(req.body);

        const ong = await ongModel.cadastrarOng(
            dados.nome,
            dados.endereco,
            dados.telefone,
            dados.email
        );

        return res.status(201).json({
            mensagem: "ONG cadastrada com sucesso!",
            ong
        });
    } catch (erro) {
        return tratarErro(erro, res, "cadastrar");
    }
};

// Atualiza uma ONG completamente.
const atualizarOng = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID da ONG inválido."
            });
        }

        if (!validarDadosOng(req.body)) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os limites de caracteres dos demais campos."
            });
        }

        const dados = normalizarDadosOng(req.body);

        const resultado = await ongModel.atualizarOng(
            Number(id),
            dados.nome,
            dados.endereco,
            dados.telefone,
            dados.email
        );

        if (!resultado.existe) {
            return res.status(404).json({
                mensagem: "ONG não encontrada."
            });
        }

        return res.status(200).json({
            mensagem: "ONG atualizada com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar");
    }
};

// Atualiza parcialmente uma ONG.
const atualizarParcialmenteOng = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID da ONG inválido."
            });
        }

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Envie os dados da ONG em um objeto válido."
            });
        }

        const camposPermitidos = [
            "nome",
            "endereco",
            "telefone",
            "email"
        ];

        const camposEnviados = Object.keys(req.body);

        if (camposEnviados.length === 0) {
            return res.status(400).json({
                mensagem: "Informe pelo menos um campo para atualizar."
            });
        }

        const campoInvalido = camposEnviados.some(
            campo => !camposPermitidos.includes(campo)
        );

        if (campoInvalido) {
            return res.status(400).json({
                mensagem: "Um ou mais campos enviados não são permitidos."
            });
        }

        const ongAtual = await ongModel.buscarOngPorId(Number(id));

        if (!ongAtual) {
            return res.status(404).json({
                mensagem: "ONG não encontrada."
            });
        }

        const ongAtualizada = {
            ...ongAtual,
            ...req.body
        };

        if (!validarDadosOng(ongAtualizada)) {
            return res.status(400).json({
                mensagem: "Os dados da ONG são inválidos. Confira o nome, endereço, telefone e e-mail."
            });
        }

        const dados = {};

        for (const campo of camposEnviados) {
            if (campo === "nome") {
                dados[campo] = req.body[campo].trim();
            } else {
                dados[campo] = req.body[campo]?.trim() || null;
            }
        }

        await ongModel.atualizarParcialmenteOng(
            Number(id),
            dados
        );

        return res.status(200).json({
            mensagem: "ONG atualizada parcialmente com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar parcialmente");
    }
};

// Exclui uma ONG.
const excluirOng = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID da ONG inválido."
            });
        }

        const resultado = await ongModel.excluirOng(Number(id));

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "ONG não encontrada."
            });
        }

        return res.status(200).json({
            mensagem: "ONG excluída com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "excluir");
    }
};

// Exporta as funções do Controller.
module.exports = {
    listarOngs,
    buscarOngPorId,
    cadastrarOng,
    atualizarOng,
    atualizarParcialmenteOng,
    excluirOng
};