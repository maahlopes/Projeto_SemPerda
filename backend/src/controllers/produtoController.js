const produtoModel = require("../models/produtoModel");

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

// Valida os dados do produto.
const validarProduto = (produto, exigirQuantidade = false) => {
  if (!produto || typeof produto !== "object" || Array.isArray(produto)) {
    return "Envie os dados do produto em um formato válido.";
  }

  if (
    produto.id_estabelecimento == null ||
    produto.id_categoria == null ||
    typeof produto.nome !== "string" ||
    !produto.nome.trim() ||
    produto.preco_original == null ||
    !produto.data_validade
  ) {
    return "Preencha todos os campos obrigatórios.";
  }

  if (
    !validarId(produto.id_estabelecimento) ||
    !validarId(produto.id_categoria)
  ) {
    return "Os IDs de estabelecimento e categoria devem ser números inteiros positivos.";
  }

  if (
    produto.id_fornecedor != null &&
    !validarId(produto.id_fornecedor)
  ) {
    return "O ID do fornecedor deve ser um número inteiro positivo.";
  }

  if (
    !/^\d+(\.\d{1,2})?$/.test(String(produto.preco_original)) ||
    !Number.isFinite(Number(produto.preco_original)) ||
    Number(produto.preco_original) <= 0 ||
    Number(produto.preco_original) > 99999999.99
  ) {
    return "O preço deve ser positivo, ter até duas casas decimais e não ultrapassar 99999999.99.";
  }

  // Na atualização, a quantidade precisa ser informada.
  if (exigirQuantidade && produto.quantidade == null) {
    return "Informe a quantidade do produto.";
  }

  if (
    produto.quantidade != null &&
    (
      !/^\d+$/.test(String(produto.quantidade)) ||
      !Number.isSafeInteger(Number(produto.quantidade)) ||
      Number(produto.quantidade) < 0
    )
  ) {
    return "A quantidade deve ser um número inteiro igual ou maior que zero.";
  }

  if (
    typeof produto.data_validade !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(produto.data_validade)
  ) {
    return "Informe uma data de validade válida no formato AAAA-MM-DD.";
  }

  const dataValidade = new Date(`${produto.data_validade}T00:00:00Z`);

  if (
    Number.isNaN(dataValidade.getTime()) ||
    dataValidade.toISOString().slice(0, 10) !== produto.data_validade
  ) {
    return "Informe uma data de validade válida no formato AAAA-MM-DD.";
  }

  if (produto.nome.trim().length > 100) {
    return "O nome do produto deve ter até 100 caracteres.";
  }

  if (
    produto.marca != null &&
    (
      typeof produto.marca !== "string" ||
      produto.marca.length > 100
    )
  ) {
    return "A marca deve ser um texto com até 100 caracteres.";
  }

  return null;
};

// Lista todos os produtos.
const listarProdutos = async (req, res) => {
  try {
    const produtos = await produtoModel.listarProdutos();
    return res.status(200).json(produtos);
  } catch (erro) {
    console.error("Erro ao listar produtos:", erro);

    return res.status(500).json({
      mensagem: "Erro ao buscar produtos."
    });
  }
};

// Cadastra um novo produto.
const cadastrarProduto = async (req, res) => {
  try {
    const produto = req.body;
    const erroValidacao = validarProduto(produto);

    if (erroValidacao) {
      return res.status(400).json({
        mensagem: erroValidacao
      });
    }

    const resultado = await produtoModel.cadastrarProduto(produto);

    return res.status(201).json({
      mensagem: "Produto cadastrado com sucesso!",
      id_produto: resultado.insertId
    });
  } catch (erro) {
    console.error("Erro ao cadastrar produto:", erro);

    if (
      erro.code === "ER_NO_REFERENCED_ROW_2" ||
      erro.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensagem: "O estabelecimento, fornecedor ou categoria informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar produto."
    });
  }
};

// Atualiza um produto.
const atualizarProduto = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "Informe um ID de produto válido."
      });
    }

    const produto = req.body;

    // Exige a quantidade para evitar zerá-la sem querer.
    const erroValidacao = validarProduto(produto, true);

    if (erroValidacao) {
      return res.status(400).json({
        mensagem: erroValidacao
      });
    }

    const resultado = await produtoModel.atualizarProduto(
      Number(req.params.id),
      produto
    );

    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Produto não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Produto atualizado com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao atualizar produto:", erro);

    if (
      erro.code === "ER_NO_REFERENCED_ROW_2" ||
      erro.code === "ER_NO_REFERENCED_ROW"
    ) {
      return res.status(400).json({
        mensagem: "O estabelecimento, fornecedor ou categoria informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar produto."
    });
  }
};

// Exclui um produto.
const excluirProduto = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "Informe um ID de produto válido."
      });
    }

    const resultado = await produtoModel.excluirProduto(
      Number(req.params.id)
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Produto não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Produto excluído com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao excluir produto:", erro);

    if (
      erro.code === "ER_ROW_IS_REFERENCED_2" ||
      erro.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensagem: "Não é possível excluir este produto porque existem registros relacionados a ele."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao excluir produto."
    });
  }
};

module.exports = {
  listarProdutos,
  cadastrarProduto,
  atualizarProduto,
  excluirProduto
};