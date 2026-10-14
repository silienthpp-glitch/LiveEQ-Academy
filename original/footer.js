class CustomFooter extends HTMLElement {
    connectedCallback() {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                footer {
                    background: linear-gradient(to bottom, rgba(17, 24, 39, 0) 0%, rgba(17, 24, 39, 1) 100%);
                }
                .social-icon {
                    transition: all 0.3s ease;
                }
                .social-icon:hover {
                    transform: translateY(-3px);
                    color: #8b5cf6;
                }
            </style>
            <footer class="mt-auto pt-20 pb-8">
                <div class="container mx-auto px-4">
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <h3 class="text-lg font-semibold mb-4">SoundCraft Academy</h3>
                            <p class="text-gray-400">The ultimate platform for aspiring sound engineers to learn and practice audio mixing techniques.</p>
                        </div>
                        <div>
                            <h3 class="text-lg font-semibold mb-4">Quick Links</h3>
                            <ul class="space-y-2">
                                <li><a href="index.html" class="text-gray-400 hover:text-white transition-colors">Home</a></li>
                                <li><a href="lessons.html" class="text-gray-400 hover:text-white transition-colors">Lessons</a></li>
                                <li><a href="mixer.html" class="text-gray-400 hover:text-white transition-colors">Mixer Lab</a></li>
                                <li><a href="community.html" class="text-gray-400 hover:text-white transition-colors">Community</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 class="text-lg font-semibold mb-4">Resources</h3>
                            <ul class="space-y-2">
                                <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Blog</a></li>
                                <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Tutorials</a></li>
                                <li><a href="#" class="text-gray-400 hover:text-white transition-colors">Glossary</a></li>
                                <li><a href="#" class="text-gray-400 hover:text-white transition-colors">FAQ</a></li>
                            </ul>
                        </div>
                        <div>
                            <h3 class="text-lg font-semibold mb-4">Connect</h3>
                            <div class="flex space-x-4">
                                <a href="#" class="social-icon text-gray-400"><i data-feather="twitter"></i></a>
                                <a href="#" class="social-icon text-gray-400"><i data-feather="instagram"></i></a>
                                <a href="#" class="social-icon text-gray-400"><i data-feather="youtube"></i></a>
                                <a href="#" class="social-icon text-gray-400"><i data-feather="discord"></i></a>
                            </div>
                        </div>
                    </div>
                    <div class="border-t border-gray-800 pt-6 text-center text-gray-500">
                        <p>© 2023 SoundCraft Academy. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        `;
    }
}

customElements.define('custom-footer', CustomFooter);