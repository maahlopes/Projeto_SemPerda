const API_URL = "http://localhost:3000/usuarios";

// Elementos do formulário.
const formulario = document.getElementById("formCadastro");
const mensagem = document.getElementById("mensagemCadastro");

// Envia os dados para o backend.
formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    // Captura os campos do formulário.
    const campoNome = document.getElementById("nome");
    const campoEmail = document.getElementById("email");
    const campoTelefone = document.getElementById("telefone");
    const campoSenha = document.getElementById("senha");

    // Verifica se os campos necessários existem.
    if (!campoNome || !campoEmail || !campoTelefone || !campoSenha) {
        mensagem.textContent =
            "Verifique os campos do formulário.";

        return;
    }

    // Obtém os valores informados.
    const nome = campoNome.value.trim();
    const email = campoEmail.value.trim().toLowerCase();
    const telefone = campoTelefone.value.trim();
    const senha = campoSenha.value;

    // Verifica os campos obrigatórios.
    if (!nome || !email || !senha) {
        mensagem.textContent =
            "Preencha nome, e-mail e senha.";

        return;
    }

    // Verifica o tamanho máximo dos campos.
    if (
        nome.length > 100 ||
        email.length > 100 ||
        telefone.length > 20
    ) {
        mensagem.textContent =
            "Um ou mais campos ultrapassaram o limite permitido.";

        return;
    }

    // Verifica o tamanho mínimo da senha.
    if (senha.length < 8) {
        mensagem.textContent =
            "A senha precisa ter pelo menos 8 caracteres.";

        return;
    }

    try {
        // Envia os dados para a API.
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome,
                email,
                telefone: telefone || null,
                senha
            })
        });

        const dados = await resposta.json();

        // Verifica se o cadastro foi realizado.
        if (!resposta.ok) {
            mensagem.textContent =
                dados.mensagem || "Erro ao cadastrar usuário.";

            return;
        }

        mensagem.textContent =
            "Cadastro realizado com sucesso!";

        // Limpa o formulário.
        formulario.reset();

        // Redireciona para a tela de login.
        window.location.href = "./login.html";

    } catch (erro) {
        mensagem.textContent =
            "Não foi possível conectar ao servidor.";

        console.error("Erro no cadastro:", erro);
    }
});