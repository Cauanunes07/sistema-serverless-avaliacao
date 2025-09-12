document.addEventListener('DOMContentLoaded', () => {
    const stars = document.querySelectorAll('.star');
    const submitBtn = document.getElementById('submit-btn');
    const reviewInput = document.getElementById('review-input');
    const message = document.getElementById('message');
    let rating = 0;

    // Carregar avaliações ao iniciar a página
    loadReviews();

    stars.forEach(star => {
        star.addEventListener('click', () => {
            rating = parseInt(star.dataset.value);
            updateStars(rating);
            submitBtn.disabled = false;
        });
    });

    function updateStars(rate) {
        stars.forEach(star => {
            if (parseInt(star.dataset.value) <= rate) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    submitBtn.addEventListener('click', async () => {
        const review = reviewInput.value;
        submitBtn.disabled = true;
        message.textContent = 'Enviando...';

        try {
            const response = await fetch('/api/rate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ rating, review })
            });

            const result = await response.json();
            if (response.ok) {
                message.textContent = 'Obrigado por sua avaliação!';
                reviewInput.value = '';
                rating = 0;
                updateStars(0);
                
                // Recarregar as avaliações após enviar uma nova
                loadReviews();
                
                setTimeout(() => {
                    message.textContent = '';
                }, 3000);
            } else {
                throw new Error(result.error || 'Erro ao enviar avaliação.');
            }
        } catch (error) {
            message.textContent = `Erro: ${error.message}`;
            submitBtn.disabled = false;
        }
    });

    // Função para carregar as avaliações
    async function loadReviews() {
        try {
            const response = await fetch('/api/reviews');
            const reviews = await response.json();
            
            if (response.ok) {
                displayReviews(reviews);
            } else {
                console.error('Erro ao carregar avaliações');
            }
        } catch (error) {
            console.error('Erro ao carregar avaliações:', error);
        }
    }

    // Função para exibir as avaliações
    function displayReviews(reviews) {
        const reviewsContainer = document.getElementById('reviews-container');
        
        if (reviews.length === 0) {
            reviewsContainer.innerHTML = '<p class="no-reviews">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>';
            return;
        }
        
        reviewsContainer.innerHTML = reviews.map(review => `
            <div class="review-item">
                <div class="review-rating">
                    ${getStarsHTML(review.rating)}
                </div>
                ${review.review ? `<p class="review-text">${escapeHTML(review.review)}</p>` : ''}
                <p class="review-date">${formatDate(review.created_at)}</p>
            </div>
        `).join('');
    }

    // Função auxiliar para gerar HTML das estrelas
    function getStarsHTML(rating) {
        let starsHTML = '';
        for (let i = 1; i <= 5; i++) {
            starsHTML += i <= rating 
                ? '<span class="star small active">&#9733;</span>' 
                : '<span class="star small">&#9733;</span>';
        }
        return starsHTML;
    }

    // Função para formatar a data
    function formatDate(dateString) {
        const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('pt-BR', options);
    }

    // Função para escapar HTML (prevenir XSS)
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});