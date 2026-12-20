export const helpers = {
    positionActionBar() {
    const wrapper = document.querySelector('.app-wrapper');
    const actionBar = document.querySelector('.action-bar');
    const hand = document.querySelector('.human-hand');
    const pile = document.querySelector('.discard-pile-area');
  
    if (!wrapper || !actionBar || !hand || !pile) return;
  
    const wrapperRect = wrapper.getBoundingClientRect();
    const handRect = hand.getBoundingClientRect();
    const pileRect = pile.getBoundingClientRect();
  
    // Horizontal center of .human-hand relative to .app-wrapper
    const centerX = (handRect.left - wrapperRect.left) + (handRect.width / 2);
  
    // Vertical midpoint between bottom of .discard-pile-area and top of .human-hand
    const midpointY = ((pileRect.bottom + handRect.top) / 2) - wrapperRect.top;
  
    actionBar.style.left = `${centerX}px`;
    actionBar.style.top = `${midpointY}px`;
  }


// Re-calculate on load and whenever the screen resizes or rotates
// window.addEventListener('resize', positionActionBar);
}
