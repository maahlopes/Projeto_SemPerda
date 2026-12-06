// Importa a conexão com o banco de dados.
const { con } = require("../config/database");

// Lista todos os fornecedores cadastrados.
const listarFornecedores = async () => {
    const [resultado] = await con.query(
        "SELECT * FROM fornecedor ORDER BY id_fornecedor DESC"
    );

    return resultado;
};

// Busca um fornecedor pelo ID.
const buscarFornecedorPorId = async (id) => {
    const [resultado] = await con.query(
        "SELECT * FROM fornecedor WHERE id_fornecedor = ?",
        [id]
    );

    return resultado[0] || null;
};

// Cadastra um novo fornecedor.
const cadastrarFornecedor = async (nome, telefone, endereco_local) => {
    const [resultado] = await con.query(
        `INSERT INTO fornecedor
        (nome, telefone, endereco_local)
        VALUES (?, ?, ?)`,
        [nome, telefone, endereco_local]
    );

    return {
        id_fornecedor: resultado.insertId,
        nome,
        telefone,
        endereco_local
    };
};

// Atualiza um fornecedor completamente.
const atualizarFornecedor = async (
    id,
    nome,
    telefone,
    endereco_local
) => {
    const [resultado] = await con.query(
        `UPDATE fornecedor
        SET nome = ?,
            telefone = ?,
            endereco_local = ?
        WHERE id_fornecedor = ?`,
        [nome, telefone, endereco_local, id]
    );

    if (resultado.affectedRows === 0) {
        const fornecedor = await buscarFornecedorPorId(id);

        return {
            resultado,
            existe: !!fornecedor
        };
    }

    return {
        resultado,
        existe: true
    };
};

// Atualiza parcialmente um fornecedor.
const atualizarParcialmenteFornecedor = async (id, fornecedor) => {
    const camposPermitidos = [
        "nome",
        "telefone",
        "endereco_local"
    ];

    const campos = [];
    const valores = [];

    for (const campo of camposPermitidos) {
        if (Object.prototype.hasOwnProperty.call(fornecedor, campo)) {
            campos.push(`${campo} = ?`);
            valores.push(fornecedor[campo]);
        }
    }

    valores.push(id);

    const [resultado] = await con.query(
        `UPDATE fornecedor
        SET ${campos.join(", ")}
        WHERE id_fornecedor = ?`,
        valores
    );

    return resultado;
};

// Exclui um fornecedor.
const excluirFornecedor = async (id) => {
    const [resultado] = await con.query(
        "DELETE FROM fornecedor WHERE id_fornecedor = ?",
        [id]
    );

    return resultado;
};

// Exporta as funções do Model.
module.exports = {
    listarFornecedores,
    buscarFornecedorPorId,
    cadastrarFornecedor,
    atualizarFornecedor,
    atualizarParcialmenteFornecedor,
    excluirFornecedor
};