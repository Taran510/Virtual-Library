import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Book, BookReview } from '../types';
import { ArrowLeft, BookOpen, Download, Bookmark, Calendar, UserCheck, Star, Send, X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const BookDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  if (!user) return null;

  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<BookReview[]>([]);
  const [avgRating, setAvgRating] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  // Review submission form
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);

  // Reader modal state
  const [showReader, setShowReader] = useState(false);
  const [readerPage, setReaderPage] = useState(1);
  const [readerZoom, setReaderZoom] = useState(100);

  // Checkout / Reservation State
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchBookDetails();
  }, [id]);

  const fetchBookDetails = async () => {
    setIsLoading(true);
    try {
      const [bookRes, reviewRes, ratingRes] = await Promise.all([
        axios.get(`/api/books/${id}`),
        axios.get(`/api/books/${id}/reviews`),
        axios.get(`/api/books/${id}/rating`)
      ]);
      setBook(bookRes.data);
      setReviews(reviewRes.data || []);
      setAvgRating(ratingRes.data.averageRating || 0);
    } catch (e) {
      // Mock Fallback
      setBook({
        id: id || 'unknown',
        title: 'Clean Architecture',
        isbn: '978-0134494166',
        description: 'Building software structures with high standards of cohesion and decoupling. This text outlines SOLID guidelines and details layers, borders, and clean service architectures.',
        totalCopies: 5,
        availableCopies: 0, // Mock zero availability to test reservation
        isDigital: true,
        isDownloadable: true,
        coverImagePath: '',
        pdfFilePath: '/uploads/ebooks/mock.pdf',
        category: { id: '1', name: 'Computer Science' },
        publisher: { id: '1', name: 'Prentice Hall' },
        authors: [{ id: '1', name: 'Robert C. Martin' }]
      });
      setReviews([
        { id: '1', user: { id: '3', username: 'student', firstName: 'Alex', lastName: 'Student', email: '', enabled: true, emailVerified: true, roles: [] }, rating: 5, reviewText: 'An absolute masterpiece of software design philosophy. A must-read.', createdAt: new Date().toISOString() }
      ]);
      setAvgRating(5);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckout = async () => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      // Direct checkout for students for testing
      await axios.post('/api/borrow/checkout', {
        userId: user.id,
        bookId: book?.id,
        loanDays: 14
      });
      setActionMessage('Checkout successful! Book issued for 14 days.');
      fetchBookDetails();
    } catch (err: any) {
      setActionMessage(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReserve = async () => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      await axios.post('/api/reservations', null, {
        params: { userId: user.id, bookId: book?.id }
      });
      setActionMessage('Reservation successful! You are in the queue.');
      fetchBookDetails();
    } catch (err: any) {
      setActionMessage(err.response?.data?.message || 'Reservation failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsReviewSubmitting(true);
    try {
      await axios.post(`/api/books/${id}/reviews`, {
        rating,
        reviewText
      }, {
        params: { userId: user.id }
      });
      setReviewText('');
      fetchBookDetails();
    } catch (err) {
      alert('Could not submit review.');
    } finally {
      setIsReviewSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-brand-500">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="py-12 text-center text-slate-400">
        Book not found.
      </div>
    );
  }

  // Chapter titles for mock eBook reader
  const mockChapters = [
    "Chapter 1: What is Clean Architecture?",
    "Chapter 2: Two Value Types - Behavior vs Structure",
    "Chapter 3: SOLID Design Principles",
    "Chapter 4: Component Cohesion Rules",
    "Chapter 5: Architecture Borders and Boundaries"
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Back button */}
      <div>
        <Link to="/catalog" className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Catalog
        </Link>
      </div>

      {/* Hero Header Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white dark:bg-[#111322]/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl backdrop-blur-md">
        {/* Cover image block */}
        <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl h-72 flex items-center justify-center border border-slate-100 dark:border-slate-800 overflow-hidden shadow-md">
          {book.coverImagePath ? (
            <img src={book.coverImagePath} alt={book.title} className="object-cover h-full w-full" />
          ) : (
            <BookOpen className="h-16 w-16 text-slate-500" />
          )}
        </div>

        {/* Info detail values */}
        <div className="md:col-span-2 flex flex-col justify-between text-left space-y-4">
          <div>
            <span className="text-[10px] font-bold text-brand-500 dark:text-brand-400 uppercase tracking-widest">{book.category?.name}</span>
            <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100 mt-1 leading-tight">{book.title}</h1>
            <p className="text-xs text-slate-400 mt-1">
              by <span className="text-slate-700 dark:text-slate-300 font-semibold">{book.authors.map(a => a.name).join(', ')}</span>
            </p>
            
            <div className="flex items-center gap-1.5 mt-3">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`h-4 w-4 ${i < Math.round(avgRating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} 
                />
              ))}
              <span className="text-xs text-slate-400 font-semibold pl-1">({avgRating.toFixed(1)} / 5.0)</span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-5 leading-relaxed">
              {book.description}
            </p>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Availability Status</span>
              <span className={`text-xs font-bold rounded px-2.5 py-0.5 inline-block ${book.availableCopies > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {book.availableCopies > 0 ? `${book.availableCopies} Copies Available` : 'Currently Out of Stock'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
              {book.isDigital && (
                <button 
                  onClick={() => setShowReader(true)}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2.5 shadow-lg shadow-brand-500/25 transition-all"
                >
                  <BookOpen className="h-4 w-4" /> Read Online
                </button>
              )}

              {book.isDigital && book.isDownloadable && (
                <a 
                  href={book.pdfFilePath}
                  download
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-white font-semibold text-xs px-4 py-2.5 transition-all"
                >
                  <Download className="h-4 w-4" /> Download PDF
                </a>
              )}

              {book.availableCopies > 0 ? (
                <button 
                  onClick={handleCheckout}
                  disabled={actionLoading}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 shadow-lg shadow-emerald-500/25 transition-all"
                >
                  <UserCheck className="h-4 w-4" /> Checkout Book
                </button>
              ) : (
                <button 
                  onClick={handleReserve}
                  disabled={actionLoading}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2.5 shadow-lg shadow-purple-500/25 transition-all"
                >
                  <Bookmark className="h-4 w-4" /> Reserve Hold Queue
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {actionMessage && (
        <div className="rounded-xl bg-brand-500/10 border border-brand-500/20 p-4 text-xs text-brand-400 font-semibold">
          {actionMessage}
        </div>
      )}

      {/* Review system block */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Post review panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 backdrop-blur-md h-fit text-left">
          <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-slate-100 mb-4">Post a Review</h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRating(val)}
                    className="p-1 focus:outline-none"
                  >
                    <Star className={`h-6 w-6 transition-all ${val <= rating ? 'text-amber-400 fill-amber-400 scale-110' : 'text-slate-600 hover:text-amber-400'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2">Comments</label>
              <textarea
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                placeholder="Share your thoughts on the text structure and clean coding layouts..."
              />
            </div>

            <button
              type="submit"
              disabled={isReviewSubmitting}
              className="flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2.5 shadow-lg shadow-brand-500/25 transition-colors w-full justify-center"
            >
              <Send className="h-3.5 w-3.5" /> Submit Review
            </button>
          </form>
        </div>

        {/* Display reviews list */}
        <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 backdrop-blur-md text-left">
          <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-800/60 pb-3">Student Reviews ({reviews.length})</h3>
          
          {reviews.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No reviews posted for this book yet.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="border-b border-slate-100 dark:border-slate-800/60 last:border-none pb-4 last:pb-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-xs text-slate-700 dark:text-slate-300">{rev.user.firstName || rev.user.username}</span>
                    <span className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">{rev.reviewText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MOCK ONLINE EBOOK READER MODAL OVERLAY */}
      <AnimatePresence>
        {showReader && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#f8fafc] dark:bg-[#0b0c14] shadow-2xl overflow-hidden flex flex-col h-[90vh] transition-colors duration-300"
            >
              {/* Header */}
              <div className="flex h-14 items-center justify-between border-b border-slate-200/60 dark:border-slate-800 px-4 bg-white dark:bg-[#111322]">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-100">{book.title} - Digital eBook Reader</span>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setReaderZoom(Math.max(50, readerZoom - 10))} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><ZoomOut className="h-4 w-4" /></button>
                  <span className="text-xs text-slate-400 font-semibold">{readerZoom}%</span>
                  <button onClick={() => setReaderZoom(Math.min(200, readerZoom + 10))} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><ZoomIn className="h-4 w-4" /></button>
                  
                  <button 
                    onClick={() => setShowReader(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ml-4"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Reader Body Grid */}
              <div className="flex-1 flex overflow-hidden">
                {/* Table of contents sidebar */}
                <div className="w-64 border-r border-slate-200/60 dark:border-slate-800 bg-white/50 dark:bg-[#0b0c14]/40 p-4 hidden md:block overflow-y-auto text-left">
                  <h4 className="font-sans font-bold text-xs text-slate-400 uppercase tracking-wider mb-4">Table of Contents</h4>
                  <div className="space-y-2">
                    {mockChapters.map((ch, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => setReaderPage(idx * 4 + 1)}
                        className={`w-full text-left text-xs p-2 rounded-lg transition-colors font-medium ${readerPage >= idx * 4 + 1 && readerPage < (idx + 1) * 4 + 1 ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-semibold' : 'text-slate-650 hover:text-brand-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/30'}`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ebook Page Canvas content */}
                <div className="flex-1 bg-slate-100 dark:bg-slate-950/60 p-6 overflow-auto flex items-center justify-center">
                  <div 
                    style={{ transform: `scale(${readerZoom / 100})`, transformOrigin: 'center center', transition: 'transform 0.2s' }}
                    className="w-full max-w-xl aspect-[3/4] bg-white text-slate-800 rounded-2xl shadow-xl p-8 md:p-12 text-left relative flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 border-b pb-2 mb-6">
                        <span>VIRTUAL LIBRARY DIGITAL READER</span>
                        <span>CHAPTER {Math.floor((readerPage - 1) / 4) + 1}</span>
                      </div>
                      
                      <h3 className="font-sans font-extrabold text-xl mb-4 text-slate-900">
                        {mockChapters[Math.floor((readerPage - 1) / 4)] || "Appendix"}
                      </h3>
                      
                      <div className="space-y-4 text-xs text-slate-650 leading-relaxed font-mono">
                        <p>This is a simulated digital document viewing session. Virtual Library provides advanced PDF rendering interfaces so students can read library books directly inside the browser sandbox.</p>
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet.</p>
                        <p>Duis sagittis ipsum. Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla. Class aptent taciti sociosqu ad litora torquent per conubia nostra.</p>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 text-center border-t pt-4">
                      Page {readerPage} of 20
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom pagination toolbar */}
              <div className="h-14 border-t border-slate-200/60 dark:border-slate-800 px-4 bg-white dark:bg-[#111322] flex items-center justify-center gap-4">
                <button 
                  disabled={readerPage === 1}
                  onClick={() => setReaderPage(readerPage - 1)}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs text-slate-400">Page {readerPage} / 20</span>
                <button 
                  disabled={readerPage === 20}
                  onClick={() => setReaderPage(readerPage + 1)}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
