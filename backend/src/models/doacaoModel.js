const { con } = require("../config/database");

// Lista todas as doações.
const listarDoacoes = async () => {
  const [doacoes] = await con.query(
    "SELECT * FROM doacao"
  );

  return doacoes;
};

// Busca uma doação pelo ID.
const buscarDoacaoPorId = async (id) => {
  const [doacoes] = await con.query(
    `SELECT
      id_doacao,
      id_usuario,
      id_produto,
      id_ong,
      quantidade,
      DATE_FORMAT(data_doacao, '%Y-%m-%d') AS data_doacao
    FROM doacao
    WHERE id_doacao = ?
    LIMIT 1`,
    [id]
  );

  return doacoes[0] || null;
};

// Cadastra uma nova doação.
const cadastrarDoacao = async (
  id_usuario,
  id_produto,
  id_ong,
  quantidade,
  data_doacao
) => {
  const [resultado] = await con.query(
    `INSERT INTO doacao
    (id_usuario, id_produto, id_ong, quantidade, data_doacao)
    VALUES (?, ?, ?, ?, ?)`,
    [id_usuario, id_produto, id_ong, quantidade, data_doacao]
  );

  return resultado.insertId;
};

// Atualiza os dados completos de uma doação.
const atualizarDoacao = async (
  id,
  id_usuario,
  id_produto,
  id_ong,
  quantidade,
  data_doacao
) => {
  const [resultado] = await con.query(
    `UPDATE doacao
    SET id_usuario = ?,
        id_produto = ?,
        id_ong = ?,
        quantidade = ?,
        data_doacao = ?
    WHERE id_doacao = ?`,
    [id_usuario, id_produto, id_ong, quantidade, data_doacao, id]
  );

  // Verifica se a doação existe quando nenhuma linha foi alterada.
  let existe = true;

  if (resultado.affectedRows === 0) {
    const [doacoes] = await con.query(
      "SELECT id_doacao FROM doacao WHERE id_doacao = ?",
      [id]
    );

    existe = doacoes.length > 0;
  }

  return { resultado, existe };
};

// Atualiza parcialmente uma doação.
const atualizarParcialmenteDoacao = async (id, doacao) => {
  const camposPermitidos = [
    "id_usuario",
    "id_produto",
    "id_ong",
    "quantidade",
    "data_doacao"
  ];

  const campos = [];
  const valores = [];

  for (const campo of camposPermitidos) {
    if (Object.prototype.hasOwnProperty.call(doacao, campo)) {
      campos.push(`${campo} = ?`);
      valores.push(doacao[campo]);
    }
  }

  valores.push(id);

  const [resultado] = await con.query(
    `UPDATE doacao SET ${campos.join(", ")}
    WHERE id_doacao = ?`,
    valores
  );

  return resultado;
};

// Exclui uma doação.
const excluirDoacao = async (id) => {
  const [resultado] = await con.query(
    "DELETE FROM doacao WHERE id_doacao = ?",
    [id]
  );

  return resultado.affectedRows;
};

// Exporta as funções do Model.
module.exports = {
  listarDoacoes,
  buscarDoacaoPorId,
  cadastrarDoacao,
  atualizarDoacao,
  atualizarParcialmenteDoacao,
  excluirDoacao
};