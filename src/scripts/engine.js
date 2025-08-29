let rodadaAtual = 1;

const estado = {
    placar: {
        jogador: 0,
        computador: 0,
        elemento: document.getElementById("pontuacao"),
        rodada: document.getElementById("rodadas")
    },
    cartaSprites: {
        avatar: document.getElementById("imagem-carta"),
        nome: document.getElementById("nome-carta"),
        tipo: document.getElementById("tipo-carta"),
    },
    cartasCampo: {
        jogador: document.getElementById("carta-jogador"),
        computador: document.getElementById("carta-computador"),
    },
    ladoJogador: {
        jogador: "cartas-jogador",
        caixaJogador: document.querySelector("#cartas-jogador"),
        computador: "cartas-computador",
        caixaComputador: document.querySelector("#cartas-computador"),
    },
    acoes: {
        botao: document.getElementById("proximo-duelo"),
    },
    audio: {
        volume: 0.5,
    }
};

const caminhoImagens = "./src/assets/icons/";

const dadosCartas = [
    { id: 0, nome: "Blue Eyes White Dragon", tipo: "Paper", img: `${caminhoImagens}dragon.png`, vence: [1], perde: [2] },
    { id: 1, nome: "Dark Magician", tipo: "Rock", img: `${caminhoImagens}magician.png`, vence: [2], perde: [0] },
    { id: 2, nome: "Exodia", tipo: "Scissors", img: `${caminhoImagens}exodia.png`, vence: [0], perde: [1] }
];

function mostrarCartaSelecionada(index) {
    const carta = dadosCartas[index];
    estado.cartaSprites.avatar.src = carta.img;
    estado.cartaSprites.nome.innerText = carta.nome;
    estado.cartaSprites.tipo.innerText = "Atributo: " + carta.tipo;
}

function cartaAleatoria() {
    return Math.floor(Math.random() * dadosCartas.length);
}

function criarImagemCarta(idCarta, lado) {
    const img = document.createElement("img");
    img.height = 100;
    img.src = "./src/assets/icons/card-back.png";
    img.dataset.id = idCarta;
    img.classList.add("carta");

    if (lado === estado.ladoJogador.jogador) {
        img.addEventListener("click", () => jogarCarta(img.dataset.id, img));
        img.addEventListener("mouseover", () => mostrarCartaSelecionada(idCarta));
    }

    return img;
}

async function jogarCarta(idCarta, imgElemento) {
    bloquearCartas();
    animarCarta(imgElemento);

    const cartaComputadorId = cartaAleatoria();
    mostrarCartasCampo(true);
    limparDetalhesCarta();
    mostrarCartasNoCampo(idCarta, cartaComputadorId);

    const resultado = determinarVencedor(idCarta, cartaComputadorId);
    mostrarMensagem(resultado);
    mostrarBotao(resultado);
    tocarAudio(resultado);
    atualizarPlacar();
}

function animarCarta(img) {
    img.classList.add("carta-animacao");
    setTimeout(() => img.remove(), 500);
}

function mostrarCartasNoCampo(jogadorId, computadorId) {
    estado.cartasCampo.jogador.src = dadosCartas[jogadorId].img;
    estado.cartasCampo.computador.src = dadosCartas[computadorId].img;
}

function mostrarBotao(resultado) {
    estado.acoes.botao.innerText = resultado === "EMPATE" ? "EMPATE" : "CONTINUAR";
    estado.acoes.botao.style.display = "block";
}

function mostrarMensagem(texto) {
    const msg = document.getElementById("mensagem-duelo");
    msg.innerText = texto;
    msg.style.display = "block";
    setTimeout(() => msg.style.display = "none", 1000);
}

function atualizarPlacar() {
    estado.placar.elemento.innerText = `Vitórias: ${estado.placar.jogador} | Derrotas: ${estado.placar.computador}`;
    estado.placar.rodada.innerText = `Rodada: ${rodadaAtual}`;
    rodadaAtual++;

    if (estado.placar.jogador >= 5) {
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } });
        setTimeout(() => alert("Parabéns, você venceu a partida!"), 500);
    } else if (estado.placar.computador >= 5) {
        setTimeout(() => alert("Não foi desta vez, tente novamente!"), 500);
    }
}

function determinarVencedor(jogadorId, computadorId) {
    const carta = dadosCartas[jogadorId];
    let resultado = "EMPATE";

    if (carta.vence.includes(Number(computadorId))) {
        resultado = "VITÓRIA";
        estado.placar.jogador++;
    } else if (carta.perde.includes(Number(computadorId))) {
        resultado = "DERROTA";
        estado.placar.computador++;
    }

    return resultado;
}

function mostrarCartasCampo(valor) {
    estado.cartasCampo.jogador.style.display = valor ? "block" : "none";
    estado.cartasCampo.computador.style.display = valor ? "block" : "none";
}

function limparDetalhesCarta() {
    estado.cartaSprites.avatar.src = "";
    estado.cartaSprites.nome.innerText = "";
    estado.cartaSprites.tipo.innerText = "";
}

function bloquearCartas() {
    estado.ladoJogador.caixaJogador.querySelectorAll("img").forEach(img => img.remove());
    estado.ladoJogador.caixaComputador.querySelectorAll("img").forEach(img => img.remove());
}

function desenharCartas(qtd, lado) {
    for (let i = 0; i < qtd; i++) {
        const idCarta = cartaAleatoria();
        const img = criarImagemCarta(idCarta, lado);
        document.getElementById(lado).appendChild(img);
    }
}

function reiniciarDuelo() {
    limparDetalhesCarta();
    estado.acoes.botao.style.display = "none";
    mostrarCartasCampo(false);
    init();
}

function tocarAudio(resultado) {
    let arquivo = "";
    if (resultado === "VITÓRIA") arquivo = "win.wav";
    else if (resultado === "DERROTA") arquivo = "lose.wav";
    else if (resultado === "EMPATE") arquivo = "egyptian_duel.mp3";

    if (arquivo) {
        const audio = new Audio(`./src/assets/audios/${arquivo}`);
        audio.volume = estado.audio.volume;
        audio.play().catch(() => { });
    }
}

document.getElementById("controle-volume").addEventListener("input", e => {
    estado.audio.volume = e.target.value;
    document.getElementById("musica-fundo").volume = e.target.value;
});

document.getElementById("resetar-placar").addEventListener("click", () => location.reload());

function init() {
    mostrarCartasCampo(false);
    desenharCartas(5, estado.ladoJogador.jogador);
    desenharCartas(5, estado.ladoJogador.computador);

    const bgm = document.getElementById("musica-fundo");
    bgm.volume = estado.audio.volume;
    bgm.play();
}

init();
