export function applyOverlap(handId) {
    const hand = document.getElementById(handId);
    if (!hand) return;

    const allCards = hand.querySelectorAll('.matatu-card');
    if (allCards.length === 0) return;

    allCards.forEach((card) => {
        card.style.setProperty('--overlap', '0px');
    });
    hand.style.gap = '0px';

    const style = getComputedStyle(hand);
    const paddings = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    const handWidth = hand.getBoundingClientRect().width;
    const availableHandWidth = handWidth - paddings;
    const cardWidth = allCards[0].getBoundingClientRect().width;
    const totalCardsWidth = cardWidth * allCards.length;

    if (availableHandWidth > totalCardsWidth) {
        hand.style.gap = '1px';
        return;
    }

    const difference = totalCardsWidth - availableHandWidth;
    const overlap = (difference + 3) / (allCards.length - 1);

    // Keep at least 38px of each card visible (previously 30px on a 70px card)
    const minVisibleWidth = 38;
    const maxOverlap = Math.max(0, cardWidth - minVisibleWidth);
    const marginLeft = Math.min(overlap, maxOverlap);

    allCards.forEach((card) => {
        card.style.setProperty('--overlap', `-${marginLeft}px`);
    });
}
