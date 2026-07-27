/*==================================================
                PORTFOLIO SCRIPT
        Muhammad Shoaib Raza Portfolio
==================================================*/

"use strict";

/*==================================================
            DOM READY
==================================================*/

document.addEventListener("DOMContentLoaded", () => {

    initializePortfolio();

});

/*==================================================
            INITIALIZE
==================================================*/

function initializePortfolio() {

    preloader();

    stickyHeader();

    mobileMenu();

    smoothScroll();

    activeNavigation();

}

/*==================================================
            PRELOADER
==================================================*/

function preloader() {

    const loader = document.getElementById("preloader");

    if (!loader) return;

    window.addEventListener("load", () => {

        loader.style.opacity = "0";

        loader.style.visibility = "hidden";

        setTimeout(() => {

            loader.remove();

        }, 600);

    });

}

/*==================================================
            STICKY HEADER
==================================================*/

function stickyHeader() {

    const header = document.querySelector(".header");

    if (!header) return;

    window.addEventListener("scroll", () => {

        if (window.scrollY > 80) {

            header.classList.add("sticky");

        } else {

            header.classList.remove("sticky");

        }

    });

}

/*==================================================
            MOBILE MENU
==================================================*/

function mobileMenu() {

    const menuBtn = document.getElementById("menu-btn");

    const navbar = document.querySelector(".navbar");

    if (!menuBtn || !navbar) return;

    menuBtn.addEventListener("click", () => {

        navbar.classList.toggle("active");

        menuBtn.classList.toggle("fa-times");

    });

    const navLinks = navbar.querySelectorAll("a");

    navLinks.forEach(link => {

        link.addEventListener("click", () => {

            navbar.classList.remove("active");

            menuBtn.classList.remove("fa-times");

        });

    });

}

/*==================================================
            SMOOTH SCROLL
==================================================*/

function smoothScroll() {

    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {

        link.addEventListener("click", function (e) {

            const targetID = this.getAttribute("href");

            if (targetID === "#") return;

            const target = document.querySelector(targetID);

            if (!target) return;

            e.preventDefault();

            window.scrollTo({

                top: target.offsetTop - 80,

                behavior: "smooth"

            });

        });

    });

}/*==================================================
            DARK / LIGHT MODE
==================================================*/

function darkMode() {

    const toggle = document.getElementById("theme-toggle");

    if (!toggle) return;

    // Load saved theme
    if (localStorage.getItem("theme") === "dark") {

        document.body.classList.add("dark");

        toggle.innerHTML = '<i class="fas fa-sun"></i>';

    } else {

        toggle.innerHTML = '<i class="fas fa-moon"></i>';

    }

    toggle.addEventListener("click", () => {

        document.body.classList.toggle("dark");

        if (document.body.classList.contains("dark")) {

            localStorage.setItem("theme", "dark");

            toggle.innerHTML = '<i class="fas fa-sun"></i>';

        } else {

            localStorage.setItem("theme", "light");

            toggle.innerHTML = '<i class="fas fa-moon"></i>';

        }

    });

}

/*==================================================
            SCROLL PROGRESS BAR
==================================================*/

function progressBar() {

    const progress = document.getElementById("progress-bar");

    if (!progress) return;

    window.addEventListener("scroll", () => {

        const scrollTop = document.documentElement.scrollTop;

        const height =
            document.documentElement.scrollHeight -
            document.documentElement.clientHeight;

        const percent = (scrollTop / height) * 100;

        progress.style.width = percent + "%";

    });

}

/*==================================================
            SCROLL TO TOP BUTTON
==================================================*/

function scrollTopButton() {

    const btn = document.getElementById("scrollTop");

    if (!btn) return;

    window.addEventListener("scroll", () => {

        if (window.scrollY > 400) {

            btn.style.opacity = "1";

            btn.style.visibility = "visible";

        } else {

            btn.style.opacity = "0";

            btn.style.visibility = "hidden";

        }

    });

    btn.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}

const text = [
    "Full Stack Developer",
    "PHP & MySQL Developer",
    "Web Application Designer"
];

let index = 0;
let charIndex = 0;
let currentText = "";
let isDeleting = false;

const typingElement = document.getElementById("typing-text");

function typeEffect() {

    currentText = text[index];

    if (!isDeleting) {
        typingElement.textContent = currentText.substring(0, charIndex++);
        
        if (charIndex > currentText.length) {
            isDeleting = true;
            setTimeout(typeEffect, 1500);
            return;
        }

    } else {
        typingElement.textContent = currentText.substring(0, charIndex--);

        if (charIndex < 0) {
            isDeleting = false;
            index++;

            if (index >= text.length) {
                index = 0;
            }
        }
    }

    setTimeout(typeEffect, isDeleting ? 50 : 100);
}

typeEffect();
/*==================================================
        HEADER BACKGROUND EFFECT
==================================================*/

function headerEffects() {

    const header = document.querySelector(".header");

    if (!header) return;

    window.addEventListener("scroll", () => {

        if (window.scrollY > 100) {

            header.style.backdropFilter = "blur(18px)";

            header.style.background = "rgba(248,246,242,.95)";

        } else {

            header.style.backdropFilter = "blur(10px)";

            header.style.background = "rgba(248,246,242,.90)";

        }

    });

}

/*==================================================
        INITIALIZE PART 2
==================================================*/

darkMode();

progressBar();

scrollTopButton();

headerEffects();
/*==================================================
            SKILL BAR ANIMATION
==================================================*/

function animateSkills() {

    const skills = document.querySelectorAll(".progress-bar");

    if (!skills.length) return;

    const observer = new IntersectionObserver((entries, observer) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                const bar = entry.target;

                const width = bar.dataset.width;

                if (width) {

                    bar.style.width = width;

                }

                observer.unobserve(bar);

            }

        });

    }, {

        threshold: 0.5

    });

    skills.forEach(skill => {

        skill.style.width = "0";

        observer.observe(skill);

    });

}

/*==================================================
            COUNTER ANIMATION
==================================================*/

function animateCounters() {

    const counters = document.querySelectorAll(".counter");

    if (!counters.length) return;

    const observer = new IntersectionObserver((entries, observer) => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            const counter = entry.target;

            const target = parseInt(counter.dataset.target);

            const speed = 40;

            let count = 0;

            const increment = Math.ceil(target / 80);

            const updateCounter = () => {

                count += increment;

                if (count >= target) {

                    counter.innerText = target;

                    observer.unobserve(counter);

                    return;

                }

                counter.innerText = count;

                setTimeout(updateCounter, speed);

            };

            updateCounter();

        });

    }, {

        threshold: 0.6

    });

    counters.forEach(counter => {

        counter.innerText = "0";

        observer.observe(counter);

    });

}

/*==================================================
            SCROLL REVEAL
==================================================*/

function revealAnimations() {

    if (typeof ScrollReveal === "undefined") return;

    const sr = ScrollReveal({

        distance: "70px",

        duration: 1200,

        delay: 150,

        easing: "ease",

        reset: false

    });

    sr.reveal(".hero-content", {

        origin: "left"

    });

    sr.reveal(".hero-image", {

        origin: "right"

    });

    sr.reveal(".section-title", {

        origin: "top"

    });

    sr.reveal(".service-card", {

        interval: 120,

        origin: "bottom"

    });

    sr.reveal(".skill", {

        interval: 100,

        origin: "left"

    });

    sr.reveal(".tech-card", {

        interval: 100,

        origin: "bottom"

    });

    sr.reveal(".timeline-item", {

        interval: 150,

        origin: "left"

    });

    sr.reveal(".project-card", {

        interval: 150,

        origin: "bottom"

    });

    sr.reveal(".certificate-card", {

        interval: 100,

        origin: "bottom"

    });

    sr.reveal(".contact-card", {

        interval: 100,

        origin: "bottom"

    });

    sr.reveal(".footer-column", {

        interval: 120,

        origin: "bottom"

    });

}

/*==================================================
        GENERIC FADE-IN ANIMATION
==================================================*/

function observeElements() {

    const elements = document.querySelectorAll(

        ".about-wrapper, .journey-wrapper, .achievement-card, .roadmap-step"

    );

    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("show");

            }

        });

    }, {

        threshold: 0.25

    });

    elements.forEach(el => {

        el.classList.add("hidden");

        observer.observe(el);

    });

}

/*==================================================
            INITIALIZE PART 3
==================================================*/

animateSkills();

animateCounters();

revealAnimations();

observeElements();
/*==================================================
                PORTFOLIO FILTER
==================================================*/

function portfolioFilter() {

    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    if (!filterButtons.length || !projectCards.length) return;

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(btn => btn.classList.remove("active"));

            button.classList.add("active");

            const filter = button.dataset.filter;

            projectCards.forEach(card => {

                if (filter === "all") {

                    card.style.display = "block";

                    setTimeout(() => {

                        card.style.opacity = "1";
                        card.style.transform = "scale(1)";

                    }, 100);

                    return;

                }

                if (card.classList.contains(filter)) {

                    card.style.display = "block";

                    setTimeout(() => {

                        card.style.opacity = "1";
                        card.style.transform = "scale(1)";

                    }, 100);

                } else {

                    card.style.opacity = "0";
                    card.style.transform = "scale(.9)";

                    setTimeout(() => {

                        card.style.display = "none";

                    }, 250);

                }

            });

        });

    });

}

/*==================================================
            CONTACT FORM (WHATSAPP)
==================================================*/

function contactForm() {

    const form = document.getElementById("contactForm");

    if (!form) return;

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const name = form.querySelector('input[name="name"]');
        const email = form.querySelector('input[name="email"]');
        const subject = form.querySelector('input[name="subject"]');
        const message = form.querySelector('textarea[name="message"]');

        /*==============================
                VALIDATION
        ==============================*/

        if (name.value.trim() === "") {

            showToast("Please enter your full name.", "error");
            name.focus();
            return;

        }

        if (email.value.trim() === "") {

            showToast("Please enter your email address.", "error");
            email.focus();
            return;

        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.value.trim())) {

            showToast("Please enter a valid email address.", "error");
            email.focus();
            return;

        }

        if (subject.value.trim() === "") {

            showToast("Please enter the subject.", "error");
            subject.focus();
            return;

        }

        if (message.value.trim().length < 10) {

            showToast("Please write a message with at least 10 characters.", "error");
            message.focus();
            return;

        }

        /*==============================
            YOUR WHATSAPP NUMBER
        ==============================*/

        const phone = "923271722362";

        /*==============================
            WHATSAPP MESSAGE
        ==============================*/

        const whatsappMessage =
` Hello Muhammad Shoaib Raza,

I hope you are doing well.

I visited your portfolio website and would like to get in touch with you.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

 Full Name
${name.value}

 Email Address
${email.value}

 Subject
${subject.value}

Message

${message.value}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━

This message has been sent through your personal portfolio website.

I would like to discuss:

Job Opportunity

 Internship

 Collaboration

Web Development Project

 Software Development

I look forward to hearing from you.

Thank you for your time.

Best Regards`;

        const whatsappURL =
            `https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage)}`;

        showToast("Opening WhatsApp...", "success");

        setTimeout(() => {

            window.location.href = whatsappURL;

            form.reset();

        }, 700);

    });

}
/*==================================================
            NEWSLETTER
==================================================*/

function newsletterForm(){

    const form=document.querySelector(".newsletter-form");

    if(!form) return;

    form.addEventListener("submit",function(e){

        e.preventDefault();

        const email=form.querySelector("input");

        const pattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(email.value.trim()===""){

            showToast("Enter your email.","error");

            return;

        }

        if(!pattern.test(email.value)){

            showToast("Invalid email.","error");

            return;

        }

        showToast("Subscribed Successfully!","success");

        form.reset();

    });

}

/*==================================================
                TOAST MESSAGE
==================================================*/

function showToast(message,type="success"){

    const oldToast=document.querySelector(".toast");

    if(oldToast){

        oldToast.remove();

    }

    const toast=document.createElement("div");

    toast.className=`toast ${type}`;

    toast.innerHTML=message;

    document.body.appendChild(toast);

    setTimeout(()=>{

        toast.classList.add("show");

    },100);

    setTimeout(()=>{

        toast.classList.remove("show");

        setTimeout(()=>{

            toast.remove();

        },300);

    },3000);

}

/*==================================================
            BUTTON RIPPLE EFFECT
==================================================*/

function buttonEffects(){

    const buttons=document.querySelectorAll(".btn");

    buttons.forEach(button=>{

        button.addEventListener("click",function(e){

            const circle=document.createElement("span");

            const diameter=Math.max(this.clientWidth,this.clientHeight);

            circle.style.width=diameter+"px";

            circle.style.height=diameter+"px";

            circle.classList.add("ripple");

            const rect=this.getBoundingClientRect();

            circle.style.left=e.clientX-rect.left-diameter/2+"px";

            circle.style.top=e.clientY-rect.top-diameter/2+"px";

            const ripple=this.querySelector(".ripple");

            if(ripple){

                ripple.remove();

            }

            this.appendChild(circle);

        });

    });

}

/*==================================================
                INITIALIZE
==================================================*/

portfolioFilter();

contactForm();

newsletterForm();

buttonEffects();

/*==================================================
        PART 5 - FINAL ENHANCEMENTS
==================================================*/

/*==================================================
            WHATSAPP FLOAT ANIMATION
==================================================*/

function whatsappFloat() {

    const button = document.querySelector(".whatsapp-float");

    if (!button) return;

    setInterval(() => {

        button.classList.add("pulse");

        setTimeout(() => {

            button.classList.remove("pulse");

        }, 1200);

    }, 4000);

}

/*==================================================
            AUTO DARK MODE
==================================================*/

function autoDarkMode() {

    if (localStorage.getItem("theme")) return;

    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {

        document.body.classList.add("dark");

        const toggle = document.getElementById("theme-toggle");

        if (toggle) {

            toggle.innerHTML = '<i class="fas fa-sun"></i>';

        }

    }

}

/*==================================================
            LAZY IMAGE LOADING
==================================================*/

function lazyImages() {

    const images = document.querySelectorAll("img[data-src]");

    if (!images.length) return;

    const observer = new IntersectionObserver((entries, obs) => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            const img = entry.target;

            img.src = img.dataset.src;

            img.removeAttribute("data-src");

            obs.unobserve(img);

        });

    }, {

        rootMargin: "100px"

    });

    images.forEach(img => observer.observe(img));

}

/*==================================================
            SCROLL ANIMATION
==================================================*/

function animateOnScroll() {

    const items = document.querySelectorAll(

        ".service-card,.project-card,.certificate-card,.contact-card,.achievement-card"

    );

    if (!items.length) return;

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("fade-in");

            }

        });

    }, {

        threshold: 0.2

    });

    items.forEach(item => {

        observer.observe(item);

    });

}

/*==================================================
            KEYBOARD SHORTCUTS
==================================================*/

function shortcuts() {

    document.addEventListener("keydown", (e) => {

        // Alt + H
        if (e.altKey && e.key.toLowerCase() === "h") {

            window.scrollTo({

                top: 0,

                behavior: "smooth"

            });

        }

        // Alt + C

        if (e.altKey && e.key.toLowerCase() === "c") {

            const contact = document.querySelector("#contact");

            if (contact) {

                contact.scrollIntoView({

                    behavior: "smooth"

                });

            }

        }

    });

}

/*==================================================
            CURRENT YEAR
==================================================*/

function updateYear() {

    const year = document.querySelector(".current-year");

    if (year) {

        year.textContent = new Date().getFullYear();

    }

}

/*==================================================
            DEBOUNCE
==================================================*/

function debounce(func, delay) {

    let timer;

    return function () {

        clearTimeout(timer);

        timer = setTimeout(() => {

            func.apply(this, arguments);

        }, delay);

    };

}

/*==================================================
            WINDOW RESIZE
==================================================*/

window.addEventListener(

    "resize",

    debounce(() => {

        console.log("Responsive layout updated.");

    }, 300)

);

/*==================================================
            IMAGE FALLBACK
==================================================*/

function imageFallback() {

    document.querySelectorAll("img").forEach(img => {

        img.onerror = function () {

            this.src = "images/no-image.png";

        };

    });

}

/*==================================================
            CONSOLE MESSAGE
==================================================*/

console.log("%cPortfolio Loaded Successfully 🚀",

"color:#0b8b8c;font-size:18px;font-weight:bold;");

console.log("%cDeveloped by Muhammad Shoaib Raza",

"color:#555;font-size:14px;");

/*==================================================
            INITIALIZE PART 5
==================================================*/

whatsappFloat();

autoDarkMode();

lazyImages();

animateOnScroll();

shortcuts();

updateYear();

imageFallback();


/*==================================================
            ACTIVE NAVIGATION
==================================================*/

function activeNavigation() {

    const sections = document.querySelectorAll("section[id]");

    const navLinks = document.querySelectorAll(".navbar a");

    if (!sections.length || !navLinks.length) return;

    window.addEventListener("scroll", () => {

        const scrollY = window.pageYOffset;

        sections.forEach(section => {

            const top = section.offsetTop - 120;

            const height = section.offsetHeight;

            const id = section.getAttribute("id");

            if (scrollY >= top && scrollY < top + height) {

                navLinks.forEach(link => {

                    link.classList.remove("active");

                });

                const activeLink = document.querySelector(
                    `.navbar a[href="#${id}"]`
                );

                if (activeLink) {

                    activeLink.classList.add("active");

                }

            }

        });

    });

}
