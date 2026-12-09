const API_URL = "http://localhost:3000/usuarios";

const formulario = document.getElementById("formCadastro");
const mensagem = document.getElementById("mensagemCadastro");

// Envia os dados do funcionário para o backend.
formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    // Captura os valores preenchidos no formulário.
    const campoNome = document.getElementById("nome");
    const campoEmail = document.getElementById("email");
    const campoTelefone = document.getElementById("telefone");
    const campoSenha = document.getElementById("senha");

    if (!campoNome || !campoEmail || !campoTelefone || !campoSenha) {
        mensagem.textContent = "Verifique os campos do formulário.";
        return;
    }

    const nome = campoNome.value.trim();
    const email = campoEmail.value.trim().toLowerCase();
    const telefone = campoTelefone.value.trim();
    const senha = campoSenha.value;

    // Confere se os campos obrigatórios foram preenchidos.
    if (!nome || !email || !senha) {
        mensagem.textContent = "Preencha nome, e-mail e senha.";
        return;
    }

    // Confere os limites de caracteres.
    if (
        nome.length > 100 ||
        email.length > 100 ||
        telefone.length > 20
    ) {
        mensagem.textContent = "Verifique o tamanho dos campos.";
        return;
    }

    // A senha precisa ter pelo menos 8 caracteres.
    if (senha.length < 8) {
        mensagem.textContent =
            "A senha precisa ter pelo menos 8 caracteres.";
        return;
    }

    try {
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

        if (!resposta.ok) {
            mensagem.textContent =
                dados.mensagem || "Erro ao cadastrar funcionário.";
            return;
        }

        mensagem.textContent = "Cadastro realizado com sucesso!";

        formulario.reset();

        window.location.href = "./login.html";

    } catch (erro) {
        mensagem.textContent =
            "Não foi possível conectar ao servidor.";

        console.error("Erro no cadastro:", erro);
    }
});