document.addEventListener('DOMContentLoaded', () => {
    const sliders = document.querySelectorAll('.slider');
    
    sliders.forEach(slider => {
        const list = slider.querySelector('.list');
        const items = Array.from(list.children);
        
        // Clone items and append them to create seamless loop
        items.forEach(item => {
            const clone = item.cloneNode(true);
            list.appendChild(clone);
        });

        // Ensure smooth animation reset
        let isResetting = false;

        const resetAnimation = () => {
            if (isResetting) return;
            isResetting = true;
            
            list.style.animation = 'none';
            list.offsetHeight; // Trigger reflow
            
            // Resume animation
            const duration = slider.dataset.speed || '25000';
            const direction = slider.hasAttribute('reverse') ? 'reverse' : 'normal';
            list.style.animation = `slideAnimation ${duration}ms linear infinite ${direction}`;
            
            setTimeout(() => {
                isResetting = false;
            }, 100);
        };

        // Reset animation when it ends
        list.addEventListener('animationend', resetAnimation);
        
        // Initial animation setup
        const duration = slider.dataset.speed || '250000';
        const direction = slider.hasAttribute('reverse') ? 'reverse' : 'normal';
        list.style.animation = `slideAnimation ${duration}ms linear infinite ${direction}`;
    });
});