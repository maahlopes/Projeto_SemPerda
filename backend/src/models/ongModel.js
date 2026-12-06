const { con } = require("../config/database");

// Lista todas as ONGs.
const listarOngs = async () => {
    const [ongs] = await con.query(
        "SELECT * FROM ong ORDER BY id_ong DESC"
    );

    return ongs;
};

// Busca uma ONG pelo ID.
const buscarOngPorId = async (id) => {
    const [ongs] = await con.query(
        "SELECT * FROM ong WHERE id_ong = ?",
        [id]
    );

    return ongs[0] || null;
};

// Cadastra uma nova ONG.
const cadastrarOng = async (nome, endereco, telefone, email) => {
    const [resultado] = await con.query(
        `INSERT INTO ong (nome, endereco, telefone, email)
         VALUES (?, ?, ?, ?)`,
        [nome, endereco, telefone, email]
    );

    return {
        id_ong: resultado.insertId,
        nome,
        endereco,
        telefone,
        email
    };
};

// Atualiza uma ONG completamente.
const atualizarOng = async (id, nome, endereco, telefone, email) => {
    const [resultado] = await con.query(
        `UPDATE ong
         SET nome = ?, endereco = ?, telefone = ?, email = ?
         WHERE id_ong = ?`,
        [nome, endereco, telefone, email, id]
    );

    if (resultado.affectedRows === 0) {
        const ong = await buscarOngPorId(id);

        return {
            resultado,
            existe: !!ong
        };
    }

    return {
        resultado,
        existe: true
    };
};

// Atualiza parcialmente uma ONG.
const atualizarParcialmenteOng = async (id, ong) => {
    const camposPermitidos = [
        "nome",
        "endereco",
        "telefone",
        "email"
    ];

    const campos = [];
    const valores = [];

    for (const campo of camposPermitidos) {
        if (Object.prototype.hasOwnProperty.call(ong, campo)) {
            campos.push(`${campo} = ?`);
            valores.push(ong[campo]);
        }
    }

    valores.push(id);

    const [resultado] = await con.query(
        `UPDATE ong
         SET ${campos.join(", ")}
         WHERE id_ong = ?`,
        valores
    );

    return resultado;
};

// Exclui uma ONG.
const excluirOng = async (id) => {
    const [resultado] = await con.query(
        "DELETE FROM ong WHERE id_ong = ?",
        [id]
    );

    return resultado;
};

// Exporta as funções do Model.
module.exports = {
    listarOngs,
    buscarOngPorId,
    cadastrarOng,
    atualizarOng,
    atualizarParcialmenteOng,
    excluirOng
};