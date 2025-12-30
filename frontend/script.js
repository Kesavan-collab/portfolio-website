document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    const isLightMode = localStorage.getItem('theme') === 'light';

    if (isLightMode) {
        html.setAttribute('data-theme', 'light');
        themeToggle.textContent = '🌙';
    }

    themeToggle.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        if (currentTheme === 'light') {
            html.removeAttribute('data-theme');
            themeToggle.textContent = '☀';
            localStorage.setItem('theme', 'dark');
        } else {
            html.setAttribute('data-theme', 'light');
            themeToggle.textContent = '🌙';
            localStorage.setItem('theme', 'light');
        }
    });

    // Chatbot Widget Toggle
    const chatToggle = document.getElementById('chat-toggle');
    const chatWidget = document.getElementById('chatbot-widget');
    const closeChat = document.getElementById('close-chat');
    const chatCta = document.getElementById('chat-cta');

    function toggleChat() {
        chatWidget.classList.toggle('closed');
        if (!chatWidget.classList.contains('closed')) {
            document.getElementById('chat-input').focus();
        }
    }

    chatToggle.addEventListener('click', toggleChat);
    closeChat.addEventListener('click', toggleChat);
    if (chatCta) chatCta.addEventListener('click', toggleChat);

    // Chat Logic
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const messagesContainer = document.getElementById('chat-messages');

    // Simple context for mock RAG
    const PORTFOLIO_CONTEXT = `
        My name is Kesavan. I am an AI/ML Engineer and Web Developer.
        Projects:
        1. Smart Feedback System: Uses RAG, Python, FastAPI to categorize user feedback.
        2. Coding Error Explainer: Uses LLM, React, OpenAI API to explain errors logs.
        3. This Portfolio: Uses HTML, CSS, JS and has a chatbot.
        Skills: Python, TensorFlow, PyTorch, RAG, LangChain, React, FastAPI.
        Contact: kesavan@example.com
    `;

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);
        msgDiv.innerHTML = `<p>${text}</p>`;
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async function handleSend() {
        const text = chatInput.value.trim();
        if (!text) return;

        // User Message
        addMessage(text, 'user');
        chatInput.value = '';

        // Simulate "Thinking"
        const loadingDiv = document.createElement('div');
        loadingDiv.classList.add('message', 'bot');
        loadingDiv.innerHTML = '<p>...</p>';
        messagesContainer.appendChild(loadingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        try {
            // Attempt to fetch from real backend
            const response = await fetch('http://localhost:8000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ query: text })
            });

            if (!response.ok) {
                throw new Error('Backend not available');
            }

            const data = await response.json();
            messagesContainer.removeChild(loadingDiv);
            addMessage(data.response, 'bot');

        } catch (error) {
            // Fallback to Mock Logic if backend is down
            console.log("Backend offline, using mock response.");
            setTimeout(() => {
                if (loadingDiv.parentNode) messagesContainer.removeChild(loadingDiv);
                const response = generateMockResponse(text);
                addMessage(response, 'bot');
            }, 1000);
        }
    }

    function generateMockResponse(query) {
        query = query.toLowerCase();

        // Specific Project Queries
        if (query.includes('smart feedback') || query.includes('feedback system')) {
            return "My **Smart Feedback System** is a RAG-based tool built with Python and FastAPI. It uses LangChain and ChromaDB to analyze user comments, identifying sentiment and summarizing key issues automatically.";
        }
        if (query.includes('error explainer') || query.includes('coding error')) {
            return "The **Coding Error Explainer** is a developer tool I built using React and OpenAI. You paste error logs, and it explains the root cause in plain English, suggesting fixes.";
        }

        // General Queries
        if (query.includes('project') || query.includes('work')) {
            return "I've worked on the **Smart Feedback System** (RAG based), a **Coding Error Explainer**, and this interactive **AI Portfolio**. Which one would you like to know more about?";
        }
        if (query.includes('skill') || query.includes('stack')) {
            return "My core stack includes **Python**, **Machine Learning** (TensorFlow/PyTorch), and **Web Development** (React/FastAPI). I specialize in building RAG systems.";
        }
        if (query.includes('rag') || query.includes('retrieval')) {
            return "I have extensive experience with **Retrieval-Augmented Generation (RAG)**. My Smart Feedback System uses it to vectorize feedback and retrieve relevant insights dynamically from a vector database.";
        }
        if (query.includes('contact') || query.includes('email') || query.includes('hire')) {
            return "You can reach me at **kesavan@example.com** or find me on LinkedIn! I'm always open to discussing new opportunities.";
        }

        return "That's an interesting question! Based on my training data, I focus on AI, RAG systems, and Web Development. Try asking me about my **Smart Feedback System** or my experience with **RAG**.";
    }

    sendBtn.addEventListener('click', handleSend);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
});
