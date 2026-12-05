const API_URL = "http://localhost:3000/usuarios";

const formulario = document.getElementById("formCadastro");
const mensagem = document.getElementById("mensagemCadastro");

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const telefone = document.getElementById("telefone").value.trim();
    const senha = document.getElementById("senha").value;

    if (!nome || !email || !telefone || !senha) {
        mensagem.textContent = "Preencha todos os campos.";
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
                telefone,
                senha
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            mensagem.textContent = dados.mensagem || "Erro ao cadastrar usuário.";
            return;
        }

        mensagem.textContent = "Cadastro realizado com sucesso!";

        formulario.reset();

        window.location.href = "./login.html";

    } catch (erro) {
        mensagem.textContent = "Não foi possível conectar ao servidor.";
        console.error("Erro no cadastro:", erro);
    }
});