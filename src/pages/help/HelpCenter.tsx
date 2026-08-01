
import React, { useState } from "react";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";
import {
  Search,
  BookOpen,
  MessageSquare,
  LifeBuoy,
  PlayCircle,
  FileText,
  ExternalLink,
  ChevronRight,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";

export function HelpCenter() {
  const { categories, faqs, searchDocs } = useProductGrowth();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    if (q.trim().length > 2) {
      setSearchResults(searchDocs(q));
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800/50 pb-20">
      {/* Hero Section */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 pt-16 pb-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center">
              <LifeBuoy className="w-8 h-8 text-primary-600" />
            </div>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl font-bold text-gray-900 dark:text-gray-50 tracking-tight mb-4"
          >
            How can we help you today?
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto"
          >
            Search our knowledge base, explore tutorials, or reach out to our
            expert support team for personalized assistance.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="relative max-w-xl mx-auto"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search articles, tutorials, and guides..."
              className="w-full h-14 pl-12 pr-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-lg shadow-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-lg"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />

            <AnimatePresence>
              {searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden text-left"
                >
                  <div className="p-2">
                    {searchResults.map((article) => (
                      <Link
                        key={article.id}
                        to={`/help/article/${article.slug}`}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:bg-gray-800 rounded-lg transition-colors group"
                      >
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm font-semibold text-gray-900 dark:text-gray-50 group-hover:text-primary-600 transition-colors">
                            {article.title}
                          </div>
                          <div className="text-xs text-gray-500 line-clamp-1">
                            {article.excerpt}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-10">
        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-2">Knowledge Base</h3>
            <p className="text-sm text-gray-500 mb-4">
              Detailed guides and documentation for every feature in Sophisticated Work.
            </p>
            <Button variant="ghost" className="text-primary-600 p-0 hover:bg-transparent flex items-center gap-2 group">
              Browse Articles <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mb-4">
              <PlayCircle className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-2">Video Tutorials</h3>
            <p className="text-sm text-gray-500 mb-4">
              Visual walk-throughs to help you master the platform in minutes.
            </p>
            <Button variant="ghost" className="text-primary-600 p-0 hover:bg-transparent flex items-center gap-2 group">
              Watch Videos <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-2">Community & Support</h3>
            <p className="text-sm text-gray-500 mb-4">
              Connect with other users or talk to our dedicated support specialists.
            </p>
            <Button variant="ghost" className="text-primary-600 p-0 hover:bg-transparent flex items-center gap-2 group">
              Get Help <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Categories */}
          <div className="lg:col-span-2 space-y-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-8 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-amber-500" />
                Featured Categories
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/help/category/${category.id}`}
                    className="p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-300 hover:shadow-lg hover:shadow-primary-500/5 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-xl">
                        {category.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 dark:text-gray-50 group-hover:text-primary-600 transition-colors">
                          {category.name}
                        </h4>
                        <p className="text-xs text-gray-500 line-clamp-1">
                          {category.description}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-8 flex items-center gap-2">
                <HelpCircle className="w-6 h-6 text-primary-500" />
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <details
                    key={faq.id}
                    className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden"
                  >
                    <summary className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-50">{faq.question}</h4>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-open:rotate-90 transition-transform" />
                    </summary>
                    <div className="p-5 pt-0 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 bg-gray-50 dark:bg-gray-800/30">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-gray-900 rounded-2xl p-6 text-white overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-2">Need more help?</h3>
                <p className="text-sm text-gray-400 mb-6">
                  Our support team is available 24/7 to help you with any questions.
                </p>
                <div className="space-y-3">
                  <Button className="w-full bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 hover:bg-gray-100 dark:bg-gray-800 flex items-center justify-center gap-2">
                    <Ticket className="w-4 h-4" /> Open a Support Ticket
                  </Button>
                  <Button variant="outline" className="w-full border-gray-700 text-white hover:bg-gray-800">
                    Live Chat Support
                  </Button>
                </div>
              </div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary-500/20 rounded-full blur-3xl" />
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-gray-900 dark:text-gray-50 mb-4">Latest Updates</h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded bg-green-50 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900 dark:text-gray-50">v2.4.0 Release</div>
                    <div className="text-[10px] text-gray-500">2 days ago • New AI Automations</div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900 dark:text-gray-50">Developer API Docs</div>
                    <div className="text-[10px] text-gray-500">1 week ago • Updated Webhooks API</div>
                  </div>
                </div>
              </div>
              <Link to="/releases" className="mt-6 block text-center text-sm font-semibold text-primary-600 hover:text-primary-700">
                View all release notes
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
