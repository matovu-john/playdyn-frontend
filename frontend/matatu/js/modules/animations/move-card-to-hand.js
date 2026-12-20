import { applyOverlap } from "../handlers/overlapHandler.js";

export function moveCardToHand(cardId, handId) {
    const originalCard = document.getElementById(cardId);
    const hand = document.getElementById(handId);

    if (!originalCard || !hand) return;

    const oldPosition = originalCard.getBoundingClientRect();

    const animatedCard = originalCard.cloneNode(true);
    animatedCard.id = `animated${cardId}`;
    animatedCard.style.position = 'fixed';
    animatedCard.style.left = `${oldPosition.left}px`;
    animatedCard.style.top = `${oldPosition.top}px`;
    animatedCard.style.width = `${oldPosition.width}px`;
    animatedCard.style.height = `${oldPosition.height}px`;
    animatedCard.style.margin = '0';
    animatedCard.style.zIndex = '9';
    animatedCard.style.pointerEvents = 'none';

    document.body.appendChild(animatedCard);

    hand.appendChild(originalCard);
    originalCard.style.visibility = 'hidden';

    // 1. Apply overlap synchronously so the hand layout settles
    applyOverlap(handId);

    // 2. Scroll the hand horizontally to reveal the new card slot before measuring
    originalCard.scrollIntoView({ behavior: 'instant', inline: 'end', block: 'nearest' });

    // 3. Measure the final on-screen coordinates
    const newPosition = originalCard.getBoundingClientRect();

    const x = newPosition.left - oldPosition.left;
    const y = newPosition.top - oldPosition.top;

    const animation = animatedCard.animate(
        [
            {
                transform: 'translate(0, 0)',
                width: `${oldPosition.width}px`,
                height: `${oldPosition.height}px`
            },
            {
                transform: `translate(${x}px, ${y}px)`,
                width: `${newPosition.width}px`,
                height: `${newPosition.height}px`
            }
        ],
        {
            duration: 500,
            easing: 'ease-in-out'
        }
    );

    animation.finished.then(() => {
        animatedCard.remove();
        originalCard.style.visibility = 'visible';
    });

    return animation;
}
