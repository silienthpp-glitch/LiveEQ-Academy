class CustomNavbar extends HTMLElement {
    connectedCallback() {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                nav {
                    background: rgba(17, 24, 39, 0.8);
                    backdrop-filter: blur(10px);
                }
                .nav-link {
                    position: relative;
                }
                .nav-link:after {
                    content: '';
                    position: absolute;
                    width: 0;
                    height: 2px;
                    bottom: -2px;
                    left: 0;
                    background-color: #8b5cf6;
                    transition: width 0.3s ease;
                }
                .nav-link:hover:after {
                    width: 100%;
                }
            </style>
            <nav class="fixed w-full z-50 border-b border-gray-800">
                <div class="container mx-auto px-4">
                    <div class="flex justify-between items-center py-4">
                        <a href="index.html" class="flex items-center space-x-2">
                            <i data-feather="headphones" class="text-purple-500"></i>
                            <span class="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">SoundCraft</span>
                        </a>
                        
                        <div class="hidden md:flex items-center space-x-8">
                            <a href="index.html" class="nav-link text-gray-300 hover:text-white">Home</a>
                            <a href="lessons.html" class="nav-link text-gray-300 hover:text-white">Lessons</a>
                            <a href="mixer.html" class="nav-link text-gray-300 hover:text-white">Mixer Lab</a>
                            <a href="community.html" class="nav-link text-gray-300 hover:text-white">Community</a>
                            <a href="login.html" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-all">Login</a>
                        </div>
                        
                        <button id="mobile-menu-button" class="md:hidden text-gray-300 hover:text-white">
                            <i data-feather="menu"></i>
                        </button>
                    </div>
                    
                    <!-- Mobile menu -->
                    <div id="mobile-menu" class="hidden md:hidden py-4 border-t border-gray-800">
                        <div class="flex flex-col space-y-4">
                            <a href="index.html" class="text-gray-300 hover:text-white">Home</a>
                            <a href="lessons.html" class="text-gray-300 hover:text-white">Lessons</a>
                            <a href="mixer.html" class="text-gray-300 hover:text-white">Mixer Lab</a>
                            <a href="community.html" class="text-gray-300 hover:text-white">Community</a>
                            <a href="login.html" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium text-center transition-all">Login</a>
                        </div>
                    </div>
                </div>
            </nav>
        `;
        
        // Add mobile menu toggle functionality
        this.shadowRoot.getElementById('mobile-menu-button').addEventListener('click', () => {
            const menu = this.shadowRoot.getElementById('mobile-menu');
            menu.classList.toggle('hidden');
        });
    }
}

customElements.define('custom-navbar', CustomNavbar);