import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Book, Category, Author, Publisher } from '../types';
import { Search, Filter, BookOpen, Download, Plus, Pencil, Trash2, X, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export const BookCatalog: React.FC = () => {
  const { user } = useAuth();
  const isStaff = user?.roles.includes('ROLE_SUPER_ADMIN') || user?.roles.includes('ROLE_LIBRARIAN');

  // Catalogue List State
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);

  // Filtering / Search State
  const [keyword, setKeyword] = useState('');
  const [selectedCatId, setSelectedCatId] = useState<string>('');
  const [sortBy, setSortBy] = useState('title,asc');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Modal / Form CRUD State
  const [showCrudModal, setShowCrudModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  
  // Form values
  const [title, setTitle] = useState('');
  const [isbn, setIsbn] = useState('');
  const [description, setDescription] = useState('');
  const [totalCopies, setTotalCopies] = useState(1);
  const [isDigital, setIsDigital] = useState(false);
  const [isDownloadable, setIsDownloadable] = useState(false);
  const [catId, setCatId] = useState<string | ''>('');
  const [pubId, setPubId] = useState<string | ''>('');
  const [authorIds, setAuthorIds] = useState<string[]>([]);
  const [coverUrl, setCoverUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  
  // Success dialog state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [keyword, selectedCatId, sortBy, page]);

  const fetchBooks = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/books', {
        params: {
          keyword: keyword || undefined,
          categoryId: selectedCatId || undefined,
          page,
          size: 8,
          sort: sortBy
        }
      });
      setBooks(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (e) {
      // Mock Data Fallback
      setBooks([
        { id: '1', title: 'Clean Architecture', isbn: '978-0134494166', description: 'A craftsman guide to software structure.', totalCopies: 5, availableCopies: 4, isDigital: true, isDownloadable: true, category: { id: '1', name: 'Computer Science' }, authors: [{ id: '1', name: 'Robert C. Martin' }] },
        { id: '2', title: 'Designing Data-Intensive Applications', isbn: '978-1449373320', description: 'Deep dive into data system architectures.', totalCopies: 3, availableCopies: 0, isDigital: false, isDownloadable: false, category: { id: '1', name: 'Computer Science' }, authors: [{ id: '2', name: 'Martin Kleppmann' }] }
      ]);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [catRes, authRes, pubRes] = await Promise.all([
        axios.get('/api/books/categories'),
        axios.get('/api/books/authors'),
        axios.get('/api/books/publishers')
      ]);
      setCategories(catRes.data || []);
      setAuthors(authRes.data || []);
      setPublishers(pubRes.data || []);
    } catch (e) {
      setCategories([{ id: '1', name: 'Computer Science' }, { id: '2', name: 'Mathematics' }]);
      setAuthors([{ id: '1', name: 'Robert C. Martin' }, { id: '2', name: 'Martin Kleppmann' }]);
      setPublishers([{ id: '1', name: 'Prentice Hall' }, { id: '2', name: 'O Reilly Media' }]);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'cover' | 'ebook') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadProgress(`Uploading ${type}...`);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    try {
      const res = await axios.post('/api/books/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (type === 'cover') {
        setCoverUrl(res.data.url);
      } else {
        setPdfUrl(res.data.url);
      }
      setUploadProgress('Upload complete!');
      setTimeout(() => setUploadProgress(null), 2000);
    } catch (err) {
      setUploadProgress('Upload failed.');
      setTimeout(() => setUploadProgress(null), 2000);
    }
  };

  const handleOpenCreateModal = () => {
    setSelectedBook(null);
    setTitle('');
    setIsbn('');
    setDescription('');
    setTotalCopies(1);
    setIsDigital(false);
    setIsDownloadable(false);
    setCatId('');
    setPubId('');
    setAuthorIds([]);
    setCoverUrl('');
    setPdfUrl('');
    setShowCrudModal(true);
  };

  const handleOpenEditModal = (book: Book) => {
    setSelectedBook(book);
    setTitle(book.title);
    setIsbn(book.isbn);
    setDescription(book.description || '');
    setTotalCopies(book.totalCopies);
    setIsDigital(book.isDigital);
    setIsDownloadable(book.isDownloadable);
    setCatId(book.category?.id || '');
    setPubId(book.publisher?.id || '');
    setAuthorIds(book.authors.map(a => a.id));
    setCoverUrl(book.coverImagePath || '');
    setPdfUrl(book.pdfFilePath || '');
    setShowCrudModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      title,
      isbn,
      description,
      totalCopies,
      isDigital,
      isDownloadable,
      categoryId: catId || undefined,
      publisherId: pubId || undefined,
      authorIds: authorIds.length > 0 ? authorIds : undefined,
      coverImagePath: coverUrl || undefined,
      pdfFilePath: pdfUrl || undefined
    };

    try {
      if (selectedBook) {
        await axios.put(`/api/books/${selectedBook.id}`, payload);
        setSuccessMsg('Book updated successfully!');
      } else {
        await axios.post('/api/books', payload);
        setSuccessMsg('Book added to catalog successfully!');
      }
      setShowCrudModal(false);
      setShowSuccessModal(true);
      fetchBooks();
    } catch (err: any) {
      let errMsg = 'Failed to save book catalog.';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errMsg = err.response.data;
        } else if (err.response.data.message) {
          errMsg = err.response.data.message;
        } else if (typeof err.response.data === 'object') {
          const validationErrors = Object.entries(err.response.data)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(', ');
          if (validationErrors) {
            errMsg = `Validation Error - ${validationErrors}`;
          }
        }
      } else if (err.message) {
        errMsg = `Network Error: ${err.message}`;
      }
      alert(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBook = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await axios.delete(`/api/books/${id}`);
      fetchBooks();
    } catch (e) {
      alert('Could not delete book.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">Library Catalog</h1>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Search, read online, or reserve books from our collection</p>
        </div>

        {isStaff && (
          <button 
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2.5 shadow-lg shadow-brand-500/25 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add Book
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="flex flex-col sm:flex-row gap-4 flex-wrap bg-white dark:bg-[#111322]/40 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl backdrop-blur-md">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search by title, ISBN, or author..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
          />
        </div>

        {/* Category Filter */}
        <div className="relative min-w-[150px]">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
            <Filter className="h-4 w-4" />
          </span>
          <select
            value={selectedCatId}
            onChange={(e) => setSelectedCatId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all appearance-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Sorting */}
        <div className="relative min-w-[150px]">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all appearance-none"
          >
            <option value="title,asc">Title: A to Z</option>
            <option value="title,desc">Title: Z to A</option>
            <option value="createdAt,desc">Recently Added</option>
          </select>
        </div>
      </div>

      {/* Book Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-4 space-y-4 shimmer min-h-[300px]">
              <div className="bg-slate-800/40 rounded-xl h-44 w-full" />
              <div className="h-4 bg-slate-800/40 rounded w-3/4" />
              <div className="h-3 bg-slate-800/40 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="py-24 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          No books found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book) => (
            <div key={book.id} className="glass-card rounded-2xl p-4 text-left flex flex-col justify-between h-full relative group">
              <div>
                {/* Book cover visual block */}
                <div className="relative bg-slate-100 dark:bg-slate-900 rounded-xl h-48 w-full mb-4 flex items-center justify-center border border-slate-200 dark:border-slate-800 overflow-hidden">
                  {book.coverImagePath ? (
                    <img 
                      src={book.coverImagePath} 
                      alt={book.title} 
                      className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-slate-400">
                      <BookOpen className="h-8 w-8 mb-2 text-slate-500" />
                      <span className="text-[10px] uppercase font-bold tracking-wider">No Cover</span>
                    </div>
                  )}
                  {/* Digital format tags */}
                  <div className="absolute top-2 left-2 flex gap-1">
                    {book.isDigital && (
                      <span className="bg-brand-500/90 text-[8px] font-bold text-white uppercase px-1.5 py-0.5 rounded backdrop-blur">PDF</span>
                    )}
                  </div>
                </div>

                {/* Info details */}
                <span className="text-[9px] font-bold text-brand-500 dark:text-brand-400 uppercase">{book.category?.name}</span>
                <Link to={`/catalog/${book.id}`} className="font-sans font-bold text-sm text-slate-800 dark:text-slate-100 mt-1 block hover:text-brand-500 transition-colors leading-tight line-clamp-1">
                  {book.title}
                </Link>
                <span className="text-xs text-slate-500 mt-0.5 block">
                  by {book.authors.map(a => a.name).join(', ')}
                </span>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <div>
                  <span className={`text-[10px] font-bold rounded px-1.5 py-0.5 ${book.availableCopies > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                    {book.availableCopies > 0 ? `${book.availableCopies} Available` : 'Unavailable'}
                  </span>
                </div>
                
                <div className="flex gap-2">
                  {isStaff && (
                    <>
                      <button 
                        onClick={() => handleOpenEditModal(book)}
                        className="rounded-lg p-1.5 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-brand-500 hover:border-brand-500 dark:hover:border-brand-500 transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteBook(book.id)}
                        className="rounded-lg p-1.5 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-500 hover:border-rose-500 dark:hover:border-rose-500 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  <Link 
                    to={`/catalog/${book.id}`}
                    className="rounded-lg bg-brand-500/10 hover:bg-brand-500 hover:text-white border border-brand-500/20 text-brand-400 text-xs px-3 py-1.5 font-semibold transition-colors"
                  >
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 disabled:opacity-50 transition-all"
          >
            Prev
          </button>
          <span className="flex items-center text-xs text-slate-400 px-2">Page {page + 1} of {totalPages}</span>
          <button
            disabled={page === totalPages - 1}
            onClick={() => setPage(page + 1)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 disabled:opacity-50 transition-all"
          >
            Next
          </button>
        </div>
      )}

      {/* CRUD MODAL */}
      <AnimatePresence>
        {showCrudModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11131f] p-6 shadow-2xl backdrop-blur-md max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowCrudModal(false)}
                className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 mb-6">
                {selectedBook ? 'Edit Book Metadata' : 'Add Book to Catalog'}
              </h3>

              <form onSubmit={handleSubmitForm} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Book Title</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                      placeholder="e.g. Clean Code"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">ISBN</label>
                    <input
                      type="text"
                      required
                      value={isbn}
                      onChange={(e) => setIsbn(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                      placeholder="e.g. 978-0132350884"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                    placeholder="Short summary of the book content..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Total Copies</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={totalCopies}
                      onChange={(e) => setTotalCopies(parseInt(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                    <select
                      value={catId}
                      onChange={(e) => setCatId(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Publisher</label>
                    <select
                      value={pubId}
                      onChange={(e) => setPubId(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                    >
                      <option value="">Select Publisher</option>
                      {publishers.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Authors (Select multiple)</label>
                  <select
                    multiple
                    required
                    value={authorIds}
                    onChange={(e) => setAuthorIds(Array.from(e.target.selectedOptions, option => option.value))}
                    className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all h-24"
                  >
                    {authors.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>

                {/* Upload Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                  <div>
                    <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Book Cover Image</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={coverUrl}
                        onChange={(e) => setCoverUrl(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-[10px] text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                        placeholder="/uploads/covers/unique.png"
                      />
                      <label className="rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 hover:bg-brand-500/5 px-3 py-2 flex items-center justify-center cursor-pointer transition-all">
                        <Upload className="h-4 w-4 text-slate-400" />
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleFileUpload(e, 'cover')} />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Digital eBook PDF File</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={pdfUrl}
                        onChange={(e) => setPdfUrl(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-[10px] text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                        placeholder="/uploads/ebooks/unique.pdf"
                      />
                      <label className="rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 hover:bg-brand-500/5 px-3 py-2 flex items-center justify-center cursor-pointer transition-all">
                        <Upload className="h-4 w-4 text-slate-400" />
                        <input type="file" accept=".pdf" className="sr-only" onChange={(e) => handleFileUpload(e, 'ebook')} />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
                    <input type="checkbox" checked={isDigital} onChange={(e) => setIsDigital(e.target.checked)} className="rounded text-brand-500 bg-[#0b0c14] border-white/10" />
                    <span>Is Digital PDF Available?</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400">
                    <input type="checkbox" checked={isDownloadable} onChange={(e) => setIsDownloadable(e.target.checked)} className="rounded text-brand-500 bg-[#0b0c14] border-white/10" />
                    <span>Allow eBook Downloading?</span>
                  </label>
                </div>

                {uploadProgress && (
                  <div className="text-[10px] text-brand-500 font-semibold">{uploadProgress}</div>
                )}

                <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCrudModal(false)}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-transparent py-2.5 px-4 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2.5 px-6 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : 'Save Book'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SUCCESS DIALOG MODAL */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11131f] p-6 shadow-2xl backdrop-blur-md text-center"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 mb-4">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 mb-2">Success</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">{successMsg}</p>
              
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 transition-colors text-xs"
              >
                Okay
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
