
// Botão Shortcode Newsletter
document.addEventListener('DOMContentLoaded', function() {
    var submitButton = document.querySelector('.block.newsletter.single-newsletter form input[type="submit"]');
    if (submitButton) {
        submitButton.value = 'QUERO RECEBER';
    }
});
