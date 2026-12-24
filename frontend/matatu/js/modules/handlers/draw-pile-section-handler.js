import { build } from "../builders/ui/build.js";

let drawPileSection;

export function renderCutterCard(cardData) {
    drawPileSection = document.querySelector('.draw-pile-section');
    const card = build.cardFront(cardData);
    card.classList.add('cutter');
    drawPileSection.appendChild(card);
}

export function renderDrawableCards(cardsArray) {
    drawPileSection = document.querySelector('.draw-pile-section');
    if (!drawPileSection) return;

    // Remove existing drawable cards while keeping the .cutter card intact
    drawPileSection.querySelectorAll('.drawable-card').forEach((card) => card.remove());

    cardsArray.forEach((cardData, index) => {
        const card = build.cardBack(cardData.id);
        card.classList.add('drawable-card');
        card.style.transform = `translate(-${index * 0.1}px)`;
        drawPileSection.appendChild(card);
    });
}
