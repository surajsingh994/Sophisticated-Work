const fs = require('fs');

let code = fs.readFileSync('src/pages/projects/ProjectDirectory.tsx', 'utf8');

// 1. Add headerRef and headerHeight state
code = code.replace(
  'const scrollContainerRef = useRef<HTMLDivElement>(null);',
  `const scrollContainerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    if (!headerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setHeaderHeight((entry.target as HTMLElement).offsetHeight);
      }
    });
    observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);`
);

// 2. Change the layout structure
// We want to pull the headers into an absolute container OUTSIDE the scrollContainerRef? No, INSIDE the flex column?
// Wait, the prompt says "Apply padding-top -> Content Grid".
// If the headers are absolute inside the flex container, they overlay the scroll container.
const targetLayout = `<div className="flex flex-col h-full bg-[#FAFAFA] dark:bg-[#0a0a0a] overflow-hidden">
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-auto bg-transparent relative"
      >
        {/* HEADER 1: EXECUTIVE PORTFOLIO HEADER */}
        <div 
          className={\`
            px-6 md:px-10 lg:px-12 origin-top transition-all ease-[cubic-bezier(0.2,0.8,0.2,1)] duration-300
            \${isScrolled ? 'opacity-0 h-0 py-0 scale-95 pointer-events-none' : 'opacity-100 h-auto pt-10 pb-8 scale-100'}
          \`}
        >`;

const replacementLayout = `<div className="flex flex-col h-full bg-[#FAFAFA] dark:bg-[#0a0a0a] overflow-hidden relative">
      <div ref={headerRef} className="absolute top-0 left-0 right-0 z-40 bg-[#FAFAFA] dark:bg-[#0a0a0a]">
        {/* HEADER 1: EXECUTIVE PORTFOLIO HEADER */}
        <div 
          className={\`
            grid transition-all ease-[cubic-bezier(0.2,0.8,0.2,1)] duration-300
            \${isScrolled ? 'grid-rows-[0fr] opacity-0 scale-95 pointer-events-none' : 'grid-rows-[1fr] opacity-100 scale-100'}
          \`}
        >
          <div className="overflow-hidden">
            <div className={\`px-6 md:px-10 lg:px-12 origin-top transition-all ease-[cubic-bezier(0.2,0.8,0.2,1)] duration-300 \${isScrolled ? 'py-0' : 'pt-10 pb-8'}\`}>`;

code = code.replace(targetLayout, replacementLayout);

// Find the end of HEADER 1 and fix the tags
const targetHeader1End = `</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* HEADER 2: WORKSPACE TOOLBAR (Sticky) */}`;

const replacementHeader1End = `</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
            </div>
          </div>
        </div>

        {/* HEADER 2: WORKSPACE TOOLBAR (Sticky) */}`;
code = code.replace(targetHeader1End, replacementHeader1End);

// Modify HEADER 2 classes
const targetHeader2 = `{/* HEADER 2: WORKSPACE TOOLBAR (Sticky) */}
        <div 
          className={\`
            sticky top-0 z-40 transition-all duration-300
            \${isScrolled 
              ? 'bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-gray-200/60 dark:border-gray-800/60 shadow-sm py-3' 
              : 'bg-transparent border-b-0 py-2'
            }
          \`}
        >`;

const replacementHeader2 = `{/* HEADER 2: WORKSPACE TOOLBAR */}
        <div 
          className={\`
            transition-all duration-300
            \${isScrolled 
              ? 'bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-gray-200/60 dark:border-gray-800/60 shadow-sm py-3' 
              : 'bg-transparent border-b-0 py-2'
            }
          \`}
        >`;
code = code.replace(targetHeader2, replacementHeader2);

// Close the absolute header container and open the scroll container
const targetEndHeader2 = `</Button>
            </div>
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto px-6 md:px-10 lg:px-12 py-8">`;

const replacementEndHeader2 = `</Button>
            </div>
          </div>
        </div>
      </div>

      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-auto bg-transparent relative"
      >
        <div style={{ paddingTop: \`\${headerHeight}px\` }} className="transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]">
          <div className="max-w-[1600px] mx-auto px-6 md:px-10 lg:px-12 py-8">`;
code = code.replace(targetEndHeader2, replacementEndHeader2);

// Add the closing div for the padding-top wrapper at the end
const targetEndFile = `</div>
        </div>
      </div>
    </div>
  );
}`;
const replacementEndFile = `</div>
          </div>
        </div>
      </div>
    </div>
  );
}`;
// We need to carefully replace the end. It's safer to just inject `</div>` before the final `</div>\n    </div>\n  );\n}`.
code = code.replace(`</div>\n      </div>\n    </div>\n  );\n}`, `</div>\n        </div>\n      </div>\n    </div>\n  );\n}`);

fs.writeFileSync('src/pages/projects/ProjectDirectory.tsx', code);
console.log('ProjectDirectory layout updated');
