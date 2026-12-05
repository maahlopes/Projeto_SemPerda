const API_URL = "http://localhost:3000/produtos";

const formProduto = document.getElementById("formProduto");
const mensagemProduto = document.getElementById("mensagemProduto");

formProduto.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const idEstabelecimento = document.getElementById("idEstabelecimento").value;
    const idCategoria = document.getElementById("idCategoria").value;
    const idFornecedor = document.getElementById("idFornecedor").value;
    const quantidade = document.getElementById("quantidade").value;
    const marca = document.getElementById("marca").value.trim();
    const precoOriginal = document.getElementById("precoOriginal").value;
    const dataValidade = document.getElementById("dataValidade").value;

    if (
        !nome ||
        !idEstabelecimento ||
        !idCategoria ||
        !precoOriginal ||
        !dataValidade
    ) {
        mensagemProduto.textContent = "Preencha todos os campos obrigatórios.";
        return;
    }

    const produto = {
        nome,
        id_estabelecimento: Number(idEstabelecimento),
        id_categoria: Number(idCategoria),
        preco_original: precoOriginal,
        data_validade: dataValidade
    };

    if (idFornecedor) {
        produto.id_fornecedor = Number(idFornecedor);
    }

    if (quantidade !== "") {
        produto.quantidade = Number(quantidade);
    }

    if (marca) {
        produto.marca = marca;
    }

    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(produto)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            mensagemProduto.textContent =
                dados.mensagem || "Erro ao cadastrar produto.";
            return;
        }

        mensagemProduto.textContent = dados.mensagem;

        formProduto.reset();

    } catch (erro) {
        mensagemProduto.textContent =
            "Não foi possível conectar ao servidor.";

        console.error("Erro ao cadastrar produto:", erro);
    }
});