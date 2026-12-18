export function moveCardToDiscardPile(cardId) {
    const discardPile = document.querySelector('.discard-pile');
    const card = document.getElementById(cardId);
    
    const angle = `${Math.floor(Math.random() * 101) - 50}`;

   // card.style.transform = `rotate(${angle}deg)`;
    const oldPosition = card.getBoundingClientRect();

   // console.log(card);
    discardPile.appendChild(card);

    const newPosition = card.getBoundingClientRect();

    const x = oldPosition.left - newPosition.left;
    const y = oldPosition.top - newPosition.top;

    return card.animate([{
        transform: `translate(${x}px, ${y}px)`
    }, {
        transform: `rotate(${angle}deg) translate(0, 0)`
    }], {
        duration: 500,
        easing: 'ease-out',
        fill: 'forwards'
    });
}


export function createAnimationQueue() {
    const queue = [];
    let isRunning = false;

    function next() {
        if (queue.length === 0) {
            isRunning = false;
            return;
        }

        isRunning = true;
        const callback = queue.shift(); // Get next callback in line
        const animation = callback();   // Run your function and grab the animation

        // If your callback returned a card.animate() object, wait for it to finish
        if (animation && typeof animation.onfinish !== 'undefined') {
            animation.onfinish = () => {
                next(); // Move to the next card once the 500ms finishes
            };
        } else {
            // Fallback in case a callback doesn't animate anything
            next();
        }
    }

    function add(callback) {
        queue.push(callback);
        if (!isRunning) {
            next();
        }
    }

    return { add };
}
