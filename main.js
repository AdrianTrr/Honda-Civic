
const carImage = document.getElementById("car-image");
const section = document.querySelector(".car-section");

const textRight = document.querySelector(".text-right");
const textLeft = document.querySelector(".text-left");
const textFinal = document.querySelector(".text-final");

const totalImages = 48;
const images = [];

for (let i = 1; i <= totalImages; i++) {
    const img = new Image();
    img.src = `Civic Frames/Civic Frame ${String(i).padStart(2, "0")}.png`;
    images.push(img);
}

function smoothStep(t) {
    return t * t * (3 - 2 * t);
}

function lerp(start, end, t) {
    return start + (end - start) * t;
}

let ticking = false;
let currentFrame = -1;

function updateScroll() {

    const rect = section.getBoundingClientRect();

    const distance = section.offsetHeight - window.innerHeight;

    const progress = Math.max(
        0,
        Math.min(1, -rect.top / distance)
    );

    let x = 0;
    let y = 0;
    let frameValue = 0;

    // FASE 1: 0% - 15%
    // El coche se desplaza hacia la izquierda.

    if (progress <= 0.15) {

        const t = smoothStep(progress / 0.15);

        x = lerp(0, -window.innerWidth * 0.25, t);

        frameValue = lerp(0, 10, t);

        textRight.classList.toggle("active", progress > 0.08);
        textLeft.classList.remove("active");
        textFinal.classList.remove("active");

    }

    // FASE 2: 15% - 35%
    // PAUSA: el coche permanece a la izquierda.

    else if (progress <= 0.35) {

        x = -window.innerWidth * 0.25;

        frameValue = 10;

        textRight.classList.add("active");
        textLeft.classList.remove("active");
        textFinal.classList.remove("active");

    }

    // FASE 3: 35% - 50%
    // Movimiento rápido hacia la derecha.

    else if (progress <= 0.50) {

        const t = smoothStep((progress - 0.35) / 0.15);

        x = lerp(
            -window.innerWidth * 0.25,
            window.innerWidth * 0.25,
            t
        );

        frameValue = lerp(10, 25, t);

        textRight.classList.remove("active");
        textLeft.classList.add("active");
        textFinal.classList.remove("active");

    }

    // FASE 4: 50% - 70%
    // PAUSA: el coche permanece a la derecha.

    else if (progress <= 0.70) {

        x = window.innerWidth * 0.25;

        frameValue = 25;

        textRight.classList.remove("active");
        textLeft.classList.add("active");
        textFinal.classList.remove("active");

    }

    // FASE 5: 70% - 82%
    // Regresa al centro y sube.

    else if (progress <= 0.82) {

        const t = smoothStep((progress - 0.70) / 0.12);

        x = lerp(window.innerWidth * 0.25, 0, t);
        y = lerp(0, -70, t);

        frameValue = lerp(25, 32, t);

        textRight.classList.remove("active");
        textLeft.classList.remove("active");
        textFinal.classList.remove("active");

    }

    // FASE 6: 82% - 100%
    // PAUSA FINAL: coche centrado y texto final.

    else {

        const t = smoothStep((progress - 0.82) / 0.18);

        x = 0;
        y = -70;

        // Continúa la rotación lentamente.
        frameValue = lerp(32, 47, t);

        textRight.classList.remove("active");
        textLeft.classList.remove("active");
        textFinal.classList.add("active");

    }

    // Aplicar posición del coche.

    carImage.style.setProperty("--move-x", `${x}px`);
    carImage.style.setProperty("--move-y", `${y}px`);

    // Actualizar imagen.

    const frame = Math.min(
        Math.round(frameValue),
        totalImages - 1
    );

    if (
        frame !== currentFrame &&
        images[frame].complete &&
        images[frame].naturalWidth
    ) {
        carImage.src = images[frame].src;
        currentFrame = frame;
    }

    ticking = false;
}

window.addEventListener("scroll", () => {

    if (!ticking) {
        requestAnimationFrame(updateScroll);
        ticking = true;
    }

});

window.addEventListener("resize", updateScroll);

updateScroll();
