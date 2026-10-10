import { ToolItem, ToolsDataset } from '../types';

// Convert dataset to exact JSON schema requested
export function exportToolsToJSON(tools: ToolItem[], schemaVersion: number = 1): string {
  const payload: ToolsDataset = {
    schema_version: schemaVersion,
    tools: tools.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      topic: t.topic,
      ranking: Number(t.ranking) || 1,
      tags: Array.isArray(t.tags) ? t.tags : [],
      notes: t.notes || '',
      link: t.link || '',
      fields: {
        input_types: Array.isArray(t.fields?.input_types) ? t.fields.input_types : [],
        features: Array.isArray(t.fields?.features) ? t.fields.features : [],
        offline: Boolean(t.fields?.offline),
        pricing: t.fields?.pricing || 'free',
        platforms: Array.isArray(t.fields?.platforms) ? t.fields.platforms : ['web']
      }
    }))
  };

  return JSON.stringify(payload, null, 2);
}

// Convert dataset to CSV
export function exportToolsToCSV(tools: ToolItem[]): string {
  const headers = ['id', 'name', 'topic', 'ranking', 'pricing', 'offline', 'link', 'tags', 'input_types', 'features', 'platforms', 'description', 'notes'];
  
  const escapeCell = (val: any) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = tools.map(t => [
    escapeCell(t.id),
    escapeCell(t.name),
    escapeCell(t.topic),
    escapeCell(t.ranking),
    escapeCell(t.fields?.pricing || 'free'),
    escapeCell(t.fields?.offline ? 'true' : 'false'),
    escapeCell(t.link),
    escapeCell((t.tags || []).join('; ')),
    escapeCell((t.fields?.input_types || []).join('; ')),
    escapeCell((t.fields?.features || []).join('; ')),
    escapeCell((t.fields?.platforms || []).join('; ')),
    escapeCell(t.description),
    escapeCell(t.notes)
  ].join(','));

  return [headers.join(','), ...rows].join('\n');
}

// Validate Tools JSON input
export function validateToolsJSON(jsonString: string): { valid: boolean; data?: ToolsDataset; errors: string[] } {
  const errors: string[] = [];
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, errors: ['Input is not a valid JSON object.'] };
    }

    if (!Array.isArray(parsed.tools)) {
      errors.push('Missing "tools" array in JSON.');
      return { valid: false, errors };
    }

    const cleanedTools: ToolItem[] = [];

    parsed.tools.forEach((item: any, idx: number) => {
      const toolNum = idx + 1;
      if (!item.name && !item.id) {
        errors.push(`Tool #${toolNum}: Missing required "id" and "name".`);
        return;
      }

      cleanedTools.push({
        id: String(item.id || `tool-${Date.now()}-${idx}`),
        name: String(item.name || 'Unnamed Tool'),
        description: String(item.description || ''),
        topic: String(item.topic || 'General'),
        ranking: typeof item.ranking === 'number' ? item.ranking : 5,
        tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
        notes: String(item.notes || ''),
        link: String(item.link || ''),
        fields: {
          input_types: Array.isArray(item.fields?.input_types) ? item.fields.input_types.map(String) : [],
          features: Array.isArray(item.fields?.features) ? item.fields.features.map(String) : [],
          offline: Boolean(item.fields?.offline),
          pricing: String(item.fields?.pricing || 'free'),
          platforms: Array.isArray(item.fields?.platforms) ? item.fields.platforms.map(String) : ['web']
        }
      });
    });

    return {
      valid: errors.length === 0,
      data: {
        schema_version: Number(parsed.schema_version) || 1,
        tools: cleanedTools
      },
      errors
    };
  } catch (err: any) {
    return { valid: false, errors: [`JSON Parse Error: ${err.message}`] };
  }
}

// Generate single-file standalone interactive HTML directory website
export function exportToolsToHTML(datasetTitle: string, tools: ToolItem[], schemaVersion: number = 1): string {
  const jsonRaw = exportToolsToJSON(tools, schemaVersion);
  const topics = Array.from(new Set(tools.map(t => t.topic))).filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${datasetTitle} - Tools Directory</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            brand: {
              50: '#eef2ff',
              500: '#6366f1',
              600: '#4f46e5',
              700: '#4338ca',
            }
          }
        }
      }
    }
  </script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    code, pre {
      font-family: 'JetBrains Mono', monospace;
    }
  </style>
</head>
<body class="bg-zinc-950 text-zinc-100 min-h-screen flex flex-col antialiased selection:bg-indigo-500/30 selection:text-indigo-200">

  <!-- Header -->
  <header class="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center font-extrabold text-white text-base shadow-lg shadow-indigo-500/20">
          JD
        </div>
        <div>
          <h1 class="font-extrabold text-lg text-white leading-tight tracking-tight">${datasetTitle}</h1>
          <div class="flex items-center space-x-2 text-[11px] text-zinc-400">
            <span>Schema v${schemaVersion}</span>
            <span>•</span>
            <span id="tools-counter">${tools.length} Tools</span>
          </div>
        </div>
      </div>

      <div class="flex items-center space-x-3">
        <button id="download-json-btn" class="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 transition-all">
          <svg class="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          <span>Download JSON</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
    <!-- Controls Bar -->
    <div class="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 sm:p-5 backdrop-blur-sm space-y-4 shadow-xl">
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <svg class="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          <input 
            type="text" 
            id="search-input" 
            placeholder="Search tools by name, description, tags, features, or input types..." 
            class="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
        
        <div class="flex items-center gap-2 flex-wrap">
          <select id="pricing-filter" class="bg-zinc-950/80 border border-zinc-800 rounded-xl py-2.5 px-3 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500">
            <option value="all">All Pricing</option>
            <option value="free">Free Only</option>
            <option value="freemium">Freemium</option>
            <option value="paid">Paid</option>
          </select>

          <label class="flex items-center space-x-2 text-xs text-zinc-300 bg-zinc-950/80 border border-zinc-800 rounded-xl py-2 px-3 cursor-pointer hover:border-zinc-700">
            <input type="checkbox" id="offline-only" class="rounded bg-zinc-900 border-zinc-700 text-indigo-600 focus:ring-indigo-500" />
            <span>Offline Capable</span>
          </label>
        </div>
      </div>

      <!-- Topic Pills -->
      <div class="flex items-center gap-1.5 flex-wrap pt-1 border-t border-zinc-800/60" id="topic-pills">
        <button class="topic-btn px-3 py-1 rounded-lg text-xs font-medium bg-indigo-600 text-white transition-all shadow-sm" data-topic="all">
          All Topics
        </button>
        ${topics.map(topic => `
          <button class="topic-btn px-3 py-1 rounded-lg text-xs font-medium bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 transition-all border border-zinc-700/50" data-topic="${topic}">
            ${topic}
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Tools Grid -->
    <div id="tools-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <!-- Injected by script -->
    </div>

    <div id="no-results" class="hidden text-center py-16">
      <div class="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-600 mb-3">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      </div>
      <h3 class="text-sm font-bold text-zinc-300">No matching tools found</h3>
      <p class="text-xs text-zinc-500 mt-1">Try adjusting your filters or search keywords.</p>
    </div>
  </main>

  <!-- Embedded JSON Data -->
  <script id="tools-raw-data" type="application/json">
${jsonRaw}
  </script>

  <script>
    const dataset = JSON.parse(document.getElementById('tools-raw-data').textContent);
    const tools = dataset.tools || [];

    let currentTopic = 'all';
    let currentPricing = 'all';
    let currentOfflineOnly = false;
    let currentSearch = '';

    const container = document.getElementById('tools-container');
    const noResults = document.getElementById('no-results');
    const counter = document.getElementById('tools-counter');

    function renderTools() {
      const filtered = tools.filter(tool => {
        if (currentTopic !== 'all' && tool.topic !== currentTopic) return false;
        if (currentPricing !== 'all' && (tool.fields?.pricing || '').toLowerCase() !== currentPricing) return false;
        if (currentOfflineOnly && !tool.fields?.offline) return false;

        if (currentSearch) {
          const q = currentSearch.toLowerCase();
          const matchName = (tool.name || '').toLowerCase().includes(q);
          const matchDesc = (tool.description || '').toLowerCase().includes(q);
          const matchNotes = (tool.notes || '').toLowerCase().includes(q);
          const matchTags = (tool.tags || []).some(t => t.toLowerCase().includes(q));
          const matchInputs = (tool.fields?.input_types || []).some(i => i.toLowerCase().includes(q));
          const matchFeatures = (tool.fields?.features || []).some(f => f.toLowerCase().includes(q));
          return matchName || matchDesc || matchNotes || matchTags || matchInputs || matchFeatures;
        }

        return true;
      });

      counter.textContent = \`\${filtered.length} of \${tools.length} Tools\`;

      if (filtered.length === 0) {
        container.innerHTML = '';
        noResults.classList.remove('hidden');
        return;
      }

      noResults.classList.add('hidden');
      container.innerHTML = filtered.map(t => {
        const pricingColor = {
          free: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          freemium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          paid: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
        }[(t.fields?.pricing || '').toLowerCase()] || 'bg-zinc-800 text-zinc-300 border-zinc-700';

        return \`
          <div class="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 flex flex-col justify-between hover:border-zinc-700/80 transition-all duration-200 group hover:-translate-y-0.5 shadow-lg">
            <div class="space-y-3">
              <!-- Top Row: Topic, Ranking, Pricing -->
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  \${t.topic || 'General'}
                </span>
                
                <div class="flex items-center space-x-1.5">
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-md border \${pricingColor}">
                    \${t.fields?.pricing || 'free'}
                  </span>
                  <div class="flex items-center text-[11px] font-extrabold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                    ★ \${t.ranking}/10
                  </div>
                </div>
              </div>

              <!-- Name & Link -->
              <div>
                <h3 class="text-base font-bold text-white group-hover:text-indigo-300 transition-colors flex items-center justify-between">
                  <span>\${t.name}</span>
                  \${t.link ? \`
                    <a href="\${t.link}" target="_blank" rel="noopener noreferrer" class="text-zinc-500 hover:text-white p-1 rounded transition-colors" title="Visit website">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                    </a>
                  \` : ''}
                </h3>
                <p class="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                  \${t.description}
                </p>
              </div>

              <!-- Input Types & Features -->
              <div class="space-y-1.5 text-[11px]">
                \${t.fields?.input_types?.length ? \`
                  <div class="flex items-center gap-1 flex-wrap">
                    <span class="text-zinc-500 font-medium">Inputs:</span>
                    \${t.fields.input_types.map(i => \`<span class="bg-zinc-800 text-zinc-300 px-1.5 py-0.2 rounded border border-zinc-700/60 font-mono text-[10px]">\${i}</span>\`).join('')}
                  </div>
                \` : ''}
                
                \${t.fields?.features?.length ? \`
                  <div class="flex items-center gap-1 flex-wrap">
                    <span class="text-zinc-500 font-medium">Features:</span>
                    \${t.fields.features.map(f => \`<span class="bg-zinc-800/50 text-indigo-300 px-1.5 py-0.2 rounded border border-indigo-500/20 text-[10px]">\${f}</span>\`).join('')}
                  </div>
                \` : ''}
              </div>

              <!-- Tags -->
              \${t.tags?.length ? \`
                <div class="flex items-center gap-1 flex-wrap pt-2 border-t border-zinc-800/40">
                  \${t.tags.map(tag => \`<span class="text-[10px] text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">#\${tag}</span>\`).join('')}
                </div>
              \` : ''}
            </div>

            <!-- Footer: Offline and Details -->
            <div class="pt-3 mt-3 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400">
              <span class="flex items-center \${t.fields?.offline ? 'text-emerald-400' : 'text-zinc-500'}">
                <span class="w-1.5 h-1.5 rounded-full mr-1.5 \${t.fields?.offline ? 'bg-emerald-400' : 'bg-zinc-600'}"></span>
                \${t.fields?.offline ? 'Offline Capable' : 'Online'}
              </span>

              \${t.fields?.platforms?.length ? \`
                <span class="text-[10px] font-mono text-zinc-500">\${t.fields.platforms.join(', ')}</span>
              \` : ''}
            </div>
          </div>
        \`;
      }).join('');
    }

    // Event listeners
    document.getElementById('search-input').addEventListener('input', (e) => {
      currentSearch = e.target.value.trim();
      renderTools();
    });

    document.getElementById('pricing-filter').addEventListener('change', (e) => {
      currentPricing = e.target.value;
      renderTools();
    });

    document.getElementById('offline-only').addEventListener('change', (e) => {
      currentOfflineOnly = e.target.checked;
      renderTools();
    });

    document.querySelectorAll('.topic-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.topic-btn').forEach(b => {
          b.className = 'topic-btn px-3 py-1 rounded-lg text-xs font-medium bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 transition-all border border-zinc-700/50';
        });
        btn.className = 'topic-btn px-3 py-1 rounded-lg text-xs font-medium bg-indigo-600 text-white transition-all shadow-sm';
        currentTopic = btn.dataset.topic;
        renderTools();
      });
    });

    document.getElementById('download-json-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tools.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    // Initial render
    renderTools();
  </script>
</body>
</html>`;
}
