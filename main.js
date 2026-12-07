const carImage = document.getElementById("car-image");
const section = document.querySelector(".car-section");
const textRight = document.querySelector(".text-right");
const textLeft = document.querySelector(".text-left");
const textFinal = document.querySelector(".text-final");
const totalImages = 37;
const images = [];

for (let i = 1; i <= totalImages; i++) {
    const img = new Image();
    img.src = `Civic Frames/Civic Frame ${String(i).padStart(2, "0")}.png`;
    images.push(img);
}

const states = [
    {
        x: 0,
        y: 0,
        frame: 0
    },
    {
        x: -0.25,
        y: 0,
        frame: 12
    },
    {
        x: 0.25,
        y: 0,
        frame: 22
    },
    {
        x: 0,
        y: -70,
        frame: 36
    }
];

let currentState = 0;
let isAnimating = false;
let wheelReady = true;
let wheelTimer;
const duration = 600;

function smoothStep(t) {
    return t * t * (3 - 2 * t);
}

function animateToState(targetState) {

    if (isAnimating) return;

    if (targetState < 0 || targetState >= states.length) return;

    isAnimating = true;

    const start = states[currentState];
    const end = states[targetState];

    const startTime = performance.now();

    textRight.classList.toggle("active", targetState === 1);
    textLeft.classList.toggle("active", targetState === 2);
    textFinal.classList.toggle("active", targetState === 3);

    function animate(now) {

        let progress = Math.min((now - startTime) / duration, 1);

        const t = smoothStep(progress);

        const x = start.x + (end.x - start.x) * t;
        const y = start.y + (end.y - start.y) * t;

        const frame = Math.round(start.frame + (end.frame - start.frame) * t);

        carImage.style.setProperty("--move-x", `${x * window.innerWidth}px`);

        carImage.style.setProperty("--move-y", `${y}px`);

        if (frame !== currentFrame && images[frame].complete && images[frame].naturalWidth) {
            carImage.src = images[frame].src;
            currentFrame = frame;
        }

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            currentState = targetState;
            isAnimating = false;
        }
    }

    requestAnimationFrame(animate);
}

let currentFrame = 0;

function handleWheel(event) {

    const rect = section.getBoundingClientRect();

    const insideSection =
        rect.top <= 0 &&
        rect.bottom >= window.innerHeight;

    if (!insideSection) return;

    if (isAnimating) {
        event.preventDefault();
        return;
    }

    if (!wheelReady) {
        event.preventDefault();
        return;
    }

    const direction = Math.sign(event.deltaY);

    const nextState = currentState + direction;

    if (nextState < 0 || nextState >= states.length) {
        return;
    }

    event.preventDefault();

    wheelReady = false;

    animateToState(nextState);

    clearTimeout(wheelTimer);

    wheelTimer = setTimeout(() => {
        wheelReady = true;
    }, 180);
}

window.addEventListener("wheel", handleWheel, {
    passive: false
});