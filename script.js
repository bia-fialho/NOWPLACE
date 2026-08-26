const API = "https://nowplace.onrender.com";
const video = document.getElementById("video");
const captureButton = document.getElementById("captureButton");
const stopCameraButton = document.getElementById("stopCameraButton");
const cameraLabel = document.getElementById("cameraLabel");
const cameraArea = document.getElementById("cameraArea");
const previewArea = document.getElementById("previewArea");
const environmentPreview =
    document.getElementById("environmentPreview");
const selfiePreview =
    document.getElementById("selfiePreview");
const environmentLayer =
    document.getElementById("environmentLayer");
const selfieLayer =
    document.getElementById("selfieLayer");
const publishButton =
    document.getElementById("publishButton");
const retakeButton =
    document.getElementById("retakeButton");
const locationText =
    document.getElementById("locationText");
const feedContainer =
    document.getElementById("feedContainer");

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const step3 = document.getElementById("step3");

let stream = null;

let fotoAmbiente = null;
let fotoSelfie = null;

let latitude = null;
let longitude = null;

let etapa = "ambiente";

async function abrirCamera(tipo) {

    try {
        pararCamera();

        stream = await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: tipo
            },

            audio: false

        });

        video.srcObject = stream;

        await video.play();

    } catch (erro) {

        console.error(erro);

        alert(
            "Não foi possível acessar a câmera. " +
            "Permita o acesso à câmera no navegador."
        );
    }
}

function pararCamera() {

    if (stream) {

        stream.getTracks().forEach(track => {
            track.stop();
        });

        stream = null;
    }
}

captureButton.addEventListener("click", async () => {

    if (!video.videoWidth) {

        alert("Aguarde a câmera carregar.");
        return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const contexto = canvas.getContext("2d");
    contexto.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    const foto = canvas.toDataURL(
        "image/jpeg",
        0.85
    );


    if (etapa === "ambiente") {

        fotoAmbiente = foto;

        environmentPreview.src = fotoAmbiente;

        etapa = "selfie";

        cameraLabel.textContent =
            "Foto da selfie";

        captureButton.textContent =
            "Fotografar selfie";

        step1.classList.remove("active");
        step2.classList.add("active");

        await abrirCamera("user");
        return;

    }

    if (etapa === "selfie") {
        fotoSelfie = foto;
        selfiePreview.src = fotoSelfie;
        pararCamera();
        cameraArea.classList.remove("active");
        previewArea.classList.add("active");
        step2.classList.remove("active");
        step3.classList.add("active");
        obterLocalizacao();

    }
});


stopCameraButton.addEventListener(
    "click",
    () => {

        pararCamera();

        alert("Câmera desligada.");

    }
);

function obterLocalizacao() {

    locationText.textContent =
        "Obtendo localização...";

    if (!navigator.geolocation) {

        locationText.textContent =
            "Localização não disponível.";
        return;

    }

    navigator.geolocation.getCurrentPosition(

        posicao => {

            latitude =
                posicao.coords.latitude;

            longitude =
                posicao.coords.longitude;

            locationText.textContent =
                `Localização encontrada: ` +
                `${latitude.toFixed(5)}, ` +
                `${longitude.toFixed(5)}`;

        },

        erro => {

            console.error(erro);

            locationText.textContent =
                "Não foi possível obter a localização.";

        }
    );
}

publishButton.addEventListener(
    "click",
    async () => {

        if (!fotoAmbiente || !fotoSelfie) {
            alert(
                "Você precisa tirar as duas fotos."
            );
            return;

        }

        if (
            latitude === null ||
            longitude === null
        ) {

            alert(
                "Aguarde a localização."
            );
            return;

        }
        const usuario =
            prompt("Digite seu nome:");
        if (!usuario) return;

        const legenda =
            prompt("Digite uma legenda:") || "";

        publishButton.disabled = true;

        publishButton.textContent =
            "Publicando...";
        try {

            const resposta =
                await fetch(
                    `${API}/api/posts`,
                    {

                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            usuario: usuario,

                            fotoAmbiente:
                                fotoAmbiente,

                            fotoSelfie:
                                fotoSelfie,

                            lat:
                                latitude,

                            lng:
                                longitude,

                            legenda:
                                legenda

                        })

                    }
                );


            const dados =
                await resposta.json();


            if (resposta.status === 201) {

                alert(
                    "Now publicado com sucesso! 🎉"
                );

                await buscarPosts(usuario);

                limparTudo();

                previewArea.classList.remove("active");

                cameraArea.classList.add("active");

                etapa = "ambiente";

                cameraLabel.textContent =
                    "Foto do ambiente";

                captureButton.textContent =
                    "Fotografar ambiente";

                step1.classList.add("active");

                step2.classList.remove("active");

                step3.classList.remove("active");

                abrirCamera("environment");


            } else {

                alert(
                    dados.erro ||
                    "Erro ao publicar."
                );
            }

        } catch (erro) {

            console.error(erro);
            alert(
                "Erro ao conectar com a API."
            );

        }
        publishButton.disabled = false;

        publishButton.textContent =
            "Publicar Now";
    }
);


retakeButton.addEventListener(
    "click",
    async () => {

        limparTudo();

        cameraArea.classList.add("active");

        previewArea.classList.remove("active");

        etapa = "ambiente";

        cameraLabel.textContent =
            "Foto do ambiente";

        captureButton.textContent =
            "Fotografar ambiente";

        step1.classList.add("active");

        step2.classList.remove("active");

        step3.classList.remove("active");

        await abrirCamera("environment");
    }
);

function limparTudo() {

    pararCamera();

    fotoAmbiente = null;

    fotoSelfie = null;

    latitude = null;

    longitude = null;

    environmentPreview.src = "";

    selfiePreview.src = "";
}

async function buscarPosts(usuario) {

    if (
        latitude === null ||
        longitude === null
    ) {

        return;
    }
    try {

        const parametros =
            new URLSearchParams({

                usuario: usuario,
                lat: latitude,
                lng: longitude,
                raioKm: 5
            });


        const resposta =
            await fetch(
                `${API}/api/posts?${parametros.toString()}`
            );

        const dados =
            await resposta.json();


        if (!resposta.ok) {

            console.error(dados);

            return;

        }

        mostrarPosts(dados);

    } catch (erro) {

        console.error(
            "Erro ao buscar posts:",
            erro
        );
    }
}

function mostrarPosts(posts) {
    feedContainer.innerHTML = "";
    if (
        !posts ||
        posts.length === 0
    ) {

        feedContainer.innerHTML =
            "<p>Nenhum Now próximo encontrado.</p>";

        return;
    }


    posts.forEach(post => {

        const card =
            document.createElement("div");

        card.className =
            "now-card";


        card.innerHTML = `

            <div class="now-header">

                <strong>
                    @${post.usuario}
                </strong>

                <span>
                    📍
                    ${post.endereco ||
                    "Localização desconhecida"}
                </span>

            </div>

            <div class="now-photos">

                <div class="now-photo environment">

                    <img
                        src="${post.fotoAmbiente}"
                        alt="Foto do ambiente"
                    >

                </div>
                <div class="now-photo selfie">

                    <img
                        src="${post.fotoSelfie}"
                        alt="Selfie"
                    >

                </div>
            </div>

            <p class="post-legenda">
                ${post.legenda || ""}
            </p> `;
        feedContainer.appendChild(card);

    });
}


abrirCamera("environment");