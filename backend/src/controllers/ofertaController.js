const ofertaModel = require("../models/ofertaModel");

const camposPermitidos = [
    "id_produto",
    "percentual_desconto",
    "preco_promocional",
    "data_inicio",
    "data_fim",
    "status"
];

// Valida se um ID é um número inteiro positivo.
const validarId = (id) => {
    return (
        id !== null &&
        id !== undefined &&
        String(id).trim() !== "" &&
        Number.isSafeInteger(Number(id)) &&
        Number(id) > 0
    );
};

// Verifica se os dados são um objeto válido.
const validarObjeto = (dados) => {
    return (
        dados !== null &&
        typeof dados === "object" &&
        !Array.isArray(dados)
    );
};

// Verifica se existem campos não permitidos.
const possuiCampoNaoPermitido = (dados) => {
    return Object.keys(dados).some(
        campo => !camposPermitidos.includes(campo)
    );
};

// Valida se uma data existe realmente.
const validarData = (data) => {
    if (
        typeof data !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data)
    ) {
        return false;
    }

    const dataConvertida = new Date(`${data}T00:00:00Z`);

    return (
        !Number.isNaN(dataConvertida.getTime()) &&
        dataConvertida.toISOString().slice(0, 10) === data
    );
};

// Valida os dados da oferta.
const validarOferta = async (oferta, exigirStatus = false) => {
    if (!validarObjeto(oferta)) {
        return "Envie os dados da oferta em um formato válido.";
    }

    if (possuiCampoNaoPermitido(oferta)) {
        return "Um ou mais campos enviados não são permitidos.";
    }

    if (
        oferta.id_produto == null ||
        oferta.preco_promocional == null ||
        !oferta.data_inicio ||
        !oferta.data_fim
    ) {
        return "Preencha todos os campos obrigatórios.";
    }

    if (!validarId(oferta.id_produto)) {
        return "O ID do produto deve ser um número inteiro positivo.";
    }

    if (
        !/^\d+(\.\d{1,2})?$/.test(String(oferta.preco_promocional)) ||
        !Number.isFinite(Number(oferta.preco_promocional)) ||
        Number(oferta.preco_promocional) <= 0 ||
        Number(oferta.preco_promocional) > 99999999.99
    ) {
        return "O preço promocional deve ser positivo e ter até duas casas decimais.";
    }

    if (
        oferta.percentual_desconto != null &&
        (
            !/^\d+(\.\d{1,2})?$/.test(String(oferta.percentual_desconto)) ||
            !Number.isFinite(Number(oferta.percentual_desconto)) ||
            Number(oferta.percentual_desconto) < 0 ||
            Number(oferta.percentual_desconto) > 100
        )
    ) {
        return "O desconto deve estar entre 0 e 100 e ter até duas casas decimais.";
    }

    if (
        !validarData(oferta.data_inicio) ||
        !validarData(oferta.data_fim)
    ) {
        return "Informe datas válidas no formato AAAA-MM-DD.";
    }

    if (oferta.data_fim < oferta.data_inicio) {
        return "A data final não pode ser anterior à data inicial.";
    }

    if (
        exigirStatus &&
        (typeof oferta.status !== "string" || !oferta.status.trim())
    ) {
        return "Informe o status da oferta.";
    }

    const statusPermitidos = [
        "Ativa",
        "Encerrada",
        "Cancelada"
    ];

    // Se o status for enviado, ele precisa ser válido.
    if (
        Object.prototype.hasOwnProperty.call(oferta, "status") &&
        (
            typeof oferta.status !== "string" ||
            !statusPermitidos.includes(oferta.status)
        )
    ) {
        return "O status deve ser Ativa, Encerrada ou Cancelada.";
    }

    const produto = await ofertaModel.buscarProdutoPorId(
        Number(oferta.id_produto)
    );

    if (!produto) {
        return "O produto informado não existe.";
    }

    const precoOriginal = Number(produto.preco_original);
    const precoPromocional = Number(oferta.preco_promocional);

    if (
        !Number.isFinite(precoOriginal) ||
        precoOriginal <= 0 ||
        precoPromocional >= precoOriginal
    ) {
        return "O preço promocional deve ser menor que o preço original.";
    }

    if (oferta.percentual_desconto != null) {
        const descontoCalculado = Math.round(
            ((precoOriginal - precoPromocional) / precoOriginal) * 10000
        ) / 100;

        if (Number(oferta.percentual_desconto) !== descontoCalculado) {
            return "O percentual de desconto não corresponde aos preços informados.";
        }
    }

    return null;
};

// Trata erros relacionados ao produto.
const tratarErroBanco = (erro, res, operacao) => {
    console.error(`Erro ao ${operacao} oferta:`, erro);

    if (
        erro.code === "ER_NO_REFERENCED_ROW_2" ||
        erro.code === "ER_NO_REFERENCED_ROW"
    ) {
        return res.status(400).json({
            mensagem: "O produto informado não existe."
        });
    }

    return res.status(500).json({
        mensagem: `Erro ao ${operacao} oferta.`
    });
};

// Lista todas as ofertas.
const listarOfertas = async (req, res) => {
    try {
        const ofertas = await ofertaModel.listarOfertas();

        return res.status(200).json(ofertas);
    } catch (erro) {
        console.error("Erro ao listar ofertas:", erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar ofertas."
        });
    }
};

// Busca uma oferta pelo ID.
const buscarOfertaPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "Informe um ID de oferta válido."
            });
        }

        const oferta = await ofertaModel.buscarOfertaPorId(Number(id));

        if (!oferta) {
            return res.status(404).json({
                mensagem: "Oferta não encontrada."
            });
        }

        return res.status(200).json(oferta);
    } catch (erro) {
        console.error("Erro ao buscar oferta:", erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar oferta."
        });
    }
};

// Cadastra uma nova oferta.
const cadastrarOferta = async (req, res) => {
    try {
        const oferta = req.body;

        const erroValidacao = await validarOferta(oferta);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const resultado = await ofertaModel.cadastrarOferta(oferta);

        return res.status(201).json({
            mensagem: "Oferta cadastrada com sucesso!",
            id_oferta: resultado.insertId
        });
    } catch (erro) {
        return tratarErroBanco(erro, res, "cadastrar");
    }
};

// Atualiza uma oferta completamente.
const atualizarOferta = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensagem: "Informe um ID de oferta válido."
            });
        }

        const oferta = req.body;

        const erroValidacao = await validarOferta(oferta, true);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const resultado = await ofertaModel.atualizarOferta(
            Number(req.params.id),
            oferta
        );

        if (!resultado.existe) {
            return res.status(404).json({
                mensagem: "Oferta não encontrada."
            });
        }

        return res.status(200).json({
            mensagem: "Oferta atualizada com sucesso!"
        });
    } catch (erro) {
        return tratarErroBanco(erro, res, "atualizar");
    }
};

// Atualiza parcialmente uma oferta.
const atualizarParcialmenteOferta = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensagem: "Informe um ID de oferta válido."
            });
        }

        if (!validarObjeto(req.body)) {
            return res.status(400).json({
                mensagem: "Envie os dados em um formato válido."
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

        const ofertaAtual = await ofertaModel.buscarOfertaPorId(
            Number(req.params.id)
        );

        if (!ofertaAtual) {
            return res.status(404).json({
                mensagem: "Oferta não encontrada."
            });
        }

        const ofertaAtualizada = {
            ...ofertaAtual,
            ...req.body
        };

        const erroValidacao = await validarOferta(ofertaAtualizada);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        await ofertaModel.atualizarParcialmenteOferta(
            Number(req.params.id),
            req.body
        );

        return res.status(200).json({
            mensagem: "Oferta atualizada parcialmente com sucesso!"
        });
    } catch (erro) {
        return tratarErroBanco(erro, res, "atualizar parcialmente");
    }
};

// Exclui uma oferta.
const excluirOferta = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensagem: "Informe um ID de oferta válido."
            });
        }

        const resultado = await ofertaModel.excluirOferta(
            Number(req.params.id)
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Oferta não encontrada."
            });
        }

        return res.status(200).json({
            mensagem: "Oferta excluída com sucesso!"
        });
    } catch (erro) {
        console.error("Erro ao excluir oferta:", erro);

        return res.status(500).json({
            mensagem: "Erro ao excluir oferta."
        });
    }
};

// Exporta as funções do Controller.
module.exports = {
    listarOfertas,
    buscarOfertaPorId,
    cadastrarOferta,
    atualizarOferta,
    atualizarParcialmenteOferta,
    excluirOferta
};