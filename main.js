const carImage = document.getElementById("car-image");
const section = document.querySelector(".car-section");
const textRight = document.querySelector(".text-right");
const textLeft = document.querySelector(".text-left");
const textFinal = document.querySelector(".text-final");
const nextButton = document.getElementById("nextButton");
const previousButton = document.getElementById("previousButton");
const totalImages = 37;
const images = [];

for (let i = 1; i <= totalImages; i++) {
    const img = new Image();
    img.src = `./resources/Civic Frames/Civic Frame ${String(i).padStart(2, "0")}.png`;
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
const duration = 650;

function smoothStep(t) {
    return t * t * (3 - 2 * t);
}

function updateButtons(){
    previousButton.style.display = currentState === 0 ? "none" : "block";
    nextButton.style.display = currentState === states.length - 1 ? "none" : "block";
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
            updateButtons();
        }
    }

    requestAnimationFrame(animate);
}

let currentFrame = 0;
updateButtons();

function handleWheel(event) {
    const rect = section.getBoundingClientRect();

    const insideSection =
        rect.top <= 0 && rect.bottom >= window.innerHeight;

    if (insideSection) {
        event.preventDefault();

        if (!isAnimating && wheelReady) {
            const direction = Math.sign(event.deltaY);
            const nextState = currentState + direction;

            const isValidState = nextState >= 0 && nextState < states.length;

            if (isValidState) {
                wheelReady = false;

                animateToState(nextState);

                clearTimeout(wheelTimer);

                wheelTimer = setTimeout(() => {
                    wheelReady = true;
                }, 180);
            }
        }
    }
}

previousButton.addEventListener("click", () => {
    if(currentState > 0 && !isAnimating){
        const nextState = currentState - 1;
        animateToState(nextState);
    }
});

nextButton.addEventListener("click", () => {
    if(currentState < states.length -1 && !isAnimating){
        const nextState = currentState + 1;
        animateToState(nextState);
    }
});

window.addEventListener("wheel", handleWheel, {
    passive: false
});