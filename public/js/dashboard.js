document.addEventListener('DOMContentLoaded', function() {
    // Add any dashboard-specific JavaScript here
    console.log('Dashboard loaded');
    
    // Update the activity timestamp to show actual time
    const activityTimes = document.querySelectorAll('.activity-time');
    if (activityTimes.length > 0) {
        activityTimes[0].textContent = 'Just now';
        
        if (activityTimes.length > 1) {
            const now = new Date();
            const options = { 
                hour: 'numeric', 
                minute: 'numeric',
                hour12: true 
            };
            activityTimes[1].textContent = now.toLocaleTimeString('en-US', options);
        }
    }
    
    // Add hover effects to action cards
    const actionCards = document.querySelectorAll('.action-card');
    actionCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
});