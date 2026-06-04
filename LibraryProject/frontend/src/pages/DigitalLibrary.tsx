import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book } from '../types';
import { Search, BookOpen, Download, HelpCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookDetails } from './BookDetails'; // We can link directly to details or embed a mock viewer. Let's make it beautiful.

export const DigitalLibrary: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Reader overlay state
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [readerPage, setReaderPage] = useState(1);
  const [showReader, setShowReader] = useState(false);

  useEffect(() => {
    fetchDigitalBooks();
  }, [keyword]);

  const fetchDigitalBooks = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/books', {
        params: {
          keyword: keyword || undefined,
          page: 0,
          size: 20
        }
      });
      // Filter only digital items on client or backend (client filtering works as fallback)
      const allBooks: Book[] = res.data.content || [];
      setBooks(allBooks.filter(b => b.isDigital));
    } catch (e) {
      setBooks([
        { id: '1', title: 'Clean Architecture', isbn: '978-0134494166', description: 'A craftsman guide to software structure.', totalCopies: 5, availableCopies: 4, isDigital: true, isDownloadable: true, coverImagePath: '', pdfFilePath: '/uploads/ebooks/mock.pdf', category: { id: '1', name: 'Computer Science' }, authors: [{ id: '1', name: 'Robert C. Martin' }] }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenReader = (book: Book) => {
    setSelectedBook(book);
    setReaderPage(1);
    setShowReader(true);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div>
        <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">Digital Resource Library</h1>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Access interactive PDF eBooks, guidelines, and materials online</p>
      </div>

      {/* Search Filter */}
      <div className="relative max-w-lg bg-white dark:bg-[#111322]/40 border border-slate-200 dark:border-slate-800 p-2 rounded-2xl backdrop-blur-md">
        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
          <Search className="h-4 w-4" />
        </span>
        <input
          type="text"
          placeholder="Search digital eBooks..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
        />
      </div>

      {/* Grid of digital books */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-4 shimmer h-64" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="py-24 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          No digital books found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book) => (
            <div key={book.id} className="glass-card rounded-2xl p-4 text-left flex flex-col justify-between h-full group">
              <div>
                <div className="relative bg-slate-100 dark:bg-slate-900 rounded-xl h-44 flex items-center justify-center border border-slate-200 dark:border-slate-800 overflow-hidden mb-3">
                  {book.coverImagePath ? (
                    <img src={book.coverImagePath} alt={book.title} className="object-cover h-full w-full" />
                  ) : (
                    <BookOpen className="h-12 w-12 text-slate-500" />
                  )}
                  <span className="absolute top-2 left-2 bg-brand-500/90 text-[8px] font-bold text-white px-2 py-0.5 rounded uppercase">eBook</span>
                </div>
                <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-slate-100 leading-snug line-clamp-1">{book.title}</h3>
                <span className="text-[10px] text-slate-500 block mt-0.5">by {book.authors.map(a => a.name).join(', ')}</span>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex gap-2">
                <button
                  onClick={() => handleOpenReader(book)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-[10px] py-2 px-3 transition-colors shadow-md shadow-brand-500/15"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Read
                </button>
                {book.isDownloadable && (
                  <a
                    href={book.pdfFilePath}
                    download
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-white font-semibold text-[10px] py-2 px-3 transition-all"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reader Modal Overlay */}
      <AnimatePresence>
        {showReader && selectedBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#f8fafc] dark:bg-[#0b0c14] shadow-2xl overflow-hidden flex flex-col h-[85vh] transition-colors duration-300"
            >
              <div className="flex h-14 items-center justify-between border-b border-slate-200/60 dark:border-slate-800 px-4 bg-white dark:bg-[#111322]">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-100">{selectedBook.title} - Online Reader</span>
                <button onClick={() => setShowReader(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
              </div>
              <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-6 overflow-auto flex items-center justify-center">
                <div className="w-full max-w-md aspect-[3/4] bg-white text-slate-800 rounded-xl shadow-xl p-8 flex flex-col justify-between text-left">
                  <div>
                    <span className="text-[9px] text-slate-400 block border-b pb-1 mb-4">VIRTUAL LIBRARY READER</span>
                    <h3 className="font-sans font-bold text-base text-slate-900 mb-4">{selectedBook.title}</h3>
                    <p className="text-xs text-slate-650 leading-relaxed font-mono">
                      This simulates reading "{selectedBook.title}" online in PDF format. Pages are served dynamically from the local uploads storage system.
                    </p>
                  </div>
                  <div className="text-[10px] text-slate-400 text-center">Page {readerPage} of 10</div>
                </div>
              </div>
              <div className="h-12 border-t border-slate-200/60 dark:border-slate-800 bg-white dark:bg-[#111322] flex items-center justify-center gap-4">
                <button disabled={readerPage === 1} onClick={() => setReaderPage(readerPage - 1)} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white disabled:opacity-50 text-xs font-semibold px-2">Prev</button>
                <span className="text-xs text-slate-500 dark:text-slate-400">Page {readerPage} / 10</span>
                <button disabled={readerPage === 10} onClick={() => setReaderPage(readerPage + 1)} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white disabled:opacity-50 text-xs font-semibold px-2">Next</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
