const formProduto = document.getElementById("formProduto");
const mensagemProduto = document.getElementById("mensagemProduto");

// Endereços das APIs.
const API_URL = "http://localhost:3000/produtos";
const API_FORNECEDORES = "http://localhost:3000/fornecedores";
const API_CATEGORIAS = "http://localhost:3000/categorias";
const API_ESTABELECIMENTOS = "http://localhost:3000/estabelecimentos";

// Campos de seleção.
const selectFornecedor = document.getElementById("id_fornecedor");
const selectCategoria = document.getElementById("id_categoria");
const selectEstabelecimento = document.getElementById("id_estabelecimento");

// Retorna uma lista mesmo quando a API envia os dados dentro de um objeto.
function obterLista(dados, chave) {
    if (Array.isArray(dados)) {
        return dados;
    }

    if (Array.isArray(dados[chave])) {
        return dados[chave];
    }

    if (Array.isArray(dados.dados)) {
        return dados.dados;
    }

    return [];
}

// Carrega os fornecedores, categorias e estabelecimentos.
async function carregarOpcoes(url, select, textoInicial, chave, campoId) {
    try {
        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Erro ao buscar dados.");
        }

        const dados = await resposta.json();
        const lista = obterLista(dados, chave);

        // Opção inicial que não pode ser selecionada como escolha válida.
        select.innerHTML = "";

        const opcaoInicial = document.createElement("option");
        opcaoInicial.value = "";
        opcaoInicial.textContent = textoInicial;
        opcaoInicial.selected = true;
        opcaoInicial.disabled = true;
        opcaoInicial.hidden = true;

        select.appendChild(opcaoInicial);

        lista.forEach((item) => {
            const opcao = document.createElement("option");

            opcao.value = item[campoId];
            opcao.textContent =
                item.nome ||
                item.nome_categoria ||
                item.nome_estabelecimento ||
                "Cadastro sem nome";

            select.appendChild(opcao);
        });

    } catch (erro) {
        console.error(`Erro ao carregar ${chave}:`, erro);

        select.innerHTML =
            '<option value="" selected disabled>Erro ao carregar opções</option>';
    }
}

// Carrega as opções ao abrir a página.
async function carregarDados() {
    await Promise.all([
        carregarOpcoes(
            API_FORNECEDORES,
            selectFornecedor,
            "Selecione um fornecedor",
            "fornecedores",
            "id_fornecedor"
        ),

        carregarOpcoes(
            API_CATEGORIAS,
            selectCategoria,
            "Selecione uma categoria",
            "categorias",
            "id_categoria"
        ),

        carregarOpcoes(
            API_ESTABELECIMENTOS,
            selectEstabelecimento,
            "Selecione um estabelecimento",
            "estabelecimentos",
            "id_estabelecimento"
        )
    ]);
}

carregarDados();

// Calcula a margem de lucro automaticamente.
const precoCusto = document.getElementById("precoCusto");
const precoVenda = document.getElementById("precoVenda");
const margemLucro = document.getElementById("margemLucro");

function calcularMargem() {
    const custo = Number(precoCusto.value);
    const venda = Number(precoVenda.value);

    if (custo > 0 && venda >= 0) {
        const margem = ((venda - custo) / custo) * 100;

        margemLucro.value =
            margem.toFixed(2).replace(".", ",") + "%";
    } else {
        margemLucro.value = "0,00%";
    }
}

precoCusto.addEventListener("input", calcularMargem);
precoVenda.addEventListener("input", calcularMargem);

// Limpa a mensagem ao limpar o formulário.
formProduto.addEventListener("reset", () => {
    mensagemProduto.textContent = "";
    margemLucro.value = "0,00%";
});

// Cadastro de produto.
formProduto.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id_estabelecimento = selectEstabelecimento.value;
    const id_fornecedor = selectFornecedor.value;
    const id_categoria = selectCategoria.value;

    const nome = document.getElementById("descricaoProduto").value.trim();
    const quantidade = document.getElementById("quantidade").value;
    const marca = document.getElementById("marca").value.trim();
    const preco_original = precoCusto.value;
    const data_validade = document.getElementById("data_validade").value;

    // Organiza os dados conforme os campos aceitos pelo backend.
    const produto = {
        id_estabelecimento: Number(id_estabelecimento),
        id_fornecedor: id_fornecedor ? Number(id_fornecedor) : null,
        id_categoria: Number(id_categoria),
        nome: nome,
        quantidade: Number(quantidade),
        marca: marca || null,
        preco_original: Number(preco_original),
        data_validade: data_validade
    };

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
            mensagemProduto.style.color = "#dc2626";
            mensagemProduto.textContent =
                dados.mensagem || "Erro ao cadastrar produto.";
            return;
        }

        mensagemProduto.style.color = "#15803d";
        mensagemProduto.textContent =
            dados.mensagem || "Produto cadastrado com sucesso!";

        formProduto.reset();

    } catch (erro) {
        console.error("Erro ao cadastrar produto:", erro);

        mensagemProduto.style.color = "#dc2626";
        mensagemProduto.textContent =
            "Não foi possível conectar ao servidor.";
    }
});