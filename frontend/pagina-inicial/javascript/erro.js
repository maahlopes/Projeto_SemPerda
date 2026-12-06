const API_URL = "http://localhost:3000/usuarios/recuperar-senha";

// Elementos do formulário.
const formulario = document.getElementById("formRecuperacao");
const campoEmail = document.getElementById("email");
const mensagem = document.getElementById("mensagemRecuperacao");

// Verifica se os elementos existem.
if (formulario && campoEmail && mensagem) {

    formulario.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        // Captura e formata o e-mail.
        const email = campoEmail.value.trim().toLowerCase();

        // Verifica se o e-mail foi informado.
        if (!email) {
            mensagem.textContent = "Informe seu e-mail.";
            return;
        }

        // Verifica o formato do e-mail.
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(email)) {
            mensagem.textContent = "Informe um e-mail válido.";
            return;
        }

        // Desativa o botão durante o envio.
        const botao = formulario.querySelector("button[type='submit']");
        botao.disabled = true;
        mensagem.textContent = "Solicitando recuperação...";

        try {
            // Envia o e-mail para o backend.
            const resposta = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            });

            const dados = await resposta.json();

            // Verifica a resposta do backend.
            if (!resposta.ok) {
                mensagem.textContent =
                    dados.mensagem || "Não foi possível solicitar a recuperação.";

                return;
            }

            // Exibe a mensagem retornada pelo backend.
            mensagem.textContent =
                dados.mensagem || "Solicitação realizada. Verifique seu e-mail.";

            formulario.reset();

        } catch (erro) {
            mensagem.textContent =
                "Não foi possível conectar ao servidor.";

            console.error("Erro ao solicitar recuperação:", erro);

        } finally {
            // Reativa o botão.
            botao.disabled = false;
        }
    });
}