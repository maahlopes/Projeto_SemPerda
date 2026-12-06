// Endereço da API de produtos.
const API_URL = "http://localhost:3000/produtos";

// Elementos da listagem.
const listaProdutos = document.getElementById("listaProdutos");
const pesquisaProduto = document.getElementById("pesquisaProduto");
const totalProdutos = document.getElementById("totalProdutos");

// Elementos do formulário de edição.
const formularioEdicao = document.getElementById("formularioEdicao");
const formEditarProduto = document.getElementById("formEditarProduto");
const botaoCancelar = document.getElementById("botaoCancelar");

// Campos do formulário de edição.
const editarIdProduto = document.getElementById("editarIdProduto");
const editarIdEstabelecimento = document.getElementById("editarIdEstabelecimento");
const editarIdFornecedor = document.getElementById("editarIdFornecedor");
const editarIdCategoria = document.getElementById("editarIdCategoria");
const editarNome = document.getElementById("editarNome");
const editarQuantidade = document.getElementById("editarQuantidade");
const editarMarca = document.getElementById("editarMarca");
const editarPrecoOriginal = document.getElementById("editarPrecoOriginal");
const editarDataValidade = document.getElementById("editarDataValidade");

// Armazena os produtos carregados.
let produtos = [];

// Busca os produtos no backend.
async function carregarProdutos() {
    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar produtos.");
        }

        produtos = await resposta.json();

        exibirProdutos(produtos);

    } catch (erro) {
        console.error("Erro ao buscar produtos:", erro);

        listaProdutos.innerHTML = "";
        listaProdutos.textContent = "Não foi possível carregar os produtos.";
    }
}

// Formata a data para exibição.
function formatarData(data) {
    if (!data) return "Não informada";

    const dataFormatada = String(data).slice(0, 10);
    const [ano, mes, dia] = dataFormatada.split("-");

    return `${dia}/${mes}/${ano}`;
}

// Exibe os produtos na tabela.
function exibirProdutos(lista) {
    listaProdutos.innerHTML = "";

    totalProdutos.textContent = `Total de produtos: ${lista.length}`;

    if (lista.length === 0) {
        listaProdutos.textContent = "Nenhum produto encontrado.";
        return;
    }

    lista.forEach(produto => {
        const linha = document.createElement("tr");

        const campos = [
            produto.id_produto,
            produto.nome,
            produto.quantidade,
            produto.marca || "Não informada",
            `R$ ${Number(produto.preco_original).toFixed(2)}`,
            formatarData(produto.data_validade)
        ];

        campos.forEach(valor => {
            const coluna = document.createElement("td");
            coluna.textContent = valor;
            linha.appendChild(coluna);
        });

        // Coluna de ações.
        const colunaAcoes = document.createElement("td");

        const botaoEditar = document.createElement("button");
        botaoEditar.type = "button";
        botaoEditar.textContent = "Editar";

        botaoEditar.addEventListener("click", () => {
            abrirEdicao(produto.id_produto);
        });

        const botaoExcluir = document.createElement("button");
        botaoExcluir.type = "button";
        botaoExcluir.textContent = "Excluir";

        botaoExcluir.addEventListener("click", () => {
            excluirProduto(produto.id_produto);
        });

        colunaAcoes.appendChild(botaoEditar);
        colunaAcoes.appendChild(botaoExcluir);

        linha.appendChild(colunaAcoes);
        listaProdutos.appendChild(linha);
    });
}

// Pesquisa produtos pelo nome ou marca.
pesquisaProduto.addEventListener("input", function () {
    const pesquisa = pesquisaProduto.value.trim().toLowerCase();

    const resultado = produtos.filter(produto =>
        String(produto.id_produto).includes(pesquisa) ||
        String(produto.nome).toLowerCase().includes(pesquisa) ||
        String(produto.marca || "").toLowerCase().includes(pesquisa)
    );

    exibirProdutos(resultado);
});

// Abre o formulário de edição.
function abrirEdicao(id) {
    const produto = produtos.find(item =>
        Number(item.id_produto) === Number(id)
    );

    if (!produto) return;

    editarIdProduto.value = produto.id_produto;
    editarIdEstabelecimento.value = produto.id_estabelecimento;
    editarIdFornecedor.value = produto.id_fornecedor ?? "";
    editarIdCategoria.value = produto.id_categoria;
    editarNome.value = produto.nome;
    editarQuantidade.value = produto.quantidade ?? 0;
    editarMarca.value = produto.marca ?? "";
    editarPrecoOriginal.value = produto.preco_original;
    editarDataValidade.value = String(produto.data_validade).slice(0, 10);

    formularioEdicao.hidden = false;
}

// Envia as alterações para o backend.
formEditarProduto.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const id = Number(editarIdProduto.value);

    const produtoOriginal = produtos.find(item =>
        Number(item.id_produto) === id
    );

    if (!produtoOriginal) {
        alert("Produto não encontrado.");
        return;
    }

    const produtoAtualizado = {
        id_estabelecimento: Number(editarIdEstabelecimento.value),
        id_fornecedor: editarIdFornecedor.value
            ? Number(editarIdFornecedor.value)
            : null,
        id_categoria: Number(editarIdCategoria.value),
        nome: editarNome.value.trim(),
        quantidade: Number(editarQuantidade.value),
        marca: editarMarca.value.trim() || null,
        preco_original: editarPrecoOriginal.value,
        data_validade: editarDataValidade.value
    };

    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(produtoAtualizado)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Erro ao atualizar produto.");
            return;
        }

        alert("Produto atualizado com sucesso!");

        formularioEdicao.hidden = true;
        formEditarProduto.reset();

        await carregarProdutos();

    } catch (erro) {
        console.error("Erro ao atualizar produto:", erro);
        alert("Não foi possível conectar ao servidor.");
    }
});

// Cancela a edição.
botaoCancelar.addEventListener("click", function () {
    formularioEdicao.hidden = true;
    formEditarProduto.reset();
});

// Exclui um produto do banco de dados.
async function excluirProduto(id) {
    const confirmar = confirm("Deseja realmente excluir este produto?");

    if (!confirmar) return;

    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Erro ao excluir produto.");
            return;
        }

        alert("Produto excluído com sucesso!");

        await carregarProdutos();

    } catch (erro) {
        console.error("Erro ao excluir produto:", erro);
        alert("Não foi possível conectar ao servidor.");
    }
}

// Carrega os produtos ao abrir a página.
carregarProdutos();