(function () {
    'use strict';

    const revealElements = document.querySelectorAll('.reveal');
    const projectsContainer = document.querySelector('.projects');
    const projectCards = document.querySelectorAll('.project');
    const credentialsContainer = document.querySelector('.credentials');
    const credentialRows = document.querySelectorAll('.credential');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let revealObserver = null;

    if ('IntersectionObserver' in window && !reduceMotion) {
        revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -40px 0px'
        });
    }

    const readyProjectCards = new WeakSet();

    function setupProjectCard(card) {
        if (readyProjectCards.has(card)) return;
        readyProjectCards.add(card);

        const cards = projectsContainer ? Array.from(projectsContainer.querySelectorAll('.project')) : [];
        const index = Math.max(0, cards.indexOf(card));
        card.style.setProperty('--delay', (index * 90) + 'ms');

        if (revealObserver) {
            revealObserver.observe(card);
        } else {
            card.classList.add('visible');
        }
    }

    if (reduceMotion || !revealObserver) {
        revealElements.forEach(function (element) {
            element.classList.add('visible');
        });
    } else {
        revealElements.forEach(function (element, index) {
            if (!element.classList.contains('project') && !element.style.getPropertyValue('--delay')) {
                element.style.setProperty('--delay', ((index % 4) * 90) + 'ms');
            }
            revealObserver.observe(element);
        });
    }

    projectCards.forEach(setupProjectCard);

    const readyCredentialRows = new WeakSet();

    function setupCredentialRow(row) {
        if (readyCredentialRows.has(row)) return;
        readyCredentialRows.add(row);

        const rows = credentialsContainer ? Array.from(credentialsContainer.querySelectorAll('.credential')) : [];
        const index = Math.max(0, rows.indexOf(row));
        row.style.setProperty('--delay', (index * 90) + 'ms');

        if (revealObserver) {
            revealObserver.observe(row);
        } else {
            row.classList.add('visible');
        }
    }

    credentialRows.forEach(setupCredentialRow);

    if (credentialsContainer && 'MutationObserver' in window) {
        const credentialObserver = new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                mutation.addedNodes.forEach(function (node) {
                    if (!(node instanceof Element)) return;

                    if (node.matches('.credential')) {
                        setupCredentialRow(node);
                    }
                    node.querySelectorAll('.credential').forEach(setupCredentialRow);
                });
            });
        });

        credentialObserver.observe(credentialsContainer, {
            childList: true,
            subtree: true
        });
    }

    if (projectsContainer && 'MutationObserver' in window) {
        const projectObserver = new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                mutation.addedNodes.forEach(function (node) {
                    if (!(node instanceof Element)) return;

                    if (node.matches('.project')) {
                        setupProjectCard(node);
                    }
                    node.querySelectorAll('.project').forEach(setupProjectCard);
                });
            });
        });

        projectObserver.observe(projectsContainer, {
            childList: true,
            subtree: true
        });
    }

    const tiltFrames = new WeakMap();

    function resetProjectTilt(card) {
        const frame = tiltFrames.get(card);
        if (frame) {
            window.cancelAnimationFrame(frame);
            tiltFrames.delete(card);
        }

        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
    }

    if (projectsContainer && canHover && !reduceMotion) {
        projectsContainer.addEventListener('pointermove', function (event) {
            const card = event.target.closest('.project');
            if (!card || !projectsContainer.contains(card) || !card.classList.contains('visible')) return;

            const clientX = event.clientX;
            const clientY = event.clientY;
            const previousFrame = tiltFrames.get(card);
            if (previousFrame) window.cancelAnimationFrame(previousFrame);

            const frame = window.requestAnimationFrame(function () {
                const rect = card.getBoundingClientRect();
                const x = (clientX - rect.left) / rect.width;
                const y = (clientY - rect.top) / rect.height;

                card.style.setProperty('--tilt-x', ((0.5 - y) * 5).toFixed(3) + 'deg');
                card.style.setProperty('--tilt-y', ((x - 0.5) * 5).toFixed(3) + 'deg');
                tiltFrames.delete(card);
            });

            tiltFrames.set(card, frame);
        });

        projectsContainer.addEventListener('pointerout', function (event) {
            const card = event.target.closest('.project');
            if (!card) return;
            if (event.relatedTarget && card.contains(event.relatedTarget)) return;
            resetProjectTilt(card);
        });

        projectsContainer.addEventListener('pointerleave', function () {
            projectsContainer.querySelectorAll('.project').forEach(resetProjectTilt);
        });

        projectsContainer.addEventListener('pointercancel', function () {
            projectsContainer.querySelectorAll('.project').forEach(resetProjectTilt);
        });
    }

    const nameLayout = document.getElementById('nameLayout');

    if (nameLayout) {
        const letters = nameLayout.querySelectorAll('.letter[data-name]');
        const translation = document.getElementById('translation');
        const translationLanguage = document.getElementById('translationLanguage');
        let activeLetter = null;
        let resetTimer;

        function showTranslation(letter) {
            window.clearTimeout(resetTimer);

            if (activeLetter === letter && nameLayout.classList.contains('show-translation')) {
                return;
            }

            activeLetter = letter;

            letters.forEach(function (item) {
                item.classList.remove('active');
            });
            letter.classList.add('active');

            if (translation.textContent !== letter.dataset.name) {
                translation.textContent = letter.dataset.name;
            }
            if (translationLanguage.textContent !== letter.dataset.language) {
                translationLanguage.textContent = letter.dataset.language;
            }

            nameLayout.classList.add('show-translation');
        }

        function resetTranslation() {
            window.clearTimeout(resetTimer);

            resetTimer = window.setTimeout(function () {
                nameLayout.classList.remove('show-translation');
                letters.forEach(function (item) {
                    item.classList.remove('active');
                });
                activeLetter = null;
            }, 120);
        }

        letters.forEach(function (letter) {
            letter.addEventListener('mouseenter', function () {
                showTranslation(letter);
            });
            letter.addEventListener('focus', function () {
                showTranslation(letter);
            });
            letter.addEventListener('click', function () {
                showTranslation(letter);
            });
        });

        nameLayout.addEventListener('mouseleave', resetTranslation);

        nameLayout.addEventListener('focusout', function (event) {
            if (!nameLayout.contains(event.relatedTarget)) {
                resetTranslation();
            }
        });

        document.addEventListener('pointerdown', function (event) {
            if (!nameLayout.contains(event.target)) {
                resetTranslation();
            }
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (event) {
            const targetId = link.getAttribute('href');
            if (!targetId || targetId === '#') return;

            const target = document.querySelector(targetId);
            if (!target) return;

            event.preventDefault();
            target.scrollIntoView({
                behavior: reduceMotion ? 'auto' : 'smooth',
                block: 'start'
            });
        });
    });

    const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
    const sections = document.querySelectorAll('main section[id]');

    if ('IntersectionObserver' in window && navLinks.length && sections.length) {
        const navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;

                navLinks.forEach(function (link) {
                    const isCurrent = link.getAttribute('href') === '#' + entry.target.id;
                    link.classList.toggle('is-active', isCurrent);
                    if (isCurrent) {
                        link.setAttribute('aria-current', 'location');
                    } else {
                        link.removeAttribute('aria-current');
                    }
                });
            });
        }, {
            rootMargin: '-35% 0px -60% 0px',
            threshold: 0
        });

        sections.forEach(function (section) {
            navObserver.observe(section);
        });
    }
})();