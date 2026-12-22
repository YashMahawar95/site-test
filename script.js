
const scene = document.getElementById("scene");

const background = document.querySelector(".background");
const layers = [
    ...document.querySelectorAll(".layer:not(.background)")
];

const progressFill = document.getElementById("progressFill");
const progressContainer = document.getElementById("progressContainer");
const finalImage = document.getElementById("finalImage");
const whiteFlash = document.getElementById("whiteFlash");

// SPEED SETTINGS
const normalSpeed = 1;
const fastSpeed = 18;
const acceleration = 3.2;

// SETTINGS FOLLOW HTML LAYER ORDER
const settings = [

    // 1. Layer 2 TV
    {
        type: "rotate",
        speed: 0.65,
        direction: 1,
        normalScale: 0.78,
        fastScale: 0.48,
        blur: 0.2,
        shake: 1.5
    },

    // 2. Layer 2 U
    {
        type: "rotate",
        speed: 0.85,
        direction: -1,
        normalScale: 0.82,
        fastScale: 0.50,
        blur: 0.3,
        shake: 1.8
    },

    // 3. Layer 2 UV
    {
        type: "rotate",
        speed: 0.95,
        direction: 1,
        normalScale: 0.85,
        fastScale: 0.52,
        blur: 0.3,
        shake: 2
    },

    // 4. Layer 3 Inner
    {
        type: "rotate",
        speed: 1.25,
        direction: 1,
        normalScale: 0.88,
        fastScale: 0.48,
        blur: 0.4,
        shake: 2.2
    },

    // 5. Layer 3 J
    {
        type: "rotate",
        speed: 1.05,
        direction: 1,
        normalScale: 0.90,
        fastScale: 0.68,
        blur: 0.5,
        shake: 2
    },

    // 6. Layer 4 Middle
    {
        type: "rotate",
        speed: 0.35,
        direction: 1,
        normalScale: 0.86,
        fastScale: 0.68,
        blur: 0.6,
        shake: 2
    },

    // 7. Layer 5 Left - FIXED SIZE
    {
        type: "rotate",
        speed: 0.08,
        direction: -1,
        normalScale: 1.00,
        fastScale: 1.00,
        blur: 0.8,
        shake: 2
    },

    // 8. Layer 5 Meft
    {
        type: "float",
        rotation: 150,
        normalScale: 1.00,
        fastScale: 1.22,
        blur: 1.2,
        shake: 5,
        mouseMove: 20,
        float: 3
    },

    // 9. Layer 6 Foreground
    {
        type: "float",
        normalScale: 1.00,
        fastScale: 1.22,
        blur: 1.2,
        shake: 5,
        mouseMove: 20,
        float: 3
    },

    // 10. Layer 7 Blur
    {
        type: "float",
        normalScale: 1.00,
        fastScale: 1.30,
        blur: 2.0,
        shake: 6,
        mouseMove: 28,
        float: 4
    }
];


// INTERACTION VARIABLES

let isPressed = false;
let currentMultiplier = normalSpeed;

let lastTime = 0;
let elapsed = 0;

// Progress from 0 to 1
let progress = 0;

// Transition phases:
// charging -> flash -> reveal -> complete

let transitionPhase = "charging";
let flashElapsed = 0;

const chargeDuration = 15;
const drainSpeed = 0.035;
const flashDuration = 0.9;
const revealDuration = 2.8;


// MOUSE VARIABLES

let mouseX = 0;
let mouseY = 0;

let smoothMouseX = 0;
let smoothMouseY = 0;


// MOUSE MOVEMENT

scene.addEventListener("pointermove", (event) => {

    const rect = scene.getBoundingClientRect();

    mouseX =
        (event.clientX - rect.left) / rect.width - 0.5;

    mouseY =
        (event.clientY - rect.top) / rect.height - 0.5;
});

scene.addEventListener("pointerleave", () => {
    mouseX = 0;
    mouseY = 0;
});


// PRESS AND HOLD

scene.addEventListener("pointerdown", () => {

    if (transitionPhase !== "charging") return;

    isPressed = true;
});

window.addEventListener("pointerup", () => {
    isPressed = false;
});

window.addEventListener("pointercancel", () => {
    isPressed = false;
});

window.addEventListener("blur", () => {
    isPressed = false;
});


// START FINAL TRANSITION

function startFinalTransition() {

    transitionPhase = "flash";
    flashElapsed = 0;

    isPressed = false;

    progressContainer.style.opacity = "0";

    // Prepare final image
    finalImage.style.opacity = "0";

    // Begin white flash
    whiteFlash.style.clipPath =
        "circle(0% at 50% 50%)";

    whiteFlash.style.opacity = "1";
}


// MAIN ANIMATION

function animate(timestamp) {

    if (!lastTime) lastTime = timestamp;

    const deltaTime = Math.min(
        (timestamp - lastTime) / 1000,
        0.05
    );

    lastTime = timestamp;
    elapsed += deltaTime;


    // SMOOTH MOUSE MOVEMENT

    smoothMouseX +=
        (mouseX - smoothMouseX) * 0.08;

    smoothMouseY +=
        (mouseY - smoothMouseY) * 0.08;


    // SPEED TRANSITION

    const targetSpeed = isPressed
        ? fastSpeed
        : normalSpeed;

    currentMultiplier +=
        (targetSpeed - currentMultiplier) *
        (1 - Math.exp(-acceleration * deltaTime));


    // PROGRESS BAR

    if (transitionPhase === "charging") {

        if (isPressed) {

            // 15 seconds of continuous holding
            progress += deltaTime / chargeDuration;

        } else {

            // Slowly decreases when released
            progress -= deltaTime * drainSpeed;

        }

        progress = Math.max(0, Math.min(1, progress));

        progressFill.style.width =
            `${progress * 100}%`;

        // Fully charged
        if (progress >= 1) {
            startFinalTransition();
        }
    }


    // WHITE FLASH EXPANSION

    if (transitionPhase === "flash") {

        flashElapsed += deltaTime;

        const flashProgress = Math.min(
            flashElapsed / flashDuration,
            1
        );

        // Smooth expansion from centre
        const easedProgress =
            1 - Math.pow(1 - flashProgress, 3);

        const radius = easedProgress * 150;

        whiteFlash.style.clipPath =
            `circle(${radius}% at 50% 50%)`;

        // Screen completely white
        if (flashProgress >= 1) {

            transitionPhase = "reveal";

            // Reveal final image beneath the white screen
            finalImage.style.opacity = "1";

            // Gradually fade white into the final image
            whiteFlash.style.transition =
                `opacity ${revealDuration}s ease`;

            requestAnimationFrame(() => {
                whiteFlash.style.opacity = "0";
            });
        }
    }


    // FINAL REVEAL COMPLETE

    if (transitionPhase === "reveal") {

        if (flashElapsed >= flashDuration + revealDuration) {
            transitionPhase = "complete";
        }

        flashElapsed += deltaTime;
    }


    // ORIGINAL VORTEX ANIMATIONS

    const intensity = Math.max(
        0,
        Math.min(
            1,
            (currentMultiplier - normalSpeed) /
            (fastSpeed - normalSpeed)
        )
    );


    // GLOBAL BRIGHTNESS

    const globalBrightness = 1 + intensity * 0.45;


    // BACKGROUND MOVEMENT

    const bgX = Math.sin(elapsed * 0.22) * 3;
    const bgY = Math.cos(elapsed * 0.18) * 2;

    background.style.transform = `
        translate(
            calc(-50% + ${bgX}px),
            calc(-50% + ${bgY}px)
        )
    `;

    background.style.filter =
        `brightness(${globalBrightness})`;


    // FOREGROUND LAYERS

    layers.forEach((layer, index) => {

        const s = settings[index];

        const scale =
            s.normalScale +
            (s.fastScale - s.normalScale) * intensity;

        const brightness = globalBrightness;

        const blurAmount = s.blur * intensity;
        const shakeAmount = s.shake * intensity;

        const shakeX =
            Math.sin(elapsed * 38 + index * 2.5) *
            shakeAmount;

        const shakeY =
            Math.cos(elapsed * 43 + index * 3) *
            shakeAmount;


        // FLOATING LAYERS

        if (s.type === "float") {

            const floatAmount = s.float || 0;

            const floatX =
                Math.sin(elapsed * 0.8 + index) *
                floatAmount;

            const floatY =
                Math.cos(elapsed * 0.7 + index * 1.5) *
                floatAmount;

            const movementX =
                smoothMouseX * s.mouseMove + floatX;

            const movementY =
                smoothMouseY * s.mouseMove + floatY;

            layer.style.transform = `
                translate(
                    calc(-50% + ${movementX + shakeX}px),
                    calc(-50% + ${movementY + shakeY}px)
                )
                rotate(${s.rotation || 0}deg)
                scale(${scale})
            `;

        } else {

            // ROTATING LAYERS

            const angle = Number(
                layer.dataset.angle || 0
            );

            const newAngle =
                angle +
                s.speed *
                s.direction *
                currentMultiplier *
                60 *
                deltaTime;

            layer.dataset.angle = newAngle;

            layer.style.transform = `
                translate(
                    calc(-50% + ${shakeX}px),
                    calc(-50% + ${shakeY}px)
                )
                rotate(${newAngle}deg)
                scale(${scale})
            `;
        }


        // VISUAL EFFECTS

        layer.style.filter = `
            brightness(${brightness})
            contrast(${1 + intensity * 0.15})
            blur(${blurAmount}px)
        `;

    });


    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
