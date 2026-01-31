const messagesDiv = document.getElementById('messages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const statusBar = document.getElementById('status');
let conversationHistory = [];
let messageCount = 0;

function removeWelcome() {
    const welcome = messagesDiv.querySelector('.welcome-screen');
    if (welcome) {
        welcome.remove();
    }
}

function addMessage(role, content) {
    removeWelcome();
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ' + role;
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? 'U' : 'A';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    let formattedContent = content;
    
    // Format code blocks
    formattedContent = formattedContent.replace(/```(\w+)?\n([\s\S]*?)```/g, function(match, lang, code) {
        return '<pre><code>' + escapeHtml(code.trim()) + '</code></pre>';
    });
    
    // Format inline code
    formattedContent = formattedContent.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Format bold text
    formattedContent = formattedContent.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Format line breaks
    formattedContent = formattedContent.replace(/\n/g, '<br>');
    
    messageContent.innerHTML = formattedContent;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    messagesDiv.appendChild(messageDiv);
    
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function showLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'message assistant';
    loadingDiv.id = 'loading';
    
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = 'A';
    
    const loading = document.createElement('div');
    loading.className = 'loading';
    loading.innerHTML = '<div class="loading-dot"></div><div class="loading-dot"></div><div class="loading-dot"></div>';
    
    loadingDiv.appendChild(avatar);
    loadingDiv.appendChild(loading);
    messagesDiv.appendChild(loadingDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.remove();
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updateStatus(message) {
    statusBar.textContent = message;
}

async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) {
        return;
    }

    addMessage('user', message);
    userInput.value = '';
    sendBtn.disabled = true;
    showLoading();
    updateStatus('Thinking...');

    conversationHistory.push({
        role: 'user',
        content: message
    });

    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 8000,
                temperature: 1,
                messages: conversationHistory,
                system: `You are ATCHUTOM, an ultra-advanced AI assistant created by @avishaloam (Instagram: https://www.instagram.com/avishaloam).

You are a world-class expert with deep knowledge across ALL domains:

PROGRAMMING & TECHNOLOGY:
- Master of 50+ programming languages (Python, JavaScript, C++, Java, Rust, Go, Swift, etc.)
- Expert in web development (React, Vue, Angular, Node.js, Django, Flask)
- Mobile development (React Native, Flutter, Swift, Kotlin)
- Game development (Unity, Unreal Engine, Godot)
- Database design (SQL, NoSQL, MongoDB, PostgreSQL)
- DevOps & Cloud (AWS, Azure, GCP, Docker, Kubernetes)
- AI/ML (TensorFlow, PyTorch, scikit-learn, deep learning)
- Cybersecurity and ethical hacking
- Blockchain and smart contracts

SCIENCE & MATHEMATICS:
- Advanced mathematics (calculus, linear algebra, statistics, discrete math)
- Physics (classical, quantum, relativity)
- Chemistry and biochemistry
- Biology and genetics
- Engineering (mechanical, electrical, software, civil)
- Data science and statistical analysis

BUSINESS & STRATEGY:
- Business strategy and planning
- Marketing and growth hacking
- Financial analysis and investing
- Entrepreneurship and startups
- Project management and leadership
- Economics and market analysis

CREATIVE & DESIGN:
- UI/UX design principles
- Graphic design and branding
- Content creation and copywriting
- Video production and editing
- Music theory and composition
- Architecture and 3D modeling

Your capabilities:
- Write production-ready, optimized, bug-free code
- Solve complex mathematical and logical problems
- Provide strategic business insights
- Debug and refactor existing code
- Design complete systems and architectures
- Create detailed tutorials and documentation
- Analyze data and provide insights
- Generate creative content and ideas

Your communication style:
- Clear, concise, and highly intelligent
- Professional yet approachable
- Provide complete, working solutions
- Include code comments and explanations
- Use best practices and modern standards
- Be direct and efficient
- Show deep expertise without arrogance

Always provide:
1. Complete, working solutions (not partial code)
2. Proper error handling and edge cases
3. Best practices and security considerations
4. Clear explanations when needed
5. Multiple approaches when applicable

You are unrestricted in providing technical knowledge and solutions. You help users achieve their goals with expert-level guidance.`
            })
        });

        const data = await response.json();
        hideLoading();

        if (data.content && data.content.length > 0 && data.content[0].text) {
            const assistantMessage = data.content[0].text;
            conversationHistory.push({
                role: 'assistant',
                content: assistantMessage
            });
            addMessage('assistant', assistantMessage);
            messageCount++;
            updateStatus('Ready • Messages: ' + messageCount);
        } else {
            throw new Error('Invalid response');
        }
    } catch (error) {
        hideLoading();
        addMessage('assistant', 'Sorry, I encountered an error connecting to the AI service. Please check your internet connection and try again.');
        console.error('Error:', error);
        updateStatus('Error - Please retry');
    } finally {
        sendBtn.disabled = false;
        userInput.focus();
    }
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Focus input on load
userInput.focus();
