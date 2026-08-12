const video = document.getElementById("video");

const cameraArea =
    document.getElementById("cameraArea");

const previewArea =
    document.getElementById("previewArea");

const captureButton =
    document.getElementById("captureButton");

const stopCameraButton =
    document.getElementById("stopCameraButton");

const publishButton =
    document.getElementById("publishButton");

const retakeButton =
    document.getElementById("retakeButton");

const environmentPreview =
    document.getElementById("environmentPreview");

const selfiePreview =
    document.getElementById("selfiePreview");

const environmentLayer =
    document.getElementById("environmentLayer");

const selfieLayer =
    document.getElementById("selfieLayer");

const locationText =
    document.getElementById("locationText");

const feedContainer =
    document.getElementById("feedContainer");

const notification =
    document.getElementById("notification");

const cameraLabel =
    document.getElementById("cameraLabel");

const step1 =
    document.getElementById("step1");

const step2 =
    document.getElementById("step2");

const step3 =
    document.getElementById("step3");


let stream = null;

let etapaAtual = "ambiente";

let fotoAmbiente = null;

let fotoSelfie = null;

let localAtual = "Localização desconhecida";

let draggedPhoto = null;

async function iniciarCamera(tipo) {

    pararCamera();

    try {

        stream =
            await navigator.mediaDevices.getUserMedia({

                video: {

                    facingMode:
                        tipo === "ambiente"
                            ? { ideal: "environment" }
                            : { ideal: "user" }

                },

                audio: false

            });


        video.srcObject = stream;


        cameraArea.classList.add("active");

        previewArea.classList.remove("active");


        if (tipo === "ambiente") {

            cameraLabel.textContent =
                "📍 Foto do ambiente";

            captureButton.textContent =
                "📸 Fotografar ambiente";


            step1.classList.add("active");

            step2.classList.remove("active");

        } else {

            cameraLabel.textContent =
                "🤳 Tire uma selfie";

            captureButton.textContent =
                "🤳 Tirar selfie";


            step1.classList.remove("active");

            step2.classList.add("active");

        }

    } catch (erro) {

        console.error(
            "Erro ao acessar câmera:",
            erro
        );


        mostrarNotificacao(
            "⚠️ Não foi possível acessar a câmera."
        );

    }

}

function pararCamera() {

    if (stream) {

        stream
            .getTracks()
            .forEach(track => {

                track.stop();

            });

        stream = null;

    }

    video.srcObject = null;

}


stopCameraButton.addEventListener(
    "click",
    () => {

        pararCamera();

        mostrarNotificacao(
            "📷 Câmera desligada."
        );

    }
);

captureButton.addEventListener(
    "click",
    () => {

        if (
            !video.videoWidth ||
            !video.videoHeight
        ) {

            mostrarNotificacao(
                "Aguarde a câmera carregar."
            );

            return;

        }


        const canvas =
            document.createElement("canvas");


        canvas.width =
            video.videoWidth;

        canvas.height =
            video.videoHeight;


        const context =
            canvas.getContext("2d");


        context.drawImage(
            video,
            0,
            0,
            canvas.width,
            canvas.height
        );


        const foto =
            canvas.toDataURL(
                "image/jpeg",
                0.85
            );


        if (
            etapaAtual === "ambiente"
        ) {

            fotoAmbiente = foto;

            etapaAtual = "selfie";

            pararCamera();

            iniciarCamera("selfie");

            return;

        }

        if (
            etapaAtual === "selfie"
        ) {

            fotoSelfie = foto;

            pararCamera();

            mostrarPreview();

        }

    }
);

function mostrarPreview() {

    cameraArea.classList.remove(
        "active"
    );

    previewArea.classList.add(
        "active"
    );


    step1.classList.remove(
        "active"
    );

    step2.classList.remove(
        "active"
    );

    step3.classList.add(
        "active"
    );


    environmentPreview.src =
        fotoAmbiente;

    selfiePreview.src =
        fotoSelfie;


    buscarLocalizacao();

}



function buscarLocalizacao() {

    locationText.textContent =
        "📍 Obtendo sua localização...";


    if (
        !navigator.geolocation
    ) {

        locationText.textContent =
            "Geolocalização não disponível.";

        return;

    }


    navigator.geolocation.getCurrentPosition(

        async function(position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            try {

        

                const url =
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;


                const resposta =
                    await fetch(url, {

                        headers: {

                            "Accept":
                                "application/json"

                        }

                    });


                const dados =
                    await resposta.json();


                if (
                    dados.display_name
                ) {

                    localAtual =
                        dados.display_name;

                } else {

                    localAtual =
                        `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

                }


                locationText.textContent =
                    "📍 " + localAtual;


            } catch (erro) {

                console.error(erro);


                localAtual =
                    `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;


                locationText.textContent =
                    "📍 " + localAtual;

            }

        },

        function(erro) {

            console.error(erro);


            locationText.textContent =
                "⚠️ Permita o acesso à localização.";

        },

        {

            enableHighAccuracy: true,

            timeout: 10000,

            maximumAge: 0

        }

    );

}

function configurarDragDrop(
    elemento
) {

    elemento.addEventListener(
        "dragstart",
        function(event) {

            draggedPhoto = elemento;

            elemento.classList.add(
                "dragging"
            );


            event.dataTransfer.effectAllowed =
                "move";

        }
    );


    elemento.addEventListener(
        "dragend",
        function() {

            elemento.classList.remove(
                "dragging"
            );

            draggedPhoto = null;

        }
    );


    elemento.addEventListener(
        "dragover",
        function(event) {

            event.preventDefault();

        }
    );


    elemento.addEventListener(
        "drop",
        function(event) {

            event.preventDefault();


            if (
                draggedPhoto &&
                draggedPhoto !== elemento
            ) {

                trocarPrincipal(
                    draggedPhoto,
                    elemento
                );

            }

        }
    );

}


configurarDragDrop(
    environmentLayer
);


configurarDragDrop(
    selfieLayer
);

function trocarPrincipal(
    fotoArrastada,
    fotoAlvo
) {

    const zArrastada =
        parseInt(
            getComputedStyle(
                fotoArrastada
            ).zIndex
        );


    const zAlvo =
        parseInt(
            getComputedStyle(
                fotoAlvo
            ).zIndex
        );


    fotoArrastada.style.zIndex =
        zAlvo;


    fotoAlvo.style.zIndex =
        zArrastada;


    atualizarBadge();

}

function atualizarBadge() {

    const zAmbiente =
        parseInt(
            getComputedStyle(
                environmentLayer
            ).zIndex
        );


    const zSelfie =
        parseInt(
            getComputedStyle(
                selfieLayer
            ).zIndex
        );


    environmentLayer
        .querySelector(".main-badge")
        ?.remove();


    selfieLayer
        .querySelector(".main-badge")
        ?.remove();


    const badge =
        document.createElement("span");


    badge.className =
        "main-badge";


    badge.textContent =
        "PRINCIPAL";


    if (
        zAmbiente > zSelfie
    ) {

        environmentLayer.appendChild(
            badge
        );

    } else {

        selfieLayer.appendChild(
            badge
        );

    }

}

publishButton.addEventListener(
    "click",
    function() {

        if (
            !fotoAmbiente ||
            !fotoSelfie
        ) {

            mostrarNotificacao(
                "Você precisa tirar as duas fotos."
            );

            return;

        }


        const now = {

            id: Date.now(),

            ambiente: fotoAmbiente,

            selfie: fotoSelfie,

            local: localAtual,

            data:
                new Date().toISOString(),

            user: "Você"

        };

        localStorage.setItem(
            "nowplace_ultimo_now",
            Date.now().toString()
        );

        localStorage.setItem(
            "nowplace_meu_now",
            JSON.stringify(now)
        );


        mostrarNotificacao(
            "💙 Seu Now foi publicado!"
        );


        resetarPostagem();

        carregarFeed();

    }
);

retakeButton.addEventListener(
    "click",
    function() {

        fotoAmbiente = null;

        fotoSelfie = null;

        etapaAtual = "ambiente";


        previewArea.classList.remove(
            "active"
        );


        iniciarCamera(
            "ambiente"
        );

    }
);


function resetarPostagem() {

    fotoAmbiente = null;

    fotoSelfie = null;

    etapaAtual = "ambiente";


    previewArea.classList.remove(
        "active"
    );


    iniciarCamera(
        "ambiente"
    );

}


function fezNowNasUltimas24Horas() {

    const ultimoNow =
        localStorage.getItem(
            "nowplace_ultimo_now"
        );


    if (!ultimoNow) {

        return false;

    }


    const agora =
        Date.now();


    const tempo =
        agora - Number(ultimoNow);


    const vinteQuatroHoras =
        24 * 60 * 60 * 1000;


    return (
        tempo <
        vinteQuatroHoras
    );

}

function carregarFeed() {

    const podeVer =
        fezNowNasUltimas24Horas();


    feedContainer.innerHTML = "";


    if (!podeVer) {

        feedContainer.innerHTML = `

            <div class="locked">

                <div class="lock">
                    🔒
                </div>

                <h3>
                    Seu feed está bloqueado
                </h3>

                <p>
                    Para descobrir os Nows de pessoas
                    próximas, você precisa publicar
                    seu próprio Now nas últimas 24 horas.
                </p>

            </div>

        `;

        return;

    }


    const outrosNows =
        criarNowsDemo();


    outrosNows.forEach(
        now => {

            criarCardNow(now);

        }
    );

}


function criarNowsDemo() {

    return [

        {

            id: "demo1",

            user: "Ana",

            local: "São José dos Campos",

            data:
                new Date(
                    Date.now() -
                    1000 * 60 * 8
                ).toISOString(),

            ambiente:
                "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80",

            selfie:
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80"

        },


        {

            id: "demo2",

            user: "Lucas",

            local: "Centro",

            data:
                new Date(
                    Date.now() -
                    1000 * 60 * 22
                ).toISOString(),

            ambiente:
                "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80",

            selfie:
                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80"

        }

    ];

}


function criarCardNow(now) {

    const card =
        document.createElement("article");


    card.className =
        "now-card";


    card.innerHTML = `

        <div class="now-header">

            <div class="user-info">

                <div class="avatar">
                    ${now.user.charAt(0)}
                </div>

                <div>

                    <div class="user-name">
                        ${now.user}
                    </div>

                    <div class="now-time">
                        ${tempoPostagem(now.data)}
                    </div>

                </div>

            </div>

        </div>


        <div class="now-location">
            📍 ${now.local}
        </div>


        <!-- DUAS FOTOS UMA SOBRE A OUTRA -->

        <div class="now-photos">

            <div
                class="now-photo environment"
                draggable="true">

                <span class="main-badge">
                    PRINCIPAL
                </span>

                <img
                    src="${now.ambiente}"
                    alt="Foto do ambiente">

            </div>


            <div
                class="now-photo selfie"
                draggable="true">

                <img
                    src="${now.selfie}"
                    alt="Selfie">

            </div>

        </div>


        <p class="card-drag-text">

            ↕️ Arraste uma foto sobre a outra
            para trocar a principal.

        </p>

    `;


    feedContainer.appendChild(
        card
    );


    const fotos =
        card.querySelectorAll(
            ".now-photo"
        );


    fotos.forEach(
        foto => {

            configurarDragDropCard(
                foto,
                card
            );

        }
    );

}


function configurarDragDropCard(
    elemento,
    card
) {

    elemento.addEventListener(
        "dragstart",
        function() {

            draggedPhoto =
                elemento;

            elemento.classList.add(
                "dragging"
            );

        }
    );


    elemento.addEventListener(
        "dragend",
        function() {

            elemento.classList.remove(
                "dragging"
            );

            draggedPhoto = null;

        }
    );


    elemento.addEventListener(
        "dragover",
        function(event) {

            event.preventDefault();

        }
    );


    elemento.addEventListener(
        "drop",
        function(event) {

            event.preventDefault();


            if (
                draggedPhoto &&
                draggedPhoto !== elemento
            ) {

                const z1 =
                    parseInt(
                        getComputedStyle(
                            draggedPhoto
                        ).zIndex
                    );


                const z2 =
                    parseInt(
                        getComputedStyle(
                            elemento
                        ).zIndex
                    );


                draggedPhoto.style.zIndex =
                    z2;


                elemento.style.zIndex =
                    z1;


                atualizarBadgeCard(
                    card
                );

            }

        }
    );

}

function atualizarBadgeCard(card) {

    card
        .querySelectorAll(".main-badge")
        .forEach(
            badge => badge.remove()
        );


    const fotos =
        card.querySelectorAll(
            ".now-photo"
        );


    let principal =
        fotos[0];


    fotos.forEach(
        foto => {

            if (
                parseInt(
                    getComputedStyle(
                        foto
                    ).zIndex
                ) >
                parseInt(
                    getComputedStyle(
                        principal
                    ).zIndex
                )
            ) {

                principal = foto;

            }

        }
    );


    const badge =
        document.createElement("span");


    badge.className =
        "main-badge";


    badge.textContent =
        "PRINCIPAL";


    principal.appendChild(
        badge
    );

}


function tempoPostagem(data) {

    const agora =
        new Date();


    const postagem =
        new Date(data);


    const segundos =
        Math.floor(
            (agora - postagem) /
            1000
        );


    if (segundos < 60) {

        return "agora";

    }


    const minutos =
        Math.floor(
            segundos / 60
        );


    if (minutos < 60) {

        return `há ${minutos} min`;

    }


    const horas =
        Math.floor(
            minutos / 60
        );


    return `há ${horas}h`;

}


function mostrarNotificacao(
    mensagem
) {

    notification.textContent =
        mensagem;


    notification.classList.add(
        "show"
    );


    setTimeout(
        function() {

            notification.classList.remove(
                "show"
            );

        },
        3000
    );

}

window.addEventListener(
    "load",
    function() {

        iniciarCamera(
            "ambiente"
        );


        carregarFeed();

    }
);