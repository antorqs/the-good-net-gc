(function () {
    'use strict';

    const replacements = {
        'fuck': 'fork',
        'FUCK': 'FORK',
        'Fuck': 'Fork',
        'f\\*ck': 'fork',
        'F\\*CK': 'FORK',
        'F\\*ck': 'Fork',
        'bitch': 'bench',
        'BITCH': 'BENCH',
        'Bitch': 'Bench',
        'b\\*tch': 'bench',
        'B\\*TCH': 'BENCH',
        'B\\*tch': 'Bench',
        'shit': 'shirt',
        'SHIT': 'SHIRT',
        'Shit': 'Shirt',
        'sh\\*t': 'shirt',
        'SH\\*T': 'SHIRT',
        'Sh\\*t': 'Shirt',
        'asshole': 'ash hole',
        'ASSHOLE': 'ASH HOLE',
        'Asshole': 'Ash hole',
        'dick': 'dink',
        'DICK': 'DINK',
        'Dick': 'Dink',
        'd\\*ck': 'dink',
        'D\\*CK': 'DINK',
        'D\\*ck': 'Dink',
    };

    // Cross-browser extension API
    const ext = typeof browser !== 'undefined' ? browser : chrome;

    function replaceBadWords(node) {
        let text = node.nodeValue;
        let replacedText = text;
        for (const key in replacements) {
            const value = replacements[key];
            const re = new RegExp(key, "gi");
            replacedText = replacedText.replace(re, value);
        }
        if (replacedText !== text) {
            node.nodeValue = replacedText;
        }
    }

    function runWordReplacementIfEnabled() {
        if (ext && ext.storage && ext.storage.sync) {
            // Use Promise if available (browser), fallback to callback (chrome)
            const getSettings = ext.storage.sync.get(['enableReplacements']);
            if (getSettings && typeof getSettings.then === 'function') {
                getSettings.then((settings) => {
                    if (settings.enableReplacements !== false) {
                        replaceTextInDocument();
                    }
                });
            } else {
                ext.storage.sync.get(['enableReplacements'], (settings) => {
                    if (settings.enableReplacements !== false) {
                        replaceTextInDocument();
                    }
                });
            }
        } else {
            replaceTextInDocument();
        }
    }

    function replaceTextInDocument() {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while (node = walker.nextNode()) {
            replaceBadWords(node);
        }
    }

    function insertImage(targetDiv, imagePaths) {
        const randomIndex = Math.floor(Math.random() * imagePaths.length);
        const img = document.createElement('img');
        img.src = ext.runtime.getURL(imagePaths[randomIndex]);
        img.alt = 'Janet from The Good Place';
        img.style.maxWidth = '300px';
        img.style.display = 'block';
        img.style.margin = '0 auto 12px auto';
        targetDiv.insertBefore(img, targetDiv.firstChild);
        return img;
    }

    function playSoundOnInteraction(element, soundPath) {
        const audio = new Audio(ext.runtime.getURL(soundPath));
        let soundPlayed = false;
        let userClicked = false;

        const playSound = () => {
            audio.play();
            soundPlayed = true;
        };

        // Detect user click anywhere on the page
        document.addEventListener('click', () => {
            userClicked = true;
        }, { once: true });

        // Play sound on click of the element
        element.addEventListener('click', playSound);

        // Play sound on scroll after user has clicked anywhere on the page
        window.addEventListener('scroll', () => {
            if (userClicked && !soundPlayed) {
                playSound();
            }
        }, { once: false });
    }

    function janetGoogle() {
        const getSettings = ext.storage.sync.get(['enableAskJanet', 'enableJanetVoice']);
        const handleSettings = (settings) => {
            const enableAskJanet = settings.enableAskJanet !== false;
            const enableJanetVoice = settings.enableJanetVoice !== false;

            if (enableAskJanet) {
                function waitForTargetDiv() {
                    const targetDiv = document.querySelector('div[data-subtree="msc"]');
                    if (targetDiv) {
                        const janetImages = ['images/Janet1.png', 'images/Janet2.png', 'images/Janet3.png'];
                        const img = insertImage(targetDiv, janetImages);
                        if (enableJanetVoice) {
                            playSoundOnInteraction(img, 'sounds/hi_there.mp3');
                        }
                    } else {
                        retryUntilFound('div[data-subtree="msc"]', (targetDiv) => {
                            const janetImages = ['images/Janet1.png', 'images/Janet2.png', 'images/Janet3.png'];
                            const img = insertImage(targetDiv, janetImages);
                            if (enableJanetVoice) {
                                playSoundOnInteraction(img, 'sounds/hi_there.mp3');
                            }
                        });
                    }
                }

                waitForTargetDiv();
                replaceGoogleLogos();
            }
        };
        if (getSettings && typeof getSettings.then === 'function') {
            getSettings.then(handleSettings);
        } else {
            ext.storage.sync.get(['enableAskJanet', 'enableJanetVoice'], handleSettings);
        }
    }

    function retryUntilFound(selector, callback, maxRetries = 10, intervalMs = 500) {
        let retries = 0;
        const interval = setInterval(() => {
            const element = document.querySelector(selector);
            if (element || retries >= maxRetries) {
                clearInterval(interval);
                if (element) {
                    callback(element);
                }
            }
            retries++;
        }, intervalMs);
    }

    function replaceGoogleLogos() {
        replaceLogo('div.logo a#logo svg', {
            height: '40',
            width: '120',
            viewBox: '0 0 120 40',
            text: { x: 66, y: 34, fontSize: 40, text: 'Janet' },
            subText: { x: 50, y: 11, fontSize: 16, text: 'Ask' }
        });

        replaceLogo('svg[aria-label="Google"][role="img"]', {
            height: '92',
            width: '272',
            viewBox: '0 0 272 92',
            text: { x: 136, y: 70, fontSize: 70, text: 'Janet' },
            subText: { x: 136, y: 30, fontSize: 24, text: 'Ask' }
        });
    }

    function replaceLogo(selector, config) {
        const logo = document.querySelector(selector);
        if (logo) {
            const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const janetColor = isDark ? '#FFD600' : '#6F6ACF';
            const askColor = isDark ? '#F1F1F1' : '#171d68ff';
            const janetSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            janetSvg.setAttribute('aria-hidden', 'true');
            janetSvg.setAttribute('height', config.height);
            janetSvg.setAttribute('width', config.width);
            janetSvg.setAttribute('viewBox', config.viewBox);
            janetSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            janetSvg.setAttribute('role', 'img');
            janetSvg.setAttribute('aria-label', 'Ask Janet');
            janetSvg.innerHTML = `
          <rect width="${config.width}" height="${config.height}" fill="none"></rect>
          <g font-family="Segoe UI, Roboto, Helvetica, Arial, sans-serif" text-anchor="middle">
            <text x="${config.text.x}" y="${config.text.y}" font-size="${config.text.fontSize}" font-weight="700" fill="${janetColor}">${config.text.text}</text>
            <text x="${config.subText.x}" y="${config.subText.y}" font-size="${config.subText.fontSize}" font-weight="600" fill="${askColor}">${config.subText.text}</text>
          </g>
        `;
            logo.replaceWith(janetSvg);
        }
    }

    function setGoogleBackground() {
        const getSettings = ext.storage.sync.get(['enableAskJanet']);
        const handleSettings = (settings) => {
            const enableAskJanet = settings.enableAskJanet !== false;

            if (enableAskJanet && /^([a-zA-Z0-9_-]+\.)*google\.[a-z]+$/.test(window.location.hostname) && window.location.pathname === '/') {
                const backgrounds = ['images/Janet4.png', 'images/BadJanet.png'];
                const randomBackground = backgrounds[Math.floor(Math.random() * backgrounds.length)];
                document.body.style.backgroundImage = `url('${ext.runtime.getURL(randomBackground)}')`;
                document.body.style.backgroundRepeat = 'no-repeat';
                document.body.style.backgroundPosition = 'right top';
                document.body.style.backgroundSize = 'auto 100%';
            
                replaceGoogleSearchButton();
            }
        };
        if (getSettings && typeof getSettings.then === 'function') {
            getSettings.then(handleSettings);
        } else {
            ext.storage.sync.get(['enableAskJanet'], handleSettings);
        }
    }

    function replaceGoogleSearchButton() {
        const searchButtons = document.querySelectorAll('input[name="btnK"][role="button"]');
        searchButtons.forEach((button) => {
            button.value = 'Ask Janet';
        });
    }

    function init() {
        runWordReplacementIfEnabled();
        janetGoogle();
        setGoogleBackground();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
