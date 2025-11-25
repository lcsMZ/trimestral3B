/* =========================================
   SCRIPT.JS — Site Afrodiversidade
   ========================================= */

// Inicialização da biblioteca AOS (animações)
AOS.init({
    duration: 900,
    once: true
});

// =============================
// GRÁFICO — Desigualdades Raciais
// =============================
const ctx = document.getElementById('chartDesigualdades');
if (ctx) {
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Educação', 'Renda', 'Violência'],
            datasets: [{
                label: 'Desigualdade (%)',
                data: [55, 40, 77],
                backgroundColor: [
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(40, 167, 69, 0.8)',
                    'rgba(220, 53, 69, 0.8)'
                ],
                borderRadius: 12,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#f0f0f0' }
                },
                x: {
                    ticks: { color: '#f0f0f0' }
                }
            }
        }
    });
}

// =============================
// SMOOTH SCROLL — Rolagem suave
// =============================
const links = document.querySelectorAll('a[href^="#"]');
links.forEach(link => {
    link.addEventListener('click', function(event) {
        if (this.hash !== "" && !this.dataset.bsToggle) {
            event.preventDefault();
            const target = document.querySelector(this.hash);
            if (target) {
                target.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            }
        }
    });
});

// =============================
// NAVBAR ATIVA — Destacar seção atual
// =============================
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 150) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
});


// ===================================
// LÓGICA DE LINK EXTERNO (NOVO)
// (Substitui a Lógica do Modal)
// ===================================
// Seleciona todos os cards de luta
const lutaCards = document.querySelectorAll('.luta-card');

// Adiciona um evento de clique a cada um
lutaCards.forEach(card => {
    card.addEventListener('click', () => {
        // Pega a URL do atributo data
        const videoUrl = card.getAttribute('data-video-url');
        
        // Abre essa URL em uma nova aba
        if (videoUrl) {
            window.open(videoUrl, '_blank');
        }
    });
});


// ===================================
// LÓGICA DO QUIZ (COM DIFICULDADE E PLACAR)
// ===================================

// --- 1. Banco de Perguntas (Mais Difíceis) ---
const quizData = [
    {
        question: "O conceito de 'Afrofuturismo', mencionado na seção 'Questões Atuais', é mais bem descrito como:",
        options: [
            "Um movimento de resgate de religiões ancestrais africanas.",
            "Uma estética cultural que explora a interseção da diáspora africana com tecnologia e ficção científica.",
            "Um plano econômico focado exclusivamente no 'black money'.",
            "Um sinônimo para o movimento pelos Direitos Civis dos anos 60."
        ],
        correctAnswer: "Uma estética cultural que explora a interseção da diáspora africana com tecnologia e ficção científica."
    },
    {
        question: "A Revolução Haitiana (1791-1804) é historicamente única e crucial por quê?",
        options: [
            "Foi a primeira revolta a usar táticas de guerrilha.",
            "Foi a única revolta de escravizados em massa bem-sucedida que levou à fundação de um Estado-nação.",
            "Foi liderada por figuras que mais tarde se tornaram presidentes dos EUA.",
            "Foi um movimento pacífico de desobediência civil que inspirou Gandhi."
        ],
        correctAnswer: "Foi a única revolta de escravizados em massa bem-sucedida que levou à fundação de um Estado-nação."
    },
    {
        question: "Qual das seguintes opções melhor descreve o 'Racismo Estrutural'?",
        options: [
            "Atos isolados de preconceito de um indivíduo para outro.",
            "Leis antigas que já foram revogadas e não têm mais efeito.",
            "A normalização e legitimação de dinâmicas históricas que rotineiramente favorecem a branquitude e desfavorecem pessoas negras.",
            "Uma teoria que afirma que o racismo só existe em cargos de alta gerência."
        ],
        correctAnswer: "A normalização e legitimação de dinâmicas históricas que rotineiramente favorecem a branquitude e desfavorecem pessoas negras."
    },
    {
        question: "O Movimento Negro Unificado (MNU) no Brasil, fundado em 1978, foi um marco porque:",
        options: [
            "Conseguiu a independência de um território quilombola.",
            "Contestou publicamente o mito da 'democracia racial' e unificou pautas contra a violência policial e a discriminação.",
            "Foi o primeiro movimento a eleger um presidente negro no Brasil.",
            "Proibiu o uso da palavra 'mulato' em documentos oficiais."
        ],
        correctAnswer: "Contestou publicamente o mito da 'democracia racial' e unificou pautas contra a violência policial e a discriminação."
    },
    {
        question: "A 'Soul Food' nos EUA e o 'Acarajé' no Brasil são exemplos de culinária afrodescendente que demonstram:",
        options: [
            "Adoção direta de receitas europeias sem alteração.",
            "Uma dieta focada apenas em ingredientes caros e importados da África.",
            "Resistência cultural e criatividade, transformando ingredientes acessíveis em pratos complexos e identitários.",
            "Comidas criadas exclusivamente para fins religiosos, sem consumo diário."
        ],
        correctAnswer: "Resistência cultural e criatividade, transformando ingredientes acessíveis em pratos complexos e identitários."
    }
];

let shuffledQuestions = [];
let currentQuestionIndex = 0;
let score = 0; // Variável para contar o placar

const questionElement = document.getElementById('question');
const optionsContainer = document.getElementById('options-container');
const resultElement = document.getElementById('result');

// --- 2. Função para Embaralhar (Fisher-Yates shuffle) ---
function shuffleArray(array) {
    let newArr = array.slice();
    for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
}

// --- 3. Função para Carregar a Pergunta (Atualizada) ---
function loadQuestion() {
    // Limpa estado anterior
    resultElement.textContent = '';
    optionsContainer.innerHTML = '';
    
    // Verifica se o quiz acabou
    if (currentQuestionIndex >= shuffledQuestions.length) {
        questionElement.textContent = 'Quiz Finalizado!';
        
        // Verifica o placar
        if (score >= 3) {
            resultElement.textContent = `Você acertou ${score} de 5. Parabéns, você ganhou! 🏆`;
            resultElement.style.color = 'lightgreen';
        } else {
            resultElement.textContent = `Você acertou ${score} de 5. Você perdeu! Tente novamente. 😕`;
            resultElement.style.color = 'red';
        }
        
        // Botão de Reiniciar
        const restartButton = document.createElement('button');
        restartButton.textContent = 'Reiniciar Quiz';
        restartButton.className = 'btn btn-warning btn-lg m-2';
        restartButton.onclick = startQuiz;
        optionsContainer.appendChild(restartButton);
        return;
    }

    // Carrega a nova pergunta
    const question = shuffledQuestions[currentQuestionIndex];
    questionElement.textContent = question.question;

    // Cria os botões de opção
    question.options.forEach(option => {
        const button = document.createElement('button');
        button.textContent = option;
        button.className = 'btn btn-outline-warning btn-lg quiz-option-btn';
        button.onclick = () => checkAnswer(button, question.correctAnswer);
        optionsContainer.appendChild(button);
    });
}

// --- 4. Função para Checar a Resposta (Atualizada) ---
function checkAnswer(selectedButton, correctAnswer) {
    // Desabilita todos os botões
    document.querySelectorAll('.quiz-option-btn').forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === correctAnswer) {
            btn.classList.add('correct');
        }
    });

    // Verifica a resposta e atualiza o placar
    if (selectedButton.textContent === correctAnswer) {
        resultElement.textContent = '✔ Correto!';
        resultElement.style.color = 'lightgreen';
        score++; // Incrementa o placar
    } else {
        selectedButton.classList.add('incorrect');
        resultElement.textContent = '✘ Incorreto!';
        resultElement.style.color = 'red';
    }

    // Avança para a próxima pergunta
    currentQuestionIndex++;
    setTimeout(loadQuestion, 1500);
}

// --- 5. Função para Iniciar/Reiniciar o Quiz (Atualizada) ---
function startQuiz() {
    currentQuestionIndex = 0;
    score = 0; // Reseta o placar
    shuffledQuestions = shuffleArray(quizData);
    loadQuestion();
}

// --- 6. Inicia o Quiz quando a página carregar ---
document.addEventListener('DOMContentLoaded', startQuiz);