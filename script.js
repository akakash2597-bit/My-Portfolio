// ==========================================
// 1. Mobile Navigation Toggle
// ==========================================
const mobileToggle = document.getElementById('mobile-toggle');
const navLinks = document.getElementById('nav-links');

if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('active');
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

// ==========================================
// 2. Theme Switcher & Persistence
// ==========================================
const THEME_STORAGE_KEY = 'akash-portfolio-theme';

function toggleThemeMenu() {
    const menu = document.getElementById('themeMenu');
    if (menu) {
        menu.classList.toggle('active');
    }
}

function setTheme(themeName, persist = true) {
    document.body.classList.remove('theme-purple', 'theme-emerald');
    if (themeName && themeName !== 'default') {
        document.body.classList.add('theme-' + themeName);
    }

    if (persist) {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, themeName);
        } catch (_) {
            // Ignore storage errors in restricted environments
        }
    }

    const menu = document.getElementById('themeMenu');
    if (menu) {
        menu.classList.remove('active');
    }
}

// Restore saved theme on load
(function restoreSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme) {
            setTheme(savedTheme, false);
        }
    } catch (_) {
        // Ignore storage errors
    }
})();

// ==========================================
// 3. Toast Notification Helper
// ==========================================
let toastTimer = null;

function showToast(message) {
    const toast = document.getElementById('toastNotification');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2600);
}

// ==========================================
// 4. Copy Email Buttons
// ==========================================
document.querySelectorAll('[data-email]').forEach(btn => {
    btn.addEventListener('click', async () => {
        const email = btn.getAttribute('data-email');
        if (!email) return;

        try {
            await navigator.clipboard.writeText(email);
            showToast('Copied email: ' + email);
        } catch (_) {
            showToast('Email: ' + email);
        }
    });
});

// ==========================================
// 5. Scroll Progress, Back-to-Top & Active Nav
// ==========================================
const scrollProgressBar = document.getElementById('scrollProgressBar');
const siteHeader = document.getElementById('site-header');
const backToTopBtn = document.getElementById('backToTopBtn');

function handleScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

    if (scrollProgressBar && docHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        scrollProgressBar.style.width = progress + '%';
    }

    if (siteHeader) {
        siteHeader.classList.toggle('scrolled', scrollTop > 20);
    }

    if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', scrollTop > 450);
    }
}

window.addEventListener('scroll', handleScrollUI, { passive: true });
handleScrollUI();

if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Highlight active section in navbar
const trackedSections = document.querySelectorAll('main section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

if ('IntersectionObserver' in window && trackedSections.length > 0 && navAnchors.length > 0) {
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const currentId = entry.target.getAttribute('id');
            navAnchors.forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px' });

    trackedSections.forEach(sec => navObserver.observe(sec));
}

// Scroll Reveal Animations
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    revealElements.forEach(el => revealObserver.observe(el));
} else {
    revealElements.forEach(el => el.classList.add('is-visible'));
}

// ==========================================
// 6. Project Category Filter & Keyword Search
// ==========================================
const filterTabs = document.querySelectorAll('.filter-tab');
const projectCategories = document.querySelectorAll('.project-category');
const projectSearchInput = document.getElementById('projectSearchInput');
const noProjectsMessage = document.getElementById('noProjectsMessage');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');

let activeCategory = 'all';

function applyProjectFilters() {
    const query = projectSearchInput ? projectSearchInput.value.trim().toLowerCase() : '';
    let totalVisibleCards = 0;

    projectCategories.forEach(category => {
        const categoryType = category.getAttribute('data-category');
        const categoryMatches = activeCategory === 'all' || categoryType === activeCategory;
        const cards = category.querySelectorAll('.project-card');
        let visibleInCategory = 0;

        cards.forEach(card => {
            const cardText = card.innerText.toLowerCase();
            const matchesSearch = query === '' || cardText.includes(query);
            const showCard = categoryMatches && matchesSearch;

            card.classList.toggle('hidden', !showCard);
            if (showCard) {
                visibleInCategory++;
                totalVisibleCards++;
            }
        });

        category.classList.toggle('hidden', visibleInCategory === 0);
    });

    if (noProjectsMessage) {
        noProjectsMessage.classList.toggle('hidden', totalVisibleCards > 0);
    }
}

filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        filterTabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        activeCategory = tab.getAttribute('data-category') || 'all';
        applyProjectFilters();
    });
});

if (projectSearchInput) {
    projectSearchInput.addEventListener('input', applyProjectFilters);
}

if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
        activeCategory = 'all';
        if (projectSearchInput) projectSearchInput.value = '';
        filterTabs.forEach(t => {
            const isAll = t.getAttribute('data-category') === 'all';
            t.classList.toggle('active', isAll);
            t.setAttribute('aria-selected', String(isAll));
        });
        applyProjectFilters();
    });
}

// ==========================================
// 7. Project Case Brief Modal
// ==========================================
const PROJECT_BRIEFS = {
    'walmart-bi': {
        category: 'Data Analysis · SQL + Power BI',
        title: 'Walmart Sales Analysis — SQL + Power BI',
        objective: 'Analyze multi-branch Walmart retail sales transactions to evaluate revenue performance, profit margins, and how discounting behavior affects overall profitability.',
        approach: 'Structured relational queries in MySQL to aggregate branch, category, and payment metrics, then connected the processed data model to an interactive Power BI dashboard.',
        takeaways: [
            'Combined SQL data extraction with visual KPI cards and slicers in Power BI.',
            'Tracked total sales, profit trends, and discount performance across store segments.',
            'Packaged SQL scripts, dataset, and PBIX dashboard cleanly in GitHub for reproducibility.'
        ],
        tags: ['MySQL', 'SQL', 'Power BI', 'Business Intelligence'],
        repo: 'https://github.com/akakash2597-bit/Walmart-Sales-Analysis'
    },
    'telecom-churn': {
        category: 'Data Analysis · Python EDA',
        title: 'Telecom Customer Churn Analysis',
        objective: 'Identify the primary behavioral, billing, and contract factors driving telecom subscriber attrition so retention teams can focus on high-risk segments.',
        approach: 'Built a clean exploratory pipeline in Python using Pandas, Matplotlib, and Seaborn on the Telco Customer Churn dataset to compare churn rates across contract types, payment methods, and services.',
        takeaways: [
            'Isolated high-risk customer cohorts, including short-term contract holders and electronic check users.',
            'Visualized demographic and billing drivers of churn for clear stakeholder communication.',
            'Served as the analytical foundation for the follow-up XGBoost ML Prediction Pipeline.'
        ],
        tags: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'Jupyter'],
        repo: 'https://github.com/akakash2597-bit/Customer_churn_Analysis'
    },
    'walmart-python': {
        category: 'Data Analysis · Python & Pandas',
        title: 'Walmart Sales Analysis (Python & Pandas)',
        objective: 'Uncover seasonal retail sales patterns, customer purchasing behavior, and regional profitability differences across products, categories, cities, and states.',
        approach: 'Performed data cleaning, summary aggregations, and multi-variable exploratory analysis in Jupyter Notebook using Pandas, exporting structured summary outputs for reporting.',
        takeaways: [
            'Evaluated top-performing and most profitable product categories.',
            'Mapped sales trends across cities and states to highlight geographic performance gaps.',
            'Documented repeatable workflow with requirements.txt and summary CSV deliverables.'
        ],
        tags: ['Python', 'Pandas', 'Jupyter', 'EDA'],
        repo: 'https://github.com/akakash2597-bit/Walmart_sales_Analysis'
    },
    'healthcare': {
        category: 'Data Analysis · Healthcare EDA',
        title: 'Healthcare Data Analysis',
        objective: 'Evaluate patient admission records to uncover trends across chronic disease prevalence, hospital length of stay, billing charges, and insurance providers.',
        approach: 'Cleaned and analyzed structured healthcare records in Python with Pandas, Matplotlib, and Seaborn to examine relationships between medical conditions, admission types, and financial burden.',
        takeaways: [
            'Highlighted key patterns in hospital admissions and chronic condition distribution.',
            'Examined billing and insurance coverage variations across patient groups.',
            'Surfaced primary care gaps tied to emergency utilization and financial risk.'
        ],
        tags: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'Jupyter'],
        repo: 'https://github.com/akakash2597-bit/Healthcare_Data_Analysis'
    },
    'netflix': {
        category: 'Data Analysis · Media Catalog EDA',
        title: 'Netflix Movies & TV Shows Analysis',
        objective: 'Explore Netflix\'s global content catalog to understand growth trajectories, content mix (Movies vs. TV Shows), regional production, and audience maturity ratings.',
        approach: 'Handled missing catalog fields and parsed release/addition dates in Pandas, followed by visual distribution and trend analysis across genres, countries, and ratings.',
        takeaways: [
            'Cleaned missing metadata and standardized date formats prior to analysis.',
            'Compared movie vs. TV series expansion across release years and ratings.',
            'Translated catalog charts into strategic observations on content mix.'
        ],
        tags: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'EDA'],
        repo: 'https://github.com/akakash2597-bit/Netflix-Movies-Analysis'
    },
    'amazon': {
        category: 'Data Analysis · E-Commerce EDA',
        title: 'Amazon Sales Data Analysis',
        objective: 'Inspect and clean raw e-commerce sales data to evaluate product sales performance, customer rating behavior, and pricing/discount patterns.',
        approach: 'Built structured preprocessing steps in Python and Pandas to normalize pricing/rating fields and remove inconsistencies before generating visual EDA insights.',
        takeaways: [
            'Focused heavily on data cleaning and preprocessing to ensure trustworthy metrics.',
            'Analyzed pricing tiers, discounts, and customer rating patterns across categories.',
            'Delivered clear visual summaries connecting product attributes to revenue drivers.'
        ],
        tags: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'Data Cleaning'],
        repo: 'https://github.com/akakash2597-bit/Amazon-Data-Analysis'
    },
    'uber': {
        category: 'Data Analysis · Mobility & Operations',
        title: 'Uber Trip History Analysis',
        objective: 'Analyze Uber trip history records to uncover peak demand hours, common trip purposes, travel distances, and operational ride patterns.',
        approach: 'Cleaned timestamp and route fields in Python and SQL, analyzing temporal distributions, trip categories, and distance trends with Seaborn and Matplotlib.',
        takeaways: [
            'Identified peak trip hours and high-frequency ride categories.',
            'Analyzed distance distributions and recurring route patterns.',
            'Formulated operational recommendations based on observed demand behavior.'
        ],
        tags: ['Python', 'Pandas', 'SQL', 'Matplotlib', 'Seaborn'],
        repo: 'https://github.com/akakash2597-bit/Uber_Data_Analysis'
    },
    'churn-ml': {
        category: 'Machine Learning · Deployed App',
        title: 'Customer Churn Prediction — ML Pipeline',
        objective: 'Move beyond static churn reports to a real-time predictive tool that estimates individual customer churn risk and explains why.',
        approach: 'Trained an XGBoost classifier using Scikit-learn on the Telco Customer Churn schema, then deployed an interactive interface providing live predictions and feature-importance explanations.',
        takeaways: [
            'Bridges exploratory analytics and live predictive decision support.',
            'Outputs per-customer churn probability alongside top contributing features.',
            'Publicly accessible via GitHub Pages demo and documented repository.'
        ],
        tags: ['Python', 'XGBoost', 'Scikit-learn', 'Streamlit'],
        repo: 'https://github.com/akakash2597-bit/Customer-Churn-ML-Pipeline',
        demo: 'https://akakash2597-bit.github.io/Customer-Churn-ML-Pipeline/'
    },
    'rag-qa': {
        category: 'Machine Learning · RAG & Vector Search',
        title: 'Gemini RAG Document Q&A',
        objective: 'Enable fast, accurate question-answering over uploaded PDF documents while keeping responses grounded in verifiable source excerpts.',
        approach: 'Built an extraction and text-chunking pipeline integrated with ChromaDB vector retrieval, LangChain orchestration, and the Gemini API to synthesize answers alongside retrieved snippets.',
        takeaways: [
            'Extracts, chunks, and indexes PDF content into a local vector store (ChromaDB).',
            'Returns answers grounded in exact retrieved snippets for easy human verification.',
            'Includes both full source repository and interactive web demo.'
        ],
        tags: ['Python', 'Gemini API', 'LangChain', 'ChromaDB', 'Streamlit'],
        repo: 'https://github.com/akakash2597-bit/Local-PDF-RAG-Assistant',
        demo: 'https://akakash2597-bit.github.io/Local-PDF-RAG-Assistant/'
    },
    'pro-prompt': {
        category: 'Generative AI · Prompt Engineering',
        title: 'Pro Prompt AI',
        objective: 'Help users turn vague or rough ideas into structured, high-performing prompt blueprints for text and image AI models without storing user data.',
        approach: 'Designed multi-tier prompt engineering templates and integrated Gemini API generation inside a clean, privacy-conscious web workbench.',
        takeaways: [
            'Transforms unstructured inputs into clear role, context, constraint, and output specifications.',
            'Supports both LLM instruction blueprints and image-generation prompt refinement.',
            'Designed with zero data storage and deployed live on GitHub Pages.'
        ],
        tags: ['Python', 'Gemini API', 'HTML', 'Prompt Engineering'],
        repo: 'https://github.com/akakash2597-bit/Pro_Prompt_AI',
        demo: 'https://akakash2597-bit.github.io/Pro_Prompt_AI/'
    }
};

function openProjectBrief(projectId) {
    const data = PROJECT_BRIEFS[projectId];
    const modal = document.getElementById('projectBriefModal');
    if (!data || !modal) return;

    document.getElementById('briefModalBadge').textContent = data.category;
    document.getElementById('briefModalTitle').textContent = data.title;
    document.getElementById('briefObjective').textContent = data.objective;
    document.getElementById('briefApproach').textContent = data.approach;

    const takeawaysList = document.getElementById('briefTakeaways');
    takeawaysList.innerHTML = '';
    data.takeaways.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        takeawaysList.appendChild(li);
    });

    const tagsContainer = document.getElementById('briefTags');
    tagsContainer.innerHTML = '';
    data.tags.forEach(tag => {
        const span = document.createElement('span');
        span.textContent = tag;
        tagsContainer.appendChild(span);
    });

    document.getElementById('briefRepoLink').href = data.repo;

    const demoLink = document.getElementById('briefDemoLink');
    if (data.demo) {
        demoLink.href = data.demo;
        demoLink.classList.remove('hidden');
    } else {
        demoLink.classList.add('hidden');
    }

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectBrief() {
    const modal = document.getElementById('projectBriefModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// ==========================================
// 8. Resume Viewer Modal
// ==========================================
function openResumeModal() {
    const modal = document.getElementById('resumeModal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeResumeModal() {
    const modal = document.getElementById('resumeModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Close Modals & Theme Menu on Outside Click or Escape Key
window.addEventListener('click', (e) => {
    const resumeModal = document.getElementById('resumeModal');
    const briefModal = document.getElementById('projectBriefModal');
    const themeBtn = document.getElementById('themeToggleBtn');
    const themeMenu = document.getElementById('themeMenu');

    if (e.target === resumeModal) closeResumeModal();
    if (e.target === briefModal) closeProjectBrief();

    if (themeMenu && themeBtn && !themeBtn.contains(e.target) && !themeMenu.contains(e.target)) {
        themeMenu.classList.remove('active');
    }
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeResumeModal();
        closeProjectBrief();
        const themeMenu = document.getElementById('themeMenu');
        if (themeMenu) themeMenu.classList.remove('active');
    }
});

// ==========================================
// 9. Smart Contact Form Handling
// ==========================================
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');

function buildMailtoUrl(name, email, message) {
    const subject = encodeURIComponent('Portfolio Inquiry from ' + name);
    const body = encodeURIComponent(`Hi Akash,\n\n${message}\n\nBest regards,\n${name} (${email})`);
    return `mailto:akakash2597@gmail.com?subject=${subject}&body=${body}`;
}

function showFormFallback(name, email, message) {
    if (!formFeedback) return;
    const mailtoHref = buildMailtoUrl(name, email, message);

    formFeedback.classList.remove('hidden', 'error');
    formFeedback.innerHTML = '';

    const text = document.createElement('p');
    text.textContent = 'Direct web form endpoint is not yet linked. Send your drafted message instantly via your email app or copy it below:';
    formFeedback.appendChild(text);

    const actions = document.createElement('div');
    actions.className = 'form-feedback-actions';

    const mailLink = document.createElement('a');
    mailLink.href = mailtoHref;
    mailLink.className = 'btn btn-primary';
    mailLink.innerHTML = '<i class="fa-solid fa-envelope"></i> Open Email App';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-secondary';
    copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy Message';
    copyBtn.addEventListener('click', async () => {
        const formatted = `From: ${name} (${email})\n\n${message}`;
        try {
            await navigator.clipboard.writeText(formatted);
            showToast('Message copied! Send to akakash2597@gmail.com');
        } catch (_) {
            showToast('Please email akakash2597@gmail.com');
        }
    });

    actions.appendChild(mailLink);
    actions.appendChild(copyBtn);
    formFeedback.appendChild(actions);
}

if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!name || !emailValid || !message) {
            formFeedback.classList.remove('hidden');
            formFeedback.classList.add('error');
            formFeedback.textContent = 'Please enter your name, a valid email address, and a message.';
            return;
        }

        const actionUrl = contactForm.getAttribute('action') || '';
        if (actionUrl.includes('YOUR_FORMSPREE_ID')) {
            showFormFallback(name, email, message);
            return;
        }

        try {
            const response = await fetch(actionUrl, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(contactForm)
            });

            if (response.ok) {
                formFeedback.classList.remove('hidden', 'error');
                formFeedback.textContent = 'Thank you, ' + name + '! Your message has been sent to Akash.';
                contactForm.reset();
            } else {
                showFormFallback(name, email, message);
            }
        } catch (_) {
            showFormFallback(name, email, message);
        }
    });
}
