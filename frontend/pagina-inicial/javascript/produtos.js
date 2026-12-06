const formProduto = document.getElementById("formProduto");
const mensagemProduto = document.getElementById("mensagemProduto");

// Endereço da API.
const API_URL = "http://localhost:3000/produtos";

// Cadastro de produto.
formProduto.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Captura os campos seguindo os nomes do MySQL.
    const id_estabelecimento = document.getElementById("id_estabelecimento").value;
    const id_fornecedor = document.getElementById("id_fornecedor").value;
    const id_categoria = document.getElementById("id_categoria").value;
    const nome = document.getElementById("nome").value.trim();
    const quantidade = document.getElementById("quantidade").value;
    const marca = document.getElementById("marca").value.trim();
    const preco_original = document.getElementById("preco_original").value;
    const data_validade = document.getElementById("data_validade").value;

    // Organiza os dados para enviar ao backend.
    const produto = {
        id_estabelecimento: Number(id_estabelecimento),
        id_fornecedor: id_fornecedor ? Number(id_fornecedor) : null,
        id_categoria: Number(id_categoria),
        nome: nome,
        quantidade: quantidade === "" ? 0 : Number(quantidade),
        marca: marca || null,
        preco_original: preco_original,
        data_validade: data_validade
    };

    try {
        // Envia os dados para a API.
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(produto)
        });

        const dados = await resposta.json();

        // Verifica se o cadastro foi realizado.
        if (!resposta.ok) {
            mensagemProduto.style.color = "#dc2626";
            mensagemProduto.textContent = dados.mensagem || "Erro ao cadastrar produto.";
            return;
        }

        mensagemProduto.style.color = "#15803d";
        mensagemProduto.textContent = dados.mensagem;

        // Limpa o formulário após o cadastro.
        formProduto.reset();

    } catch (erro) {
        console.error("Erro ao cadastrar produto:", erro);

        mensagemProduto.style.color = "#dc2626";
        mensagemProduto.textContent =
            "Não foi possível conectar ao servidor.";
    }
});