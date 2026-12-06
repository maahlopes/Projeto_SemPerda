const ofertaModel = require("../models/ofertaModel");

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

// Valida os dados da oferta.
const validarOferta = async (oferta, exigirStatus = false) => {
  if (!oferta || typeof oferta !== "object" || Array.isArray(oferta)) {
    return "Envie os dados da oferta em um formato válido.";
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
    typeof oferta.data_inicio !== "string" ||
    typeof oferta.data_fim !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(oferta.data_inicio) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(oferta.data_fim)
  ) {
    return "Informe datas válidas no formato AAAA-MM-DD.";
  }

  const dataInicio = new Date(`${oferta.data_inicio}T00:00:00Z`);
  const dataFim = new Date(`${oferta.data_fim}T00:00:00Z`);

  if (
    Number.isNaN(dataInicio.getTime()) ||
    Number.isNaN(dataFim.getTime()) ||
    dataInicio.toISOString().slice(0, 10) !== oferta.data_inicio ||
    dataFim.toISOString().slice(0, 10) !== oferta.data_fim
  ) {
    return "Informe datas válidas no formato AAAA-MM-DD.";
  }

  if (dataFim < dataInicio) {
    return "A data final não pode ser anterior à data inicial.";
  }

  if (exigirStatus && oferta.status == null) {
    return "Informe o status da oferta.";
  }

  const statusPermitidos = ["Ativa", "Encerrada", "Cancelada"];

  if (
    oferta.status != null &&
    !statusPermitidos.includes(oferta.status)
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

  if (precoPromocional >= precoOriginal) {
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
    console.error("Erro ao cadastrar oferta:", erro);

    if (
      erro.code === "ER_NO_REFERENCED_ROW_2" ||
      erro.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensagem: "O produto informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar oferta."
    });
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
    console.error("Erro ao atualizar oferta:", erro);

    if (
      erro.code === "ER_NO_REFERENCED_ROW_2" ||
      erro.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensagem: "O produto informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar oferta."
    });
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

    const camposPermitidos = [
      "id_produto",
      "percentual_desconto",
      "preco_promocional",
      "data_inicio",
      "data_fim",
      "status"
    ];

    const camposEnviados = Object.keys(req.body || {});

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
    console.error("Erro ao atualizar oferta parcialmente:", erro);

    if (
      erro.code === "ER_NO_REFERENCED_ROW_2" ||
      erro.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensagem: "O produto informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar oferta."
    });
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

module.exports = {
  listarOfertas,
  cadastrarOferta,
  atualizarOferta,
  atualizarParcialmenteOferta,
  excluirOferta
};