import { Tutorial, TutorialBlock, TutorialSection } from '../types';

// Convert tutorial to JSON
export function exportToJSON(tutorial: Tutorial): string {
  return JSON.stringify(tutorial, null, 2);
}

// Convert tutorial to Markdown
export function exportToMarkdown(tutorial: Tutorial): string {
  let md = `# ${tutorial.title}\n\n`;
  if (tutorial.description) {
    md += `${tutorial.description}\n\n`;
  }

  tutorial.sections.forEach((section) => {
    md += `## ${section.title}\n\n`;

    section.blocks.forEach((block) => {
      switch (block.type) {
        case 'text':
          md += `${block.content}\n\n`;
          break;
        case 'note': {
          const emojiMap = {
            info: 'ℹ️',
            warning: '⚠️',
            success: '✅',
            error: '❌',
            tip: '💡'
          };
          const badge = block.noteType.toUpperCase();
          md += `> **[${emojiMap[block.noteType]} ${badge}] ${block.title || ''}**\n`;
          md += block.content
            .split('\n')
            .map((line) => `> ${line}`)
            .join('\n') + '\n\n';
          break;
        }
        case 'code':
          md += `\`\`\`${block.language || 'text'}\n${block.code}\n\`\`\`\n\n`;
          break;
        case 'terminal':
          md += `\`\`\`bash\n$ ${block.command}\n${block.output}\n\`\`\`\n\n`;
          break;
      }
    });
  });

  return md;
}

// Convert tutorial to static single-file HTML
export function exportToHTML(tutorial: Tutorial): string {
  // Generate section sidebar list
  const sidebarItems = tutorial.sections
    .map(
      (sec) =>
        `<li><a href="#sec-${sec.id}" class="sidebar-link block px-3 py-2 rounded-lg text-sm text-zinc-400 dark:text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors duration-150" data-section="${sec.title.toLowerCase()}">${sec.title}</a></li>`
    )
    .join('\n');

  // Helper to escape HTML characters
  const escapeHTML = (str: string) =>
    str.replace(
      /[&<>'"]/g,
      (tag) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          "'": '&#39;',
          '"': '&quot;'
        }[tag] || tag)
    );

  // Generate main content blocks
  const sectionsContent = tutorial.sections
    .map((sec) => {
      const blocksHtml = sec.blocks
        .map((block) => {
          switch (block.type) {
            case 'text':
              // Simple markdown-to-HTML parser for basic tags (paragraphs, bold, lists) in static view
              // Users can also write standard HTML inside Text block.
              // We replace markdown headings, bold text, lists, and line breaks.
              let textHtml = block.content;
              
              // If text doesn't start with standard HTML tag, format newlines into paragraphs
              if (!textHtml.trim().startsWith('<')) {
                textHtml = textHtml
                  .split('\n\n')
                  .map(p => {
                    let formatted = p.trim();
                    if (!formatted) return '';
                    
                    // Simple inline bolding
                    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
                    // Links
                    formatted = formatted.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-violet-500 hover:underline" target="_blank">$1</a>');
                    
                    // Headings in text blocks
                    if (formatted.startsWith('### ')) return `<h4 class="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mt-4 mb-2">${formatted.slice(4)}</h4>`;
                    if (formatted.startsWith('## ')) return `<h3 class="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-6 mb-3">${formatted.slice(3)}</h3>`;
                    
                    // Bullet lists
                    if (formatted.startsWith('- ') || formatted.startsWith('* ')) {
                      const items = formatted.split(/\n[-*]\s/).map(item => `<li>${item.replace(/^[-*]\s/, '')}</li>`).join('');
                      return `<ul class="list-disc pl-5 my-3 space-y-1">${items}</ul>`;
                    }

                    return `<p class="leading-relaxed my-3 text-zinc-700 dark:text-zinc-300">${formatted}</p>`;
                  })
                  .filter(Boolean)
                  .join('');
              }

              return `<div class="block-item text-block my-5">${textHtml}</div>`;

            case 'note': {
              const config = {
                info: {
                  bg: 'bg-blue-50/70 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/60',
                  iconColor: 'text-blue-500',
                  titleColor: 'text-blue-900 dark:text-blue-200',
                  textColor: 'text-blue-800 dark:text-blue-300',
                  icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
                  label: 'Info'
                },
                warning: {
                  bg: 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60',
                  iconColor: 'text-amber-500',
                  titleColor: 'text-amber-900 dark:text-amber-200',
                  textColor: 'text-amber-800 dark:text-amber-300',
                  icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`,
                  label: 'Warning'
                },
                success: {
                  bg: 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60',
                  iconColor: 'text-emerald-500',
                  titleColor: 'text-emerald-900 dark:text-emerald-200',
                  textColor: 'text-emerald-800 dark:text-emerald-300',
                  icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
                  label: 'Success'
                },
                error: {
                  bg: 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60',
                  iconColor: 'text-rose-500',
                  titleColor: 'text-rose-900 dark:text-rose-200',
                  textColor: 'text-rose-800 dark:text-rose-300',
                  icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
                  label: 'Error'
                },
                tip: {
                  bg: 'bg-violet-50/70 dark:bg-violet-950/20 border-violet-200 dark:border-violet-900/60',
                  iconColor: 'text-violet-500',
                  titleColor: 'text-violet-900 dark:text-violet-200',
                  textColor: 'text-violet-800 dark:text-violet-300',
                  icon: `<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>`,
                  label: 'Tip'
                }
              }[block.noteType];

              const title = block.title || config.label;

              return `
              <div class="block-item note-block border-l-4 p-4 my-6 rounded-r-xl ${config.bg}">
                <div class="flex items-center space-x-2.5 mb-2">
                  <span class="${config.iconColor}">${config.icon}</span>
                  <h4 class="text-sm font-semibold tracking-wide uppercase ${config.titleColor}">${escapeHTML(title)}</h4>
                </div>
                <div class="text-sm leading-relaxed prose dark:prose-invert ${config.textColor}">
                  ${escapeHTML(block.content).replace(/\n/g, '<br />')}
                </div>
              </div>`;
            }

            case 'code':
              return `
              <div class="block-item code-block relative my-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-zinc-100 overflow-hidden font-mono text-sm">
                <div class="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-900/60">
                  <span class="text-xs font-semibold text-zinc-500 uppercase tracking-wider">${escapeHTML(block.language)}</span>
                  <button onclick="copyCode(this)" class="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all duration-150" title="Copy code">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>
                </div>
                <pre class="p-4 overflow-x-auto"><code class="language-${block.language}">${escapeHTML(block.code)}</code></pre>
              </div>`;

            case 'terminal':
              return `
              <div class="block-item terminal-block my-6 rounded-xl border border-zinc-800 bg-black overflow-hidden font-mono text-sm shadow-xl">
                <div class="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
                  <div class="flex space-x-1.5">
                    <span class="w-3 h-3 rounded-full bg-rose-500 block"></span>
                    <span class="w-3 h-3 rounded-full bg-amber-500 block"></span>
                    <span class="w-3 h-3 rounded-full bg-emerald-500 block"></span>
                  </div>
                  <span class="text-xs text-zinc-500 font-semibold select-none">Terminal</span>
                  <button onclick="copyCode(this)" class="p-1 rounded-md text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all duration-150" title="Copy command">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>
                </div>
                <div class="p-4 space-y-2 select-text">
                  <div class="flex items-start space-x-2">
                    <span class="text-violet-500 font-bold">$</span>
                    <span class="text-zinc-100 flex-1 copy-target">${escapeHTML(block.command)}</span>
                  </div>
                  ${
                    block.output
                      ? `<div class="text-zinc-400 leading-relaxed pl-5 whitespace-pre-wrap">${escapeHTML(
                          block.output
                        )}</div>`
                      : ''
                  }
                </div>
              </div>`;
          }
        })
        .join('\n');

      return `
      <section id="sec-${sec.id}" class="py-8 scroll-mt-20 border-b border-zinc-200 dark:border-zinc-800/60 last:border-0" data-section-title="${sec.title.toLowerCase()}">
        <h2 class="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white mb-4 flex items-center group">
          <span class="mr-2 text-zinc-300 dark:text-zinc-600 group-hover:text-violet-500 transition-colors select-none">#</span>
          ${sec.title}
        </h2>
        <div class="space-y-4">
          ${blocksHtml}
        </div>
      </section>`;
    })
    .join('\n');

  // Complete HTML template with static fallback CSS and responsive JavaScript
  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHTML(tutorial.title)} - TutorialForge</title>
  <meta name="description" content="${escapeHTML(tutorial.description || 'Interactive tutorial generated with TutorialForge')}">
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            zinc: {
              950: '#09090b',
              900: '#18181b',
              800: '#27272a',
              700: '#3f3f46',
            }
          }
        }
      }
    }
  </script>
  
  <style type="text/css">
    /* Static CSS fallback in case CDN fails */
    body {
      background-color: #09090b;
      color: #f4f4f5;
    }
    
    /* Code block styling defaults */
    pre code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    }

    /* Highlight class for active navigation */
    .active-nav {
      background-color: rgba(139, 92, 246, 0.15);
      color: #a78bfa !important;
      font-weight: 600;
      border-left: 2px solid #8b5cf6;
      padding-left: 10px;
    }
  </style>
</head>
<body class="bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200">
  <div class="min-h-screen flex flex-col md:flex-row">
    
    <!-- Sidebar -->
    <aside id="sidebar" class="w-full md:w-64 bg-zinc-100 dark:bg-zinc-900/60 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-800/80 flex flex-col sticky top-0 md:h-screen z-40">
      <div class="p-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
        <div class="flex items-center space-x-2">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center font-bold text-white shadow-lg">TF</div>
          <span class="font-bold text-lg text-zinc-900 dark:text-white tracking-tight">TutorialForge</span>
        </div>
        
        <div class="flex items-center space-x-2">
          <!-- Dark mode toggle -->
          <button id="theme-toggle" class="p-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors" title="Toggle theme">
            <svg class="w-5 h-5 hidden dark:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <svg class="w-5 h-5 block dark:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>
          
          <!-- Mobile Menu button -->
          <button id="menu-toggle" class="p-2 md:hidden rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400" title="Toggle menu">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
      
      <!-- Search -->
      <div class="p-3 border-b border-zinc-200 dark:border-zinc-800/80">
        <div class="relative">
          <input type="text" id="search-input" placeholder="Search sections..." class="w-full bg-zinc-200/50 dark:bg-zinc-950/60 border border-zinc-300 dark:border-zinc-800 rounded-lg px-3 py-1.5 pl-8 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-zinc-200">
          <svg class="w-4 h-4 text-zinc-400 absolute left-2.5 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>
      
      <!-- Nav List -->
      <nav id="nav-container" class="flex-1 overflow-y-auto p-4 hidden md:block">
        <ul class="space-y-1" id="nav-list">
          ${sidebarItems}
        </ul>
      </nav>
    </aside>
    
    <!-- Main Content -->
    <main class="flex-1 min-w-0 max-w-4xl mx-auto px-6 py-8 md:px-12">
      <header class="mb-10 pb-8 border-b border-zinc-200 dark:border-zinc-800">
        <span class="text-sm font-semibold tracking-wider text-violet-500 uppercase">Tutorial</span>
        <h1 class="text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white mt-2 mb-4">${escapeHTML(
          tutorial.title
        )}</h1>
        <p class="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">${escapeHTML(
          tutorial.description || 'No description provided.'
        )}</p>
      </header>
      
      <!-- Dynamic Sections -->
      <article id="content-body" class="space-y-4">
        ${sectionsContent}
      </article>
      
      <!-- Footer -->
      <footer class="mt-16 pt-8 border-t border-zinc-200 dark:border-zinc-800/60 text-center text-xs text-zinc-400 dark:text-zinc-600 pb-12">
        Generated with TutorialForge. All rights reserved.
      </footer>
    </main>
  </div>

  <script>
    // Copy code script
    function copyCode(button) {
      // Find code or terminal element in parent node
      const container = button.closest('.block-item');
      let text = '';
      
      if (container.classList.contains('code-block')) {
        text = container.querySelector('code').textContent;
      } else if (container.classList.contains('terminal-block')) {
        text = container.querySelector('.copy-target').textContent;
      }
      
      navigator.clipboard.writeText(text).then(() => {
        const originalSvg = button.innerHTML;
        button.innerHTML = \`<svg class="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>\`;
        setTimeout(() => {
          button.innerHTML = originalSvg;
        }, 1500);
      });
    }

    // Toggle Mobile Menu
    const menuToggle = document.getElementById('menu-toggle');
    const navContainer = document.getElementById('nav-container');
    if (menuToggle && navContainer) {
      menuToggle.addEventListener('click', () => {
        navContainer.classList.toggle('hidden');
      });
    }

    // Search functionality
    const searchInput = document.getElementById('search-input');
    const links = document.querySelectorAll('.sidebar-link');
    const sections = document.querySelectorAll('section');

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      
      // Filter Nav items
      links.forEach(link => {
        const match = link.getAttribute('data-section').includes(query);
        link.parentElement.style.display = match ? 'block' : 'none';
      });

      // Filter Sections
      sections.forEach(sec => {
        const titleMatch = sec.getAttribute('data-section-title').includes(query);
        // Also look inside block text content
        const textContent = sec.innerText.toLowerCase();
        const contentMatch = textContent.includes(query);

        if (titleMatch || contentMatch || query === '') {
          sec.style.display = 'block';
        } else {
          sec.style.display = 'none';
        }
      });
    });

    // Dark / Light Theme Toggle
    const themeToggle = document.getElementById('theme-toggle');
    themeToggle.addEventListener('click', () => {
      if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('tf-theme', 'light');
      } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('tf-theme', 'dark');
      }
    });

    // Load theme from localStorage
    const savedTheme = localStorage.getItem('tf-theme');
    if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }

    // Highlight active link in sidebar on scroll
    window.addEventListener('DOMContentLoaded', () => {
      const observerOptions = {
        root: null,
        rootMargin: '0px 0px -60% 0px',
        threshold: 0
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            links.forEach(link => {
              if (link.getAttribute('href') === '#' + id) {
                link.classList.add('active-nav');
              } else {
                link.classList.remove('active-nav');
              }
            });
          }
        });
      }, observerOptions);

      sections.forEach(sec => observer.observe(sec));
    });
  </script>
</body>
</html>`;
}
