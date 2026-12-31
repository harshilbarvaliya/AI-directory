import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Inbox, Wrench, FolderTree, Users, CreditCard,
  Search, ExternalLink, CheckCircle2, Clock3, Lock, Pencil,
  ShieldCheck, BadgeDollarSign, ChevronRight, ChevronDown, Mail, LogOut, MoreHorizontal, ArrowLeft,
  Bold, Italic, Underline, Strikethrough, Link2, List, ListOrdered, Quote, Code, Eye, Trash2,
  Download, Copy, Crop, X, Plus, FileText, Image as ImageIcon, Maximize2, Minimize2, UserRound,
  Table, Minus, Undo2, Redo2, Sparkles
} from 'lucide-react';
import { tools, categories, founderPricingPlans } from '../data/mockData';
import { blogCategories } from '../data/blogData';
import { industriesMeta } from '../data/industriesData';
import { apiFetch, getLocalSession, setLocalSession } from '../utils/api';
import { MAIN_SITE_URL } from '../utils/adminHost';
import { clearCatalogOverridesCache, getMergedBlogArticles, getMergedPricingPlans, getMergedToolsList } from '../utils/catalogOverrides';
import { htmlToMarkdown, markdownToEditableHtml, renderMarkdown } from '../utils/renderMarkdown';

const navGroups = [
  {
    title: 'Core',
    items: [
      { key: 'Overview', label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
      { key: 'Submissions', label: 'Submissions', to: '/submissions', icon: Inbox },
      { key: 'Messages', label: 'Messages', to: '/messages', icon: Mail }
    ]
  },
  {
    title: 'Directory',
    items: [
      { key: 'Tools', label: 'Tools', to: '/tools', icon: Wrench },
      { key: 'Admin Tools', label: 'Admin Tools', to: '/admin-tools', icon: Plus },
      { key: 'Categories', label: 'Tool Categories', to: '/categories', icon: FolderTree }
    ]
  },
  {
    title: 'Editorial',
    items: [
      { key: 'Blogs', label: 'Blogs', to: '/blogs', icon: FileText },
      { key: 'BlogCategory', label: 'Blog Categories', to: '/blog-categories', icon: FolderTree },
      { key: 'AddAuthor', label: 'Authors', to: '/authors', icon: UserRound }
    ]
  },
  {
    title: 'Accounts & Billing',
    items: [
      { key: 'Users & Founders', label: 'Users & Founders', to: '/users', icon: Users },
      { key: 'Plans & Payments', label: 'Plans & Payments', to: '/plans', icon: CreditCard },
      { key: 'Payment History', label: 'Payment History', to: '/payment-history', icon: BadgeDollarSign }
    ]
  }
];

export default function AdminPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [readMessageIds, setReadMessageIds] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('admin-read-message-ids') || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  });
  const [toolOverrides, setToolOverrides] = useState({});
  const [categoryOverrides, setCategoryOverrides] = useState({});
  const [blogPosts, setBlogPosts] = useState({});
  const [authorsMap, setAuthorsMap] = useState({});
  const [pricingPlansMap, setPricingPlansMap] = useState({});
  const [paymentLogs, setPaymentLogs] = useState([]);
  const [blogCategoriesList, setBlogCategoriesList] = useState(() =>
    blogCategories
      .filter(c => c !== 'All guides')
      .map(name => ({
        category_id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
        name
      }))
  );
  const [actionNotice, setActionNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  const isNewTool = /^\/(tools|admin-tools)\/new\/?$/.test(pathname);
  const isNewBlog = /^\/blogs\/new\/?$/.test(pathname);
  const isNewBlogCategory = /^\/blog-categories\/new\/?$/.test(pathname);
  const isNewAuthor = /^\/authors\/new\/?$/.test(pathname);
  const toolEditMatch = pathname.match(/^\/tools\/([^/]+)\/edit\/?$/);
  const catEditMatch = pathname.match(/^\/categories\/([^/]+)\/edit\/?$/);
  const blogEditMatch = pathname.match(/^\/blogs\/([^/]+)\/edit\/?$/);
  const blogCategoryEditMatch = pathname.match(/^\/blog-categories\/([^/]+)\/edit\/?$/);
  const authorEditMatch = pathname.match(/^\/authors\/([^/]+)\/edit\/?$/);

  const [toolState, setToolState] = useState(() =>
    Object.fromEntries(tools.map(t => [t.id, { published: true, verified: t.verified, sponsored: t.sponsored, featured: t.featured }]))
  );

  const allTools = useMemo(
    () => getMergedToolsList(toolOverrides, toolState),
    [toolOverrides, toolState]
  );
  const allAuthors = useMemo(
    () => Object.values(authorsMap || {}),
    [authorsMap]
  );
  const allBlogs = useMemo(
    () => getMergedBlogArticles(blogPosts, authorsMap).filter(b => !b.deleted),
    [blogPosts, authorsMap]
  );

  const editingTool = useMemo(
    () => (
      toolEditMatch
        ? allTools.find(t => t.slug === toolEditMatch[1] || toolOverrides[t.id]?.extra_json?.slug === toolEditMatch[1]) || null
        : null
    ),
    [toolEditMatch?.[1], allTools, toolOverrides]
  );
  const editingCategory = useMemo(
    () => (
      catEditMatch
        ? categories.find(c => c.slug === catEditMatch[1] || categoryOverrides[c.id]?.extra_json?.slug === catEditMatch[1]) || null
        : null
    ),
    [catEditMatch?.[1], categoryOverrides]
  );
  const editingBlog = useMemo(
    () => (
      blogEditMatch
        ? allBlogs.find(b => b.slug === blogEditMatch[1] || b.id === blogEditMatch[1]) || null
        : null
    ),
    [blogEditMatch?.[1], allBlogs]
  );
  const editingBlogCategory = useMemo(
    () => (blogCategoryEditMatch ? blogCategoriesList.find(c => c.category_id === blogCategoryEditMatch[1]) || null : null),
    [blogCategoryEditMatch?.[1], blogCategoriesList]
  );
  const editingAuthor = useMemo(
    () => (authorEditMatch ? authorsMap[authorEditMatch[1]] || null : null),
    [authorEditMatch?.[1], authorsMap]
  );

  const active = useMemo(() => {
    if (pathname.startsWith('/admin-tools')) return 'Admin Tools';
    if (pathname.startsWith('/tools')) return 'Tools';
    if (pathname.startsWith('/categories')) return 'Categories';
    if (pathname.startsWith('/blog-categories')) return 'BlogCategory';
    if (pathname.startsWith('/blogs')) return 'Blogs';
    if (pathname.startsWith('/authors')) return 'AddAuthor';
    if (pathname.startsWith('/submissions')) return 'Submissions';
    if (pathname.startsWith('/messages')) return 'Messages';
    if (pathname.startsWith('/users')) return 'Users & Founders';
    if (pathname.startsWith('/payment-history')) return 'Payment History';
    if (pathname.startsWith('/plans')) return 'Plans & Payments';
    return 'Overview';
  }, [pathname]);

  const unreadMessagesCount = useMemo(
    () => messages.filter(m => !readMessageIds.includes(m.id)).length,
    [messages, readMessageIds]
  );
  const pendingSubmissionsCount = useMemo(
    () => submissions.filter(s => s.status === 'Pending review').length,
    [submissions]
  );

  useEffect(() => {
    if (active !== 'Messages' || messages.length === 0) return;
    const allIds = messages.map(m => m.id);
    const hasUnread = allIds.some(id => !readMessageIds.includes(id));
    if (!hasUnread) return;
    const merged = Array.from(new Set([...readMessageIds, ...allIds]));
    setReadMessageIds(merged);
    try {
      localStorage.setItem('admin-read-message-ids', JSON.stringify(merged));
    } catch {
      // ignore storage quota errors
    }
  }, [active, messages, readMessageIds]);

  const sessionUser = getLocalSession();

  useEffect(() => {
    let cancelled = false;
    apiFetch('/api/admin/overview')
      .then((data) => {
        if (cancelled) return;
        setSubmissions(data.submissions || []);
        setUsersList(data.users || []);
        setMessages(data.messages || []);
        if (Array.isArray(data.toolFlags) && data.toolFlags.length > 0) {
          setToolState((prev) => {
            const next = { ...prev };
            for (const flag of data.toolFlags) {
              next[flag.tool_id] = {
                published: Boolean(flag.published),
                verified: Boolean(flag.verified),
                sponsored: Boolean(flag.sponsored),
                featured: Boolean(flag.featured)
              };
            }
            return next;
          });
        }
        const tMap = {};
        for (const row of data.toolOverrides || []) tMap[row.tool_id] = row;
        setToolOverrides(tMap);

        const cMap = {};
        for (const row of data.categoryOverrides || []) cMap[row.category_id] = row;
        setCategoryOverrides(cMap);

        const bMap = {};
        for (const row of data.blogPosts || []) bMap[row.blog_id] = row;
        setBlogPosts(bMap);

        const aMap = {};
        for (const row of data.authors || []) aMap[row.author_id] = row;
        setAuthorsMap(aMap);

        if (Array.isArray(data.blogCategories) && data.blogCategories.length > 0) {
          setBlogCategoriesList(data.blogCategories);
        }

        const pMap = {};
        for (const row of data.pricingPlans || []) pMap[row.plan_id] = row;
        setPricingPlansMap(pMap);
        setPaymentLogs(data.paymentLogs || []);

        setAuthRequired(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          setAuthRequired(true);
        } else {
          setActionNotice(err.message || 'Could not load admin data.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  // Keep submissions and contact messages live without requiring a manual page reload
  useEffect(() => {
    if (loading || authRequired) return undefined;
    let cancelled = false;
    let inFlight = false;
    let lastFetchedAt = 0;

    const refreshInbox = () => {
      const now = Date.now();
      if (inFlight || now - lastFetchedAt < 3000) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      inFlight = true;
      lastFetchedAt = now;
      apiFetch('/api/admin/overview?scope=inbox')
        .then((data) => {
          if (cancelled) return;
          if (Array.isArray(data.submissions)) setSubmissions(data.submissions);
          if (Array.isArray(data.messages)) setMessages(data.messages);
        })
        .catch(() => {
          // Ignore background polling errors so active editing is never interrupted
        })
        .finally(() => {
          inFlight = false;
        });
    };

    if (active === 'Submissions' || active === 'Messages' || active === 'Overview') {
      refreshInbox();
    }

    const intervalId = window.setInterval(refreshInbox, 20000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refreshInbox();
    };
    window.addEventListener('focus', refreshInbox);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshInbox);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loading, authRequired, active]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => { });
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => { });
    }
  };

  const handleLogout = async () => {
    try { await apiFetch('/api/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    setLocalSession(null);
    window.location.href = '/login';
  };

  const selectMenu = (key) => {
    setActive(key);
    setActionNotice('');
    setMobileOpen(false);
  };

  const updateSubmission = async (id, status, details = null) => {
    const previous = submissions;
    setSubmissions(rows => rows.map(row => row.id === id ? { ...row, status } : row));
    try {
      const res = await apiFetch('/api/admin/submissions', {
        method: 'PATCH',
        body: JSON.stringify({ id, status, ...(details ? { details } : {}) })
      });
      if (res.submission) {
        setSubmissions(rows => rows.map(row => row.id === id ? res.submission : row));
      }
      if (res.toolOverride) {
        setToolOverrides(prev => ({ ...prev, [res.toolOverride.tool_id]: res.toolOverride }));
      }
      if (res.toolFlag) {
        setToolState(prev => ({
          ...prev,
          [res.toolFlag.tool_id]: {
            published: Boolean(res.toolFlag.published),
            verified: Boolean(res.toolFlag.verified),
            sponsored: Boolean(res.toolFlag.sponsored),
            featured: Boolean(res.toolFlag.featured)
          }
        }));
      }
      clearCatalogOverridesCache();
      setActionNotice(
        status === 'Approved'
          ? `Submission #${id} approved and published live to Tools!`
          : details
            ? `Submission #${id} details saved.`
            : `Submission #${id} updated to "${status}".`
      );
      return res;
    } catch (err) {
      setSubmissions(previous);
      setActionNotice(err.message || 'Failed to update submission.');
      return null;
    }
  };

  const deleteSubmission = async (id, toolName) => {
    const previous = submissions;
    setSubmissions(rows => rows.filter(row => row.id !== id));
    try {
      const res = await apiFetch('/api/admin/submissions', {
        method: 'DELETE',
        body: JSON.stringify({ id })
      });
      if (res.deletedToolId) {
        setToolOverrides(prev => {
          const next = { ...prev };
          delete next[res.deletedToolId];
          return next;
        });
        setToolState(prev => {
          const next = { ...prev };
          delete next[res.deletedToolId];
          return next;
        });
      }
      clearCatalogOverridesCache();
      setActionNotice(`Deleted "${toolName || `Submission #${id}`}" completely.`);
      return true;
    } catch (err) {
      setSubmissions(previous);
      setActionNotice(err.message || 'Failed to delete submission.');
      return false;
    }
  };

  const deleteTool = async (toolId, toolName) => {
    try {
      await apiFetch('/api/admin/tools', {
        method: 'DELETE',
        body: JSON.stringify({ toolId })
      });
      setToolOverrides(prev => {
        const next = { ...prev };
        delete next[toolId];
        return next;
      });
      setToolState(prev => {
        const next = { ...prev };
        delete next[toolId];
        return next;
      });
      clearCatalogOverridesCache();
      setActionNotice(`Deleted "${toolName || toolId}" from directory.`);
      return true;
    } catch (err) {
      setActionNotice(err.message || 'Failed to delete tool.');
      return false;
    }
  };

  const toggleTool = async (id, key) => {
    const updated = { ...toolState[id], [key]: !toolState[id][key] };
    setToolState(current => ({ ...current, [id]: updated }));
    try {
      await apiFetch('/api/admin/tools', {
        method: 'PATCH',
        body: JSON.stringify({ toolId: id, ...updated })
      });
    } catch (err) {
      setToolState(current => ({ ...current, [id]: { ...current[id], [key]: !updated[key] } }));
      setActionNotice(err.message || 'Failed to save tool flag.');
    }
  };

  const saveToolContent = async ({ flags, ...payload }) => {
    setSaving(true);
    try {
      const [contentRes] = await Promise.all([
        apiFetch('/api/admin/tools', {
          method: 'PUT',
          body: JSON.stringify(payload)
        }),
        apiFetch('/api/admin/tools', {
          method: 'PATCH',
          body: JSON.stringify({ toolId: payload.toolId, ...flags })
        })
      ]);
      setToolOverrides(prev => ({ ...prev, [payload.toolId]: contentRes.override }));
      setToolState(prev => ({ ...prev, [payload.toolId]: flags }));
      clearCatalogOverridesCache();
      setActionNotice(`Updated "${payload.name}" content, fields, and SEO metadata.`);
      navigate('/tools');
    } catch (err) {
      setActionNotice(err.message || 'Failed to save tool changes.');
    } finally {
      setSaving(false);
    }
  };

  const saveCategoryContent = async (payload) => {
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/categories', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setCategoryOverrides(prev => ({ ...prev, [payload.categoryId]: res.override }));
      clearCatalogOverridesCache();
      setActionNotice(`Updated "${payload.name}" category content & SEO metadata.`);
      navigate('/categories');
    } catch (err) {
      setActionNotice(err.message || 'Failed to save category changes.');
    } finally {
      setSaving(false);
    }
  };

  const saveBlogPost = async (payload) => {
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/blogs', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setBlogPosts(prev => ({ ...prev, [payload.blogId]: res.post }));
      clearCatalogOverridesCache();
      setActionNotice(`Saved blog "${payload.title}" to Neon PostgreSQL.`);
      navigate('/blogs');
    } catch (err) {
      setActionNotice(err.message || 'Failed to save blog post.');
    } finally {
      setSaving(false);
    }
  };

  const toggleBlogPublished = async (blog) => {
    const nextPublished = !(blog.published !== false);
    const payload = {
      blogId: blog.id || blog.slug,
      slug: blog.slug,
      title: blog.title,
      excerpt: blog.excerpt,
      category: blog.category,
      author: blog.author,
      published: nextPublished,
      featured: Boolean(blog.featured),
      metaTitle: blog.metaTitle || '',
      metaDescription: blog.metaDescription || '',
      extra: {
        date: blog.date,
        readTime: blog.readTime,
        authorBio: blog.authorBio || '',
        coverImage: blog.coverImage || '',
        coverMeta: blog.coverMeta || null,
        accent: blog.accent || 'indigo',
        icon: blog.icon || 'sparkles',
        logos: blog.logos || [],
        intro: blog.intro || '',
        content: blog.content || '',
        points: blog.points || [],
        calloutTitle: blog.calloutTitle || '',
        calloutText: blog.calloutText || '',
        faqs: blog.faqs || [],
        metaKeywords: blog.metaKeywords || ''
      }
    };
    try {
      const res = await apiFetch('/api/admin/blogs', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setBlogPosts(prev => ({ ...prev, [payload.blogId]: res.post }));
      clearCatalogOverridesCache();
      setActionNotice(`"${blog.title}" set to ${nextPublished ? 'LIVE' : 'DRAFT'}.`);
    } catch (err) {
      setActionNotice(err.message || 'Failed to update blog status.');
    }
  };

  const deleteBlogPost = async (blog) => {
    const blogId = blog.id || blog.slug;
    try {
      const res = await apiFetch('/api/admin/blogs', {
        method: 'PUT',
        body: JSON.stringify({
          blogId,
          slug: blog.slug,
          title: blog.title,
          excerpt: blog.excerpt,
          category: blog.category,
          author: blog.author,
          published: false,
          featured: false,
          extra: { deleted: true }
        })
      });
      setBlogPosts(prev => ({ ...prev, [blogId]: res.post }));
      clearCatalogOverridesCache();
      setActionNotice(`Deleted "${blog.title}".`);
    } catch (err) {
      setActionNotice(err.message || 'Failed to delete blog post.');
    }
  };

  const saveBlogCategory = async ({ categoryId, name }) => {
    const cleanName = String(name || '').trim();
    if (!cleanName) return;
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/blog-categories', {
        method: 'PUT',
        body: JSON.stringify({ categoryId, name: cleanName })
      });
      if (res.category) {
        setBlogCategoriesList(prev => {
          const exists = prev.some(c => c.category_id === res.category.category_id);
          return exists
            ? prev.map(c => c.category_id === res.category.category_id ? res.category : c)
            : [...prev, res.category];
        });
        clearCatalogOverridesCache();
        setActionNotice(`Saved blog category "${res.category.name}".`);
        navigate('/blog-categories');
      }
    } catch (err) {
      setActionNotice(err.message || 'Failed to save blog category.');
    } finally {
      setSaving(false);
    }
  };

  const deleteBlogCategory = async (cat) => {
    if (!cat?.category_id) return;
    try {
      await apiFetch('/api/admin/blog-categories', {
        method: 'DELETE',
        body: JSON.stringify({ categoryId: cat.category_id })
      });
      setBlogCategoriesList(prev => prev.filter(c => c.category_id !== cat.category_id));
      clearCatalogOverridesCache();
      setActionNotice(`Removed blog category "${cat.name}".`);
    } catch (err) {
      setActionNotice(err.message || 'Failed to remove blog category.');
    }
  };

  const saveAuthor = async (payload) => {
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/authors', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setAuthorsMap(prev => ({ ...prev, [payload.authorId]: res.author }));
      clearCatalogOverridesCache();
      setActionNotice(`Saved author "${payload.name}".`);
      navigate('/authors');
    } catch (err) {
      setActionNotice(err.message || 'Failed to save author.');
    } finally {
      setSaving(false);
    }
  };

  const deleteAuthor = async (author) => {
    const authorId = author.author_id;
    try {
      await apiFetch('/api/admin/authors', {
        method: 'DELETE',
        body: JSON.stringify({ authorId })
      });
      setAuthorsMap(prev => {
        const next = { ...prev };
        delete next[authorId];
        return next;
      });
      clearCatalogOverridesCache();
      setActionNotice(`Deleted author "${author.name}".`);
    } catch (err) {
      setActionNotice(err.message || 'Failed to delete author.');
    }
  };

  const requestDeleteSubmission = (id, toolName) => new Promise((resolve) => {
    setDeleteConfirm({
      title: 'Delete Submission?',
      itemName: toolName || `Submission #${id}`,
      message: 'This will permanently delete the submission and any linked tool listing from the directory.',
      onConfirm: async () => {
        const ok = await deleteSubmission(id, toolName);
        resolve(Boolean(ok));
      },
      onCancel: () => resolve(false)
    });
  });

  const requestDeleteBlogPost = (blog) => {
    setDeleteConfirm({
      title: 'Delete Blog Post?',
      itemName: blog.title || blog.slug,
      message: 'This blog post will be removed from the live blog library.',
      onConfirm: () => deleteBlogPost(blog)
    });
  };

  const requestDeleteBlogCategory = (cat) => {
    setDeleteConfirm({
      title: 'Delete Blog Category?',
      itemName: cat.name,
      message: 'This category will be removed from the blog filter and editor dropdown.',
      onConfirm: () => deleteBlogCategory(cat)
    });
  };

  const requestDeleteAuthor = (author) => {
    setDeleteConfirm({
      title: 'Delete Author?',
      itemName: author.name,
      message: 'This author profile will be permanently deleted.',
      onConfirm: () => deleteAuthor(author)
    });
  };

  const deleteUser = async (u) => {
    const previous = usersList;
    setUsersList(rows => rows.filter(row => row.id !== u.id));
    try {
      await apiFetch('/api/admin/overview', {
        method: 'DELETE',
        body: JSON.stringify({ userId: u.id })
      });
      setActionNotice(`Deleted user "${u.email}".`);
    } catch (err) {
      setUsersList(previous);
      setActionNotice(err.message || 'Failed to delete user.');
    }
  };

  const requestDeleteUser = (u) => {
    setDeleteConfirm({
      title: 'Delete User Account?',
      itemName: `${u.name} (${u.email})`,
      message: 'This user account will be permanently deleted from Neon PostgreSQL.',
      onConfirm: () => deleteUser(u)
    });
  };

  const deleteMessage = async (m) => {
    const previous = messages;
    setMessages(rows => rows.filter(row => row.id !== m.id));
    setReadMessageIds(prev => prev.filter(id => id !== m.id));
    try {
      await apiFetch('/api/admin/overview', {
        method: 'DELETE',
        body: JSON.stringify({ messageId: m.id })
      });
      setActionNotice(`Deleted message from "${m.name || m.email}".`);
    } catch (err) {
      setMessages(previous);
      setActionNotice(err.message || 'Failed to delete message.');
    }
  };

  const requestDeleteMessage = (m) => {
    setDeleteConfirm({
      title: 'Delete Contact Message?',
      itemName: `${m.name || 'Sender'} (${m.email || 'no email'}) — ${m.subject || 'Inquiry'}`,
      message: 'This contact message will be permanently deleted from Neon PostgreSQL.',
      onConfirm: () => deleteMessage(m)
    });
  };

  const savePricingPlan = async (payload) => {
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/plans', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      if (res.plan) {
        setPricingPlansMap(prev => ({ ...prev, [payload.planId]: res.plan }));
        clearCatalogOverridesCache();
        setActionNotice(`Saved plan "${res.plan.name || payload.name}".`);
        return true;
      }
      return false;
    } catch (err) {
      setActionNotice(err.message || 'Failed to save pricing plan.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const notifyAction = (label) => setActionNotice(`${label} can be managed directly in Neon SQL or via /api/admin.`);

  if (loading) {
    return (
      <div className="page-wrapper container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading Admin workspace…</p>
      </div>
    );
  }

  if (authRequired) {
    return (
      <div className="page-wrapper container" style={{ maxWidth: '520px', paddingTop: '4rem' }}>
        <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '20px', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.12)', color: 'var(--accent-primary)', display: 'grid', placeItems: 'center', margin: '0 auto 1rem' }}>
            <Lock size={22} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Admin Access Required</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
            Sign in with an account that has <code>role = &apos;admin&apos;</code> in your Neon <code>users</code> table to manage tools, categories, and SEO metadata.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary">Sign in to Admin</Link>
            <a href={MAIN_SITE_URL} className="btn btn-secondary">Back to Website</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a href={MAIN_SITE_URL} className="admin-brand" title="Visit Online AI Tools Directory">
          <img src="/assets/brand-logo.webp" alt="AI Tools Directory" className="admin-brand-logo" width="160" height="34" />
        </a>
        <nav aria-label="Admin navigation">
          {navGroups.map((group) => (
            <React.Fragment key={group.title}>
              <div className="admin-nav-group">{group.title}</div>
              {group.items.map(({ key, label, to, icon: Icon, end }) => (
                <NavLink
                  key={key}
                  to={to}
                  end={end}
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={() => setActionNotice('')}
                >
                  <Icon size={17} />{label}
                  {key === 'Submissions' && pendingSubmissionsCount > 0 && <span className="admin-nav-count">{pendingSubmissionsCount}</span>}
                  {key === 'Messages' && unreadMessagesCount > 0 && <span className="admin-nav-count">{unreadMessagesCount}</span>}
                </NavLink>
              ))}
            </React.Fragment>
          ))}
        </nav>
        <div className="admin-sidebar-note">
          <ShieldCheck size={18} />
          <div>
            <strong>Connected to Neon</strong>
            <p>All content edits, SEO metadata, and flags sync live to PostgreSQL.</p>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-kicker">Online AI Tools Directory · Admin Portal</span>
            <h1>
              {isNewTool
                ? 'Add New Tool'
                : isNewBlog
                  ? 'New Blog Post'
                  : isNewBlogCategory
                    ? 'Blog Categories'
                    : isNewAuthor
                      ? 'Authors'
                      : editingTool
                        ? `Update Tool · ${editingTool.name}`
                        : editingCategory
                          ? `Update Category · ${editingCategory.name}`
                          : editingBlog
                            ? 'Edit Blog Post'
                            : editingBlogCategory
                              ? `Update Blog Category · ${editingBlogCategory.name}`
                              : editingAuthor
                                ? `Update Author · ${editingAuthor.name}`
                                : (navGroups.flatMap(g => g.items).find(i => i.key === active)?.label || active)}
            </h1>
          </div>
          <div className="admin-topbar-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Logout
            </button>
            <div className="admin-user">
              <div>{(sessionUser?.name || 'A').charAt(0).toUpperCase()}</div>
              <span>{sessionUser?.name || 'Admin'}</span>
            </div>
          </div>
        </header>

        {actionNotice && (
          <div className="admin-notice" role="status">
            <span>{actionNotice}</span>
            <button type="button" onClick={() => setActionNotice('')} aria-label="Dismiss notice">×</button>
          </div>
        )}

        {isNewTool ? (
          <UpdateToolView
            key="new-tool"
            isNew
            tool={{
              id: '',
              name: '',
              slug: '',
              tagline: '',
              category: categories[0]?.name || 'Productivity & Research',
              categorySlug: categories[0]?.slug || 'productivity-search',
              websiteUrl: '',
              pricingType: 'Freemium',
              startingPrice: 'Free',
              features: [],
              tasks: [],
              pros: [],
              cons: [],
              bestFor: '',
              notIdealFor: ''
            }}
            override={null}
            flags={{ published: true, verified: false, sponsored: false, featured: false }}
            saving={saving}
            onSave={saveToolContent}
          />
        ) : editingTool ? (
          <UpdateToolView
            key={editingTool.id}
            tool={editingTool}
            override={toolOverrides[editingTool.id]}
            flags={toolState[editingTool.id]}
            saving={saving}
            onSave={saveToolContent}
          />
        ) : isNewBlog ? (
          <UpdateBlogView
            key="new-blog"
            isNew
            blog={{
              id: '',
              slug: '',
              title: '',
              excerpt: '',
              category: blogCategoriesList[0]?.name || 'Buying guides',
              date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
              readTime: '6 min read',
              author: 'Online AI Tools Directory Editorial',
              authorBio: 'Independent Online AI Tools Directory editorial team reviewing software workflows, pricing models, and practical tool trade-offs.',
              accent: 'indigo',
              icon: 'sparkles',
              logos: [],
              coverImage: '',
              intro: '',
              content: '',
              points: [''],
              faqs: [{ q: '', a: '' }],
              published: false,
              featured: false
            }}
            authors={allAuthors}
            blogCategoryOptions={blogCategoriesList.map(c => c.name)}
            saving={saving}
            onSave={saveBlogPost}
          />
        ) : editingBlog ? (
          <UpdateBlogView
            key={editingBlog.id || editingBlog.slug}
            blog={editingBlog}
            authors={allAuthors}
            blogCategoryOptions={blogCategoriesList.map(c => c.name)}
            saving={saving}
            onSave={saveBlogPost}
          />
        ) : isNewBlogCategory ? (
          <UpdateBlogCategoryView
            key="new-blog-category"
            isNew
            category={{ category_id: '', name: '' }}
            saving={saving}
            onSave={saveBlogCategory}
          />
        ) : editingBlogCategory ? (
          <UpdateBlogCategoryView
            key={editingBlogCategory.category_id}
            category={editingBlogCategory}
            saving={saving}
            onSave={saveBlogCategory}
          />
        ) : isNewAuthor ? (
          <UpdateAuthorView
            key="new-author"
            isNew
            author={{ author_id: '', name: '', bio: '', avatar: '' }}
            saving={saving}
            onSave={saveAuthor}
          />
        ) : editingAuthor ? (
          <UpdateAuthorView
            key={editingAuthor.author_id}
            author={editingAuthor}
            saving={saving}
            onSave={saveAuthor}
          />
        ) : editingCategory ? (
          <UpdateCategoryView
            key={editingCategory.id}
            category={editingCategory}
            override={categoryOverrides[editingCategory.id]}
            saving={saving}
            onSave={saveCategoryContent}
          />
        ) : (
          <>
            {active === 'Overview' && (
              <>
                <section className="admin-stats">
                  <Stat icon={Wrench} label="Published tools" value={Object.values(toolState).filter(s => s.published).length} detail={`${tools.length} total catalog items`} tone="purple" />
                  <Stat icon={FolderTree} label="Categories" value={categories.length} detail={`${Object.keys(categoryOverrides).length} custom SEO overrides`} tone="blue" />
                  <Stat icon={Clock3} label="Pending submissions" value={submissions.filter(s => s.status !== 'Approved' && s.status !== 'Rejected').length} detail={`${submissions.length} total submitted`} tone="amber" />
                  <Stat icon={CheckCircle2} label="Users & Messages" value={`${usersList.length} / ${messages.length}`} detail="Registered users / inquiries" tone="green" />
                </section>
                <div className="admin-grid-two">
                  <section className="admin-card">
                    <div className="admin-card-head">
                      <div>
                        <h2>Recent submissions</h2>
                        <p>Latest founder submissions stored in Neon PostgreSQL.</p>
                      </div>
                      <Link to="/submissions" className="btn btn-secondary btn-sm">
                        All submissions <ChevronRight size={14} />
                      </Link>
                    </div>
                    <SubmissionsTable rows={submissions.slice(0, 5)} onUpdate={updateSubmission} compact />
                  </section>
                  <section className="admin-card">
                    <div className="admin-card-head">
                      <div>
                        <h2>Quick Content &amp; SEO</h2>
                        <p>Manage website copy &amp; meta tags</p>
                      </div>
                    </div>
                    <div className="admin-quick-links">
                      <Link to="/tools">
                        <div><strong>Manage Tools &amp; Meta Tags</strong><small>{tools.length} tools · {Object.keys(toolOverrides).length} edited</small></div>
                        <ChevronRight size={16} />
                      </Link>
                      <Link to="/categories">
                        <div><strong>Manage Categories &amp; Meta Tags</strong><small>{categories.length} categories · {Object.keys(categoryOverrides).length} edited</small></div>
                        <ChevronRight size={16} />
                      </Link>
                      <Link to="/messages">
                        <div><strong>Review Contact Inquiries</strong><small>{messages.length} messages</small></div>
                        <ChevronRight size={16} />
                      </Link>
                    </div>
                  </section>
                </div>
              </>
            )}

            {active === 'Tools' && (
              <ToolsTableView
                toolsList={allTools}
                states={toolState}
                overrides={toolOverrides}
                submissions={submissions}
                toggle={toggleTool}
                onDelete={deleteTool}
                title="Tools"
                subtitle="Manage all tools, content, Meta Title, Meta Description, and LIVE/OFFLINE status."
                addNewTo="/tools/new"
              />
            )}

            {active === 'Admin Tools' && (
              <ToolsTableView
                toolsList={allTools.filter(t => Boolean(toolOverrides[t.id]?.extra_json?.isCustom))}
                states={toolState}
                overrides={toolOverrides}
                submissions={submissions}
                toggle={toggleTool}
                onDelete={deleteTool}
                title="Admin Tools"
                subtitle="Add new tools directly from Admin and manage your custom-created tools."
                addNewTo="/admin-tools/new"
                emptyMessage="No custom tools added yet. Click '+ Add New Tool' to create one."
              />
            )}

            {active === 'Categories' && (
              <CategoriesTableView
                overrides={categoryOverrides}
              />
            )}

            {active === 'Blogs' && (
              <BlogsTableView
                blogs={allBlogs}
                blogCategoriesList={blogCategoriesList}
                onTogglePublished={toggleBlogPublished}
                onDelete={requestDeleteBlogPost}
              />
            )}

            {active === 'BlogCategory' && (
              <BlogCategoriesTableView
                categories={blogCategoriesList}
                onDelete={requestDeleteBlogCategory}
              />
            )}

            {active === 'AddAuthor' && (
              <AuthorsTableView
                authors={allAuthors}
                onDelete={requestDeleteAuthor}
              />
            )}

            {active === 'Submissions' && (
              <SubmissionsFullView rows={submissions} onUpdate={updateSubmission} onDelete={requestDeleteSubmission} />
            )}

            {active === 'Messages' && <MessagesAdmin rows={messages} onDelete={requestDeleteMessage} />}
            {active === 'Users & Founders' && (
              <UsersAdmin
                rows={usersList}
                currentUserId={sessionUser?.id}
                onNotice={notifyAction}
                onDelete={requestDeleteUser}
              />
            )}
            {active === 'Plans & Payments' && (
              <PlansAdmin
                plans={getMergedPricingPlans(pricingPlansMap)}
                saving={saving}
                onSavePlan={savePricingPlan}
              />
            )}
            {active === 'Payment History' && (
              <PaymentHistoryAdmin logs={paymentLogs} />
            )}
          </>
        )}
      </div>

      {deleteConfirm && (
        <div
          className="admin-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-title"
          onClick={() => {
            if (deleting) return;
            deleteConfirm.onCancel?.();
            setDeleteConfirm(null);
          }}
        >
          <div className="admin-confirm-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-confirm-icon">
              <Trash2 size={22} />
            </div>
            <h3 id="admin-confirm-title">{deleteConfirm.title}</h3>
            <p className="admin-confirm-target">&ldquo;{deleteConfirm.itemName}&rdquo;</p>
            <p className="admin-confirm-desc">{deleteConfirm.message}</p>
            <div className="admin-confirm-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={deleting}
                onClick={() => {
                  deleteConfirm.onCancel?.();
                  setDeleteConfirm(null);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-sm admin-btn-danger"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    await deleteConfirm.onConfirm?.();
                  } finally {
                    setDeleting(false);
                    setDeleteConfirm(null);
                  }
                }}
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToolsTableView({
  toolsList = tools,
  states,
  overrides,
  submissions = [],
  toggle,
  onDelete,
  title = 'Tools',
  subtitle = 'Manage all tools, content, Meta Title, Meta Description, and LIVE/OFFLINE status.',
  addNewTo = '/tools/new',
  emptyMessage = 'No tools match your filters.'
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [pricingFilter, setPricingFilter] = useState('All');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return toolsList.filter(t => {
      const ov = overrides[t.id];
      const ex = ov?.extra_json || {};
      const name = ov?.name || t.name;
      const pricing = ex.pricing || t.pricingType || t.pricing || 'Freemium';
      const catSlug = ex.categorySlug || t.categorySlug;
      const isLive = Boolean(states[t.id]?.published ?? t.published ?? true);
      const isPromoted = Boolean(states[t.id]?.sponsored ?? t.sponsored ?? false);
      if (statusFilter === 'LIVE' && !isLive) return false;
      if (statusFilter === 'OFFLINE' && isLive) return false;
      if (statusFilter === 'PROMOTED' && !isPromoted) return false;
      if (categoryFilter !== 'All' && catSlug !== categoryFilter) return false;
      if (pricingFilter !== 'All' && pricing !== pricingFilter) return false;
      return `${name} ${t.category} ${ex.addedBy || ''}`.toLowerCase().includes(query.toLowerCase());
    });
  }, [toolsList, query, statusFilter, categoryFilter, pricingFilter, states, overrides]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to={addNewTo} className="btn btn-primary btn-sm">
            <Plus size={14} /> Add New Tool
          </Link>
          <label className="admin-entries-select">
            Show
          <select value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
            entries
          </label>
        </div>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="Search Tools..." />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} aria-label="Filter by status">
          <option value="All">All Status</option>
          <option value="LIVE">LIVE</option>
          <option value="OFFLINE">OFFLINE</option>
          <option value="PROMOTED">PROMOTED</option>
        </select>
        <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1); }} aria-label="Filter by category">
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={pricingFilter} onChange={e => { setPricingFilter(e.target.value); setPage(1); }} aria-label="Filter by pricing">
          <option value="All">All Pricing</option>
          <option value="Free">Free</option>
          <option value="Freemium">Freemium</option>
          <option value="Free Trial">Free Trial</option>
          <option value="Paid">Paid</option>
        </select>
      </div>

      <div className="table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Logo</th>
              <th>Tool Name</th>
              <th>Category</th>
              <th>LIVE OR OFFLINE</th>
              <th>Promoted</th>
              <th>Payment Source</th>
              <th>Add By</th>
              <th>Created Date</th>
              <th>Updated Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  {emptyMessage}
                </td>
              </tr>
            ) : rows.map(tool => {
              const ov = overrides[tool.id];
              const ex = ov?.extra_json || {};
              const displayName = ov?.name || tool.name;
              const isLive = Boolean(states[tool.id]?.published);
              const isPromoted = Boolean(states[tool.id]?.sponsored);
              const paymentSource = ex.paymentSource || (isPromoted ? 'Sponsored' : 'Manual');
              const matchedSub = submissions.find(
                s => (s.tool_name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') === tool.id
              );
              const addedBy = ex.addedBy || matchedSub?.founder_name || 'Admin';
              const createdDate = formatAdminDate(ex.createdAt || '2026-01-31');
              const updatedDate = ov?.updated_at ? formatAdminDate(ov.updated_at) : createdDate;
              const rawCat = ex.category || tool.category;
              const displayCat = categories.find(c => c.slug === rawCat || c.id === rawCat)?.name || rawCat;
              return (
                <tr key={tool.id}>
                  <td><img src={ex.logo || tool.logo} alt={displayName} className="admin-table-logo" /></td>
                  <td><Link to={`/tools/${tool.slug}/edit`} className="admin-table-link"><strong>{displayName}</strong></Link></td>
                  <td>{displayCat}</td>
                  <td>
                    <button type="button" className={`admin-status-text ${isLive ? 'is-live' : 'is-offline'}`} onClick={() => toggle(tool.id, 'published')}>
                      {isLive ? 'LIVE' : 'OFFLINE'}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`admin-status-text ${isPromoted ? 'is-live' : ''}`}
                      style={isPromoted ? { background: 'rgba(99, 102, 241, 0.14)', color: '#4f46e5', borderColor: 'rgba(99, 102, 241, 0.35)' } : { opacity: 0.7 }}
                      onClick={() => toggle(tool.id, 'sponsored')}
                      title={isPromoted ? 'Click to remove promotion' : 'Click to promote this tool'}
                    >
                      {isPromoted ? 'PROMOTED' : 'Promote'}
                    </button>
                  </td>
                  <td><span className="admin-payment-text">{paymentSource}</span></td>
                  <td>{addedBy}</td>
                  <td>{createdDate}</td>
                  <td>{updatedDate}</td>
                  <td>
                    <div className="admin-action-wrap">
                      <button type="button" className="admin-dots-btn" onClick={() => setOpenMenuId(openMenuId === tool.id ? null : tool.id)} aria-label={`Actions for ${displayName}`}>
                        <MoreHorizontal size={16} />
                      </button>
                      {openMenuId === tool.id && (
                        <div className="admin-action-menu">
                          <Link to={`/tools/${tool.slug}/edit`} onClick={() => setOpenMenuId(null)}>
                            <Pencil size={13} /> Edit Full Tool &amp; SEO
                          </Link>
                          <button type="button" onClick={() => { setOpenMenuId(null); toggle(tool.id, 'published'); }}>
                            <CheckCircle2 size={13} /> {isLive ? 'Set Offline' : 'Set Live'}
                          </button>
                          <button type="button" onClick={() => { setOpenMenuId(null); toggle(tool.id, 'sponsored'); }}>
                            <Sparkles size={13} /> {isPromoted ? 'Remove Promotion' : 'Promote Tool'}
                          </button>
                          <a href={`${MAIN_SITE_URL}/tool/${tool.slug}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpenMenuId(null)}>
                            <ExternalLink size={13} /> View Live Page
                          </a>
                          {onDelete && (
                            <button
                              type="button"
                              style={{ color: '#e11d48' }}
                              onClick={() => {
                                setOpenMenuId(null);
                                setConfirmText('');
                                setDeleteTarget({ id: tool.id, name: displayName, slug: tool.slug });
                              }}
                            >
                              <Trash2 size={13} /> Delete Tool
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="admin-pagination">
        <span>Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> · Showing {rows.length} of {filtered.length} entries</span>
        <div className="admin-page-btns">
          <button type="button" disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
            <button type="button" key={n} className={n === safePage ? 'active' : ''} onClick={() => setPage(n)}>{n}</button>
          ))}
          <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
        </div>
      </div>

      {deleteTarget && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-tool-title"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 9999
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              background: 'var(--bg-card, #ffffff)',
              borderRadius: '16px',
              border: '1px solid var(--border-medium, #e2e8f0)',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.28)',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem 1.25rem',
                borderBottom: '1px solid var(--border-subtle, #e2e8f0)'
              }}
            >
              <h3 id="delete-tool-title" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#e11d48', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Trash2 size={18} /> Verify Tool Deletion
              </h3>
              <button
                type="button"
                onClick={() => !deleting && setDeleteTarget(null)}
                aria-label="Close"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary, #64748b)',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  borderRadius: '8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '1.15rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                You are about to permanently delete <strong style={{ color: 'var(--text-primary)' }}>{deleteTarget.name}</strong> (<code>{deleteTarget.slug || deleteTarget.id}</code>) from the database.
              </p>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                <span>Type <code>DELETE</code> to confirm:</span>
                <input
                  type="text"
                  value={confirmText}
                  onChange={e => setConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  autoFocus
                  style={{
                    padding: '0.6rem 0.8rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-medium, #cbd5e1)',
                    background: 'var(--bg-elevated, #f8fafc)',
                    color: 'var(--text-primary, #0f172a)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.25rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" disabled={deleting} onClick={() => setDeleteTarget(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={deleting || confirmText.trim().toUpperCase() !== 'DELETE'}
                  style={{
                    background: confirmText.trim().toUpperCase() === 'DELETE' ? '#e11d48' : 'rgba(225, 29, 72, 0.35)',
                    color: '#fff',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: confirmText.trim().toUpperCase() === 'DELETE' && !deleting ? 'pointer' : 'not-allowed'
                  }}
                  onClick={async () => {
                    setDeleting(true);
                    await onDelete(deleteTarget.id, deleteTarget.name);
                    setDeleting(false);
                    setDeleteTarget(null);
                    setConfirmText('');
                  }}
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function CategoriesTableView({ overrides }) {
  const [query, setQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  const filtered = useMemo(() => {
    return categories.filter(c => {
      const ov = overrides[c.id];
      const name = ov?.name || c.name;
      const desc = ov?.description || c.description;
      return `${name} ${desc} ${ov?.meta_title || ''}`.toLowerCase().includes(query.toLowerCase());
    });
  }, [query, overrides]);

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Categories</h2>
          <p>Edit category name, description, Meta Title, and Meta Description.</p>
        </div>
        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{filtered.length} categories</span>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Category..." />
        </div>
      </div>

      <div className="table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Category Name</th>
              <th>Tool Count</th>
              <th>Created Date</th>
              <th>Updated Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => {
              const ov = overrides[row.id];
              const ex = ov?.extra_json || {};
              const name = ov?.name || row.name;
              const status = ex.status || 'ACTIVE';
              const createdDate = formatAdminDate('2026-01-31');
              const updatedDate = ov?.updated_at ? formatAdminDate(ov.updated_at) : createdDate;
              return (
                <tr key={row.id}>
                  <td><Link to={`/categories/${row.slug}/edit`} className="admin-table-link"><strong>{name}</strong></Link></td>
                  <td>{tools.filter(t => t.categorySlug === row.slug).length}</td>
                  <td>{createdDate}</td>
                  <td>{updatedDate}</td>
                  <td><span className={`admin-status-text ${status === 'HIDDEN' ? 'is-offline' : 'is-live'}`}>{status}</span></td>
                  <td>
                    <div className="admin-action-wrap">
                      <button type="button" className="admin-dots-btn" onClick={() => setOpenMenuId(openMenuId === row.id ? null : row.id)} aria-label={`Actions for ${name}`}>
                        <MoreHorizontal size={16} />
                      </button>
                      {openMenuId === row.id && (
                        <div className="admin-action-menu">
                          <Link to={`/categories/${row.slug}/edit`} onClick={() => setOpenMenuId(null)}>
                            <Pencil size={13} /> Edit Content &amp; SEO
                          </Link>
                          <a href={`${MAIN_SITE_URL}/categories/${row.slug}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpenMenuId(null)}>
                            <ExternalLink size={13} /> View Category
                          </a>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function UpdateToolView({ tool, override, flags, saving, onSave, isNew = false, submissionMode = null }) {
  const ex = override?.extra_json || {};
  const defaultMetaTitle = isNew ? '' : `${tool.name}: Features, Pricing and Alternatives`;
  const defaultMetaDesc = isNew ? '' : `${tool.name} overview with key features, pricing, free-trial information, best use cases, limitations and comparable AI tools.`;

  const [logo, setLogo] = useState(ex.logo || tool.logo || '');
  const [screenshot, setScreenshot] = useState(ex.screenshot || tool.screenshot || '');
  const [logoMeta, setLogoMeta] = useState(ex.logoMeta || {
    fileName: `${tool.slug || 'tool'}-logo.webp`,
    alt: isNew ? '' : tool.name,
    caption: isNew ? '' : tool.name,
    sizeText: '—',
    dimensions: '—',
    date: new Date().toLocaleDateString('en-US')
  });
  const [screenshotMeta, setScreenshotMeta] = useState(ex.screenshotMeta || {
    fileName: `${tool.slug || 'tool'}-preview.webp`,
    alt: isNew ? '' : `${tool.name} - ${tool.category || 'AI tool'}`,
    caption: isNew ? '' : tool.name,
    sizeText: '—',
    dimensions: '—',
    date: new Date().toLocaleDateString('en-US')
  });
  const [mediaModalTarget, setMediaModalTarget] = useState(null);
  const [requireWebp, setRequireWebp] = useState(ex.requireWebp ?? (submissionMode ? false : true));
  const [galleryError, setGalleryError] = useState('');
  const [name, setName] = useState(override?.name || tool.name || '');
  const [slug, setSlug] = useState(ex.slug || tool.slug || '');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [websiteUrl, setWebsiteUrl] = useState(ex.websiteUrl || tool.websiteUrl || '');
  const [categorySlug, setCategorySlug] = useState(ex.categorySlug || tool.categorySlug || '');
  const [relatedCategory, setRelatedCategory] = useState(ex.relatedCategory || tool.relatedCategory || '');
  const [industrySlug, setIndustrySlug] = useState(ex.industrySlug || tool.industrySlug || industriesMeta[0]?.slug || '');
  const [startingPrice, setStartingPrice] = useState(ex.startingPrice || tool.startingPrice || '');
  const [couponDeals, setCouponDeals] = useState(ex.couponDeals || '');
  const defaultShortDesc = isNew ? '' : `${tool.name} is an AI product in the ${tool.category.toLowerCase()} category. ${tool.tagline}.`;
  const defaultFullDesc = isNew ? '' : 'This profile brings the main decision points into one place: what the product does, who it may suit, its listed pricing model and the practical limitations to check before signing up.';
  const [tagline, setTagline] = useState(override?.tagline || tool.tagline || '');
  const [shortDescription, setShortDescription] = useState(override?.short_description || tool.shortDescription || defaultShortDesc);
  const [fullDescription, setFullDescription] = useState(override?.full_description || tool.fullDescription || defaultFullDesc);
  const [prosList, setProsList] = useState(() => {
    const initial = ex.pros || tool.pros || tool.features?.slice(0, 3) || [];
    return initial.length > 0 ? initial : [''];
  });
  const [consList, setConsList] = useState(() => {
    const initial = ex.cons || tool.cons || [tool.notIdealFor, 'Pricing, usage limits and feature access can vary by plan or region.'].filter(Boolean);
    return initial.length > 0 ? initial : [''];
  });
  const [keyFeaturesText, setKeyFeaturesText] = useState((ex.features || tool.features || []).join('\n'));
  const [faqItems, setFaqItems] = useState(() => {
    if (Array.isArray(ex.faqs) && ex.faqs.length > 0) return ex.faqs;
    if (Array.isArray(tool.faqs) && tool.faqs.length > 0) return tool.faqs;
    return [{ q: '', a: '' }];
  });
  const [keyFeatureItems, setKeyFeatureItems] = useState(() => {
    if (Array.isArray(ex.keyFeatures) && ex.keyFeatures.length > 0) return ex.keyFeatures;
    if (Array.isArray(tool.keyFeatures) && tool.keyFeatures.length > 0) return tool.keyFeatures;
    if (Array.isArray(tool.features) && tool.features.length > 0) {
      return tool.features.map(f => ({ title: f, description: '' }));
    }
    return [{ title: '', description: '' }];
  });
  const [useCaseList, setUseCaseList] = useState(() => {
    const initial = ex.tasks || tool.tasks || [];
    return initial.length > 0 ? initial : [''];
  });
  const [bestFor, setBestFor] = useState(ex.bestFor || tool.bestFor || '');
  const [notIdealFor, setNotIdealFor] = useState(ex.notIdealFor || tool.notIdealFor || '');

  const [published, setPublished] = useState(Boolean(flags?.published ?? true));
  const [verified, setVerified] = useState(Boolean(flags?.verified));
  const [featured, setFeatured] = useState(Boolean(flags?.featured));
  const [sponsored, setSponsored] = useState(Boolean(flags?.sponsored));
  const [rating, setRating] = useState(ex.rating ?? tool.rating ?? '4.8');
  const [reviewCount, setReviewCount] = useState(ex.reviewsCount ?? ex.reviewCount ?? tool.reviewsCount ?? '120');
  const [pricing, setPricing] = useState(ex.pricing || tool.pricingType || tool.pricing || 'Freemium');
  const [followType, setFollowType] = useState(ex.followType || 'No-follow');
  const [accessTags, setAccessTags] = useState(ex.accessTags || tool.accessTags || []);

  const [metaTitle, setMetaTitle] = useState(override?.meta_title || tool.metaTitle || defaultMetaTitle);
  const [metaDescription, setMetaDescription] = useState(override?.meta_description || tool.metaDescription || defaultMetaDesc);
  const [metaKeywords, setMetaKeywords] = useState(ex.metaKeywords || tool.metaKeywords || `${tool.name}, ${tool.category}`);

  const [youtubeUrl, setYoutubeUrl] = useState(ex.socialLinks?.youtube || tool.socialLinks?.youtube || '');
  const [instagramUrl, setInstagramUrl] = useState(ex.socialLinks?.instagram || tool.socialLinks?.instagram || '');
  const [facebookUrl, setFacebookUrl] = useState(ex.socialLinks?.facebook || tool.socialLinks?.facebook || '');
  const [twitterUrl, setTwitterUrl] = useState(ex.socialLinks?.twitter || tool.socialLinks?.twitter || '');
  const [linkedinUrl, setLinkedinUrl] = useState(ex.socialLinks?.linkedin || tool.socialLinks?.linkedin || '');

  const toggleAccessTag = (tag) => {
    setAccessTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const isWebpValue = (val) => {
    if (!val) return false;
    const lower = String(val).toLowerCase();
    return lower.startsWith('data:image/webp') || /\.webp(\?.*)?$/i.test(lower);
  };

  const [founderName, setFounderName] = useState(submissionMode?.item?.founder_name || '');
  const [founderEmail, setFounderEmail] = useState(submissionMode?.item?.founder_email || '');

  const buildPayload = (overridePublished = null) => {
    const catObj = categories.find(c => c.slug === categorySlug);
    const cleanSlug = slug.trim().replace(/^-+|-+$/g, '') || tool.slug || name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const resolvedToolId = tool.id || cleanSlug || `tool-${Date.now()}`;
    return {
      toolId: resolvedToolId,
      name,
      tagline,
      shortDescription,
      fullDescription,
      metaTitle: metaTitle.trim() || `${name}: Features, Pricing and Alternatives`,
      metaDescription: metaDescription.trim() || shortDescription,
      ...(submissionMode ? { founderName, founderEmail } : {}),
      flags: { published: overridePublished ?? published, verified, sponsored, featured },
      extra: {
        isCustom: isNew ? true : Boolean(ex.isCustom),
        addedBy: (submissionMode ? founderName.trim() : '') || ex.addedBy || (submissionMode?.item?.founder_name) || (isNew ? (getLocalSession()?.name || 'Admin') : 'Admin'),
        createdAt: ex.createdAt || new Date().toISOString().slice(0, 10),
        slug: cleanSlug,
        logo,
        screenshot,
        logoMeta,
        screenshotMeta,
        requireWebp,
        websiteUrl,
        categorySlug,
        category: catObj?.name || tool.category,
        relatedCategory,
        industrySlug,
        startingPrice,
        couponDeals,
        pricing,
        rating: Number(rating) || tool.rating,
        reviewsCount: Number(reviewCount) || tool.reviewsCount,
        followType,
        accessTags,
        pros: prosList.map(s => s.trim()).filter(Boolean),
        cons: consList.map(s => s.trim()).filter(Boolean),
        features: keyFeatureItems.map(k => k.title.trim()).filter(Boolean).length > 0
          ? keyFeatureItems.map(k => k.title.trim()).filter(Boolean)
          : keyFeaturesText.split('\n').map(s => s.trim()).filter(Boolean),
        keyFeatures: keyFeatureItems
          .map(k => ({ title: k.title.trim(), description: k.description.trim() }))
          .filter(k => k.title),
        faqs: faqItems
          .map(f => ({ q: f.q.trim(), a: f.a.trim() }))
          .filter(f => f.q && f.a),
        tasks: useCaseList.map(s => s.trim()).filter(Boolean),
        bestFor,
        notIdealFor,
        metaKeywords,
        socialLinks: {
          youtube: youtubeUrl,
          instagram: instagramUrl,
          facebook: facebookUrl,
          twitter: twitterUrl,
          linkedin: linkedinUrl
        }
      }
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (galleryError) {
      return;
    }
    if (requireWebp && (!isWebpValue(logo) || !isWebpValue(screenshot))) {
      setGalleryError('Both Tool Logo and Tool Website Image must be uploaded in .webp format before submitting.');
      return;
    }
    if (submissionMode) {
      submissionMode.onAction('Approved', buildPayload(true));
      return;
    }
    onSave(buildPayload());
  };

  const handleImageUpload = (file, setter, metaSetter, label, maxWidth = 960, targetMaxChars = 95000) => {
    compressWebpUpload(file, {
      label,
      maxWidth,
      targetMaxChars,
      onError: setGalleryError,
      onSuccess: (dataUrl, metaInfo) => {
        setGalleryError('');
        setter(dataUrl);
        metaSetter(prev => ({ ...prev, ...metaInfo }));
      }
    });
  };

  const previewScreenshot = screenshot || (websiteUrl ? `https://image.thum.io/get/width/1200/crop/800/noanimate/${websiteUrl}` : '');

  return (
    <form onSubmit={handleSubmit} className="admin-editor-wrap">
      <div className="admin-editor-head">
        {submissionMode ? (
          <button type="button" onClick={submissionMode.onBack} className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Back to Submissions
          </button>
        ) : (
          <Link to="/tools" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Back to Tools
          </Link>
        )}
        <div className="admin-editor-actions">
          {submissionMode ? (
            <>
              <Status value={submissionMode.item.status} />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={saving}
                onClick={() => submissionMode.onAction(submissionMode.item.status, buildPayload())}
              >
                Save Details
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={saving}
                onClick={() => submissionMode.onAction('Rejected', buildPayload(false))}
              >
                Reject
              </button>
              {submissionMode.onDelete && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={saving}
                  style={{ color: '#e11d48', borderColor: 'rgba(225, 29, 72, 0.35)' }}
                  onClick={() => submissionMode.onDelete(submissionMode.item.id, submissionMode.item.tool_name)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              )}
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                <CheckCircle2 size={14} /> {saving ? 'Publishing...' : 'Approve & Publish Live'}
              </button>
            </>
          ) : (
            <>
              {!isNew && (
                <a href={`${MAIN_SITE_URL}/tool/${slug || tool.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  <ExternalLink size={14} /> View Live
                </a>
              )}
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving...' : isNew ? 'Create Tool' : 'Submit & Save'}
              </button>
              <Link to={isNew ? '/admin-tools' : '/tools'} className="btn btn-secondary btn-sm">Cancel</Link>
            </>
          )}
        </div>
      </div>

      <div className="admin-editor-grid">
        <div className="admin-editor-col">
          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Tool Gallery (.webp only)</h2>
                <p>Click an image to open Details, edit File Name &amp; Alternative Text, or replace .webp media.</p>
              </div>
              <label className="admin-webp-opt">
                <input type="checkbox" checked={requireWebp} onChange={e => { setRequireWebp(e.target.checked); setGalleryError(''); }} />
                <span>Require .webp to submit</span>
              </label>
            </div>
            {galleryError && (
              <div className="admin-gallery-error" role="alert">
                <span>{galleryError}</span>
                <button type="button" onClick={() => setGalleryError('')}>×</button>
              </div>
            )}
            <div className="admin-gallery-grid">
              <div className="admin-field">
                <label>Tool Logo * (.webp)</label>
                <button type="button" className="admin-gallery-preview admin-gallery-upload is-checkered" onClick={() => setMediaModalTarget('logo')}>
                  {logo ? <img src={logo} alt={logoMeta.alt || name} /> : <span>Click to add .webp logo</span>}
                </button>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <small className="admin-media-caption" style={{ marginTop: 0 }}>{logoMeta.fileName} · Alt: {logoMeta.alt || '—'}</small>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMediaModalTarget('logo')}>
                    Edit / Replace .webp
                  </button>
                </div>
              </div>
              <div className="admin-field">
                <label>Tool Website Image (.webp)</label>
                <button type="button" className="admin-gallery-preview is-wide admin-gallery-upload is-checkered" onClick={() => setMediaModalTarget('screenshot')}>
                  {previewScreenshot ? <img src={previewScreenshot} alt={screenshotMeta.alt || name} /> : <span>Click to add .webp image</span>}
                </button>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <small className="admin-media-caption" style={{ marginTop: 0 }}>{screenshotMeta.fileName} · Alt: {screenshotMeta.alt || '—'}</small>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMediaModalTarget('screenshot')}>
                    Edit / Replace .webp
                  </button>
                </div>
              </div>
            </div>

            <div className="admin-form-grid" style={{ marginTop: '1rem' }}>
              <div className="admin-field">
                <label>Tool Name *</label>
                <input
                  value={name}
                  onChange={e => {
                    const val = e.target.value;
                    setName(val);
                    if (!slugTouched) {
                      setSlug(val.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
                    }
                  }}
                  required
                />
              </div>
              <div className="admin-field">
                <label>Slug *</label>
                <input
                  value={slug}
                  onChange={e => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
                  }}
                  placeholder="tool-slug"
                  required
                />
                <small className="admin-media-caption">URL: /tool/{slug || tool.slug || 'tool-slug'}</small>
              </div>
              <div className="admin-field">
                <label>Website URL *</label>
                <input type="url" value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} required />
              </div>
              <div className="admin-field">
                <label>Category *</label>
                <select value={categorySlug} onChange={e => setCategorySlug(e.target.value)}>
                  {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>Related Category</label>
                <select value={relatedCategory} onChange={e => setRelatedCategory(e.target.value)}>
                  <option value="">Select related category</option>
                  {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>Industry *</label>
                <select value={industrySlug} onChange={e => setIndustrySlug(e.target.value)}>
                  {industriesMeta.map(ind => <option key={ind.slug} value={ind.slug}>{ind.name}</option>)}
                </select>
              </div>
              <div className="admin-field">
                <label>Starting Price / Plan</label>
                <input value={startingPrice} onChange={e => setStartingPrice(e.target.value)} placeholder="$20/mo or Free" />
              </div>
              <div className="admin-field">
                <label>Tagline</label>
                <input value={tagline} onChange={e => setTagline(e.target.value)} />
              </div>
              <div className="admin-field">
                <label>Coupon / Paid Plan Deals</label>
                <input value={couponDeals} onChange={e => setCouponDeals(e.target.value)} placeholder="Enter coupon or deal details" />
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Short Description *</h2></div></div>
            <div className="admin-field">
              <textarea rows={3} value={shortDescription} onChange={e => setShortDescription(e.target.value)} />
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Tool Description *</h2>
                <p>Use the formatting toolbar or write/paste Markdown directly.</p>
              </div>
            </div>
            <RichMarkdownEditor
              value={fullDescription}
              onChange={setFullDescription}
              placeholder="Write or paste tool description in Rich Text or Markdown..."
            />
            <div className="admin-form-grid" style={{ marginTop: '1rem' }}>
              <BulletListEditor
                label="Pros"
                tone="pro"
                items={prosList}
                onChange={setProsList}
                placeholder="Add a pro point..."
                addLabel="+ Add Pro"
              />
              <BulletListEditor
                label="Cons"
                tone="con"
                items={consList}
                onChange={setConsList}
                placeholder="Add a con point..."
                addLabel="+ Add Con"
              />
            </div>
          </section>

          <div className="admin-form-grid">
            <section className="admin-card">
              <div className="admin-card-head"><div><h2>FAQs</h2></div></div>
              <div className="admin-repeat-list">
                {faqItems.map((faq, idx) => (
                  <div className="admin-repeat-item" key={idx}>
                    <div className="admin-repeat-head">
                      <label>Question</label>
                      <button
                        type="button"
                        className="admin-trash-btn"
                        onClick={() => {
                          const next = faqItems.filter((_, i) => i !== idx);
                          setFaqItems(next.length > 0 ? next : [{ q: '', a: '' }]);
                        }}
                        aria-label="Remove FAQ"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="admin-field">
                      <input
                        value={faq.q}
                        onChange={e => setFaqItems(faqItems.map((item, i) => i === idx ? { ...item, q: e.target.value } : item))}
                        placeholder="Enter question..."
                      />
                    </div>
                    <div className="admin-field" style={{ marginTop: '0.65rem' }}>
                      <label>Answer</label>
                      <textarea
                        rows={3}
                        value={faq.a}
                        onChange={e => setFaqItems(faqItems.map((item, i) => i === idx ? { ...item, a: e.target.value } : item))}
                        placeholder="Enter answer..."
                      />
                    </div>
                  </div>
                ))}
                <button type="button" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setFaqItems([...faqItems, { q: '', a: '' }])}>
                  Add FAQ
                </button>
              </div>
            </section>

            <section className="admin-card">
              <div className="admin-card-head"><div><h2>Key Features</h2></div></div>
              <div className="admin-repeat-list">
                {keyFeatureItems.map((feat, idx) => (
                  <div className="admin-repeat-item" key={idx}>
                    <div className="admin-repeat-head">
                      <label>Title</label>
                      <button
                        type="button"
                        className="admin-trash-btn"
                        onClick={() => {
                          const next = keyFeatureItems.filter((_, i) => i !== idx);
                          setKeyFeatureItems(next.length > 0 ? next : [{ title: '', description: '' }]);
                        }}
                        aria-label="Remove Feature"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="admin-field">
                      <input
                        value={feat.title}
                        onChange={e => setKeyFeatureItems(keyFeatureItems.map((item, i) => i === idx ? { ...item, title: e.target.value } : item))}
                        placeholder="Feature title..."
                      />
                    </div>
                    <div className="admin-field" style={{ marginTop: '0.65rem' }}>
                      <label>Description</label>
                      <textarea
                        rows={3}
                        value={feat.description}
                        onChange={e => setKeyFeatureItems(keyFeatureItems.map((item, i) => i === idx ? { ...item, description: e.target.value } : item))}
                        placeholder="Feature description..."
                      />
                    </div>
                  </div>
                ))}
                <button type="button" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setKeyFeatureItems([...keyFeatureItems, { title: '', description: '' }])}>
                  Add Feature
                </button>
              </div>
            </section>
          </div>

          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Decision Guide & Common Use Cases</h2>
                <p>Shown in the &quot;Decision guide&quot; and &quot;Common use cases&quot; sections on the tool page.</p>
              </div>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Best suited to</label>
                <textarea
                  rows={3}
                  value={bestFor}
                  onChange={e => setBestFor(e.target.value)}
                  placeholder="People and teams who want..."
                />
              </div>
              <div className="admin-field">
                <label>May not suit</label>
                <textarea
                  rows={3}
                  value={notIdealFor}
                  onChange={e => setNotIdealFor(e.target.value)}
                  placeholder="Workflows that require..."
                />
              </div>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <BulletListEditor
                label="Common Use Cases"
                tone="pro"
                items={useCaseList}
                onChange={setUseCaseList}
                placeholder="e.g. Automate Deep Web Research"
                addLabel="+ Add Use Case"
              />
            </div>
          </section>
        </div>

        <div className="admin-editor-col">
          {submissionMode && (
            <section className="admin-card">
              <div className="admin-card-head">
                <div>
                  <h2>Submitted By</h2>
                  <p>Plan: {submissionMode.item.selected_plan || 'fast-track'} · {submissionMode.item.created_at ? new Date(submissionMode.item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}</p>
                </div>
              </div>
              <div className="admin-field">
                <label>User Name</label>
                <input value={founderName} onChange={e => setFounderName(e.target.value)} />
              </div>
              <div className="admin-field" style={{ marginTop: '0.65rem' }}>
                <label>User Email ID</label>
                <input value={founderEmail} onChange={e => setFounderEmail(e.target.value)} />
              </div>
            </section>
          )}
          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Publish</h2></div></div>
            <div className="admin-check-grid">
              <label><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /> Is Live</label>
              <label><input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} /> Is Verified</label>
              <label><input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} /> Is Featured</label>
              <label><input type="checkbox" checked={sponsored} onChange={e => setSponsored(e.target.checked)} /> Is Sponsored</label>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Reviews</h2></div></div>
            <div className="admin-field">
              <label>Score</label>
              <input value={rating} onChange={e => setRating(e.target.value)} placeholder="e.g. 4.8" />
            </div>
            <div className="admin-field" style={{ marginTop: '0.75rem' }}>
              <label>Count</label>
              <input value={reviewCount} onChange={e => setReviewCount(e.target.value)} placeholder="e.g. 128" />
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Pricing *</h2></div></div>
            <div className="admin-check-grid">
              {['Free', 'Freemium', 'Free Trial', 'Paid'].map(p => (
                <label key={p}><input type="radio" name="tool-pricing" checked={pricing === p} onChange={() => setPricing(p)} /> {p}</label>
              ))}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Follow *</h2></div></div>
            <div className="admin-check-grid">
              {['Do-follow', 'No-follow'].map(f => (
                <label key={f}><input type="radio" name="tool-follow" checked={followType === f} onChange={() => setFollowType(f)} /> {f}</label>
              ))}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Features</h2></div></div>
            <div className="admin-check-grid">
              {['Waitlist', 'Mobile App', 'API', 'Browser Extension', 'Open Source', 'No Signup Required'].map(tag => (
                <label key={tag}><input type="checkbox" checked={accessTags.includes(tag)} onChange={() => toggleAccessTag(tag)} /> {tag}</label>
              ))}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head"><div><h2>SEO Metadata</h2></div></div>
            <div className="admin-field">
              <label>Meta Title ({metaTitle.length} chars)</label>
              <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} />
            </div>
            <div className="admin-field" style={{ marginTop: '0.75rem' }}>
              <label>Meta Description ({metaDescription.length} chars)</label>
              <textarea rows={4} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} />
            </div>
            <div className="admin-field" style={{ marginTop: '0.75rem' }}>
              <label>Meta Keywords</label>
              <input value={metaKeywords} onChange={e => setMetaKeywords(e.target.value)} placeholder="keyword1, keyword2" />
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Social media</h2></div></div>
            <div className="admin-field"><label>YouTube Link</label><input value={youtubeUrl} onChange={e => setYoutubeUrl(e.target.value)} placeholder="YouTube Social Media Link" /></div>
            <div className="admin-field" style={{ marginTop: '0.65rem' }}><label>Instagram Link</label><input value={instagramUrl} onChange={e => setInstagramUrl(e.target.value)} placeholder="Instagram Social Media Link" /></div>
            <div className="admin-field" style={{ marginTop: '0.65rem' }}><label>Facebook Link</label><input value={facebookUrl} onChange={e => setFacebookUrl(e.target.value)} placeholder="Facebook Social Media Link" /></div>
            <div className="admin-field" style={{ marginTop: '0.65rem' }}><label>Twitter / X Link</label><input value={twitterUrl} onChange={e => setTwitterUrl(e.target.value)} placeholder="Twitter Social Media Link" /></div>
            <div className="admin-field" style={{ marginTop: '0.65rem' }}><label>LinkedIn Link</label><input value={linkedinUrl} onChange={e => setLinkedinUrl(e.target.value)} placeholder="LinkedIn Social Media Link" /></div>
          </section>
        </div>
      </div>
      {mediaModalTarget && (
        <MediaDetailsModal
          title={mediaModalTarget === 'logo' ? 'Tool Logo Details' : 'Website Image Details'}
          src={mediaModalTarget === 'logo' ? logo : previewScreenshot}
          meta={mediaModalTarget === 'logo' ? logoMeta : screenshotMeta}
          onClose={() => setMediaModalTarget(null)}
          onReplace={(file) => {
            if (mediaModalTarget === 'logo') {
              handleImageUpload(file, setLogo, setLogoMeta, 'Tool Logo', 256, 24000);
            } else {
              handleImageUpload(file, setScreenshot, setScreenshotMeta, 'Website Image', 960, 95000);
            }
          }}
          onDelete={() => {
            if (mediaModalTarget === 'logo') setLogo('');
            else setScreenshot('');
            setMediaModalTarget(null);
          }}
          onFinish={(updatedMeta, resizedSrc) => {
            if (mediaModalTarget === 'logo') {
              setLogoMeta(updatedMeta);
              if (resizedSrc) setLogo(resizedSrc);
            } else {
              setScreenshotMeta(updatedMeta);
              if (resizedSrc) setScreenshot(resizedSrc);
            }
            setMediaModalTarget(null);
          }}
        />
      )}
    </form>
  );
}

function UpdateCategoryView({ category, override, saving, onSave }) {
  const ex = override?.extra_json || {};
  const defaultMetaTitle = `Best ${category.name} AI Tools: Compare Features and Pricing`;
  const defaultMetaDesc = `Explore ${category.name.toLowerCase()} AI tools. Compare pricing, features, free options and suitability for common ${category.name.toLowerCase()} tasks.`;

  const [name, setName] = useState(override?.name || category.name || '');
  const [slug, setSlug] = useState(ex.slug || category.slug || '');
  const [description, setDescription] = useState(override?.description || category.description || '');
  const [popularTasksText, setPopularTasksText] = useState((ex.popularTasks || category.popularTasks || []).join(', '));
  const [color, setColor] = useState(ex.color || category.color || '#6366f1');
  const [status, setStatus] = useState(ex.status || 'ACTIVE');
  const [metaTitle, setMetaTitle] = useState(override?.meta_title || defaultMetaTitle);
  const [metaDescription, setMetaDescription] = useState(override?.meta_description || defaultMetaDesc);
  const [metaKeywords, setMetaKeywords] = useState(ex.metaKeywords || `${category.name}, AI tools`);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanSlug = slug.trim().replace(/^-+|-+$/g, '') || category.slug;
    onSave({
      categoryId: category.id,
      name,
      description,
      metaTitle,
      metaDescription,
      extra: {
        slug: cleanSlug,
        metaKeywords,
        popularTasks: popularTasksText.split(',').map(s => s.trim()).filter(Boolean),
        color,
        status
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="admin-editor-wrap">
      <div className="admin-editor-head">
        <Link to="/categories" className="btn btn-secondary btn-sm">
          <ArrowLeft size={14} /> Back to Categories
        </Link>
        <div className="admin-editor-actions">
          <a href={`${MAIN_SITE_URL}/categories/${slug || category.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={14} /> View Live
          </a>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? 'Saving...' : 'Submit & Save'}
          </button>
          <Link to="/categories" className="btn btn-secondary btn-sm">Cancel</Link>
        </div>
      </div>

      <div className="admin-editor-grid">
        <div className="admin-editor-col">
          <section className="admin-card">
            <div className="admin-card-head"><div><h2>Category Details</h2></div></div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Category Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="admin-field">
                <label>Slug *</label>
                <input
                  value={slug}
                  onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))}
                  placeholder="category-slug"
                  required
                />
                <small className="admin-media-caption">URL: /categories/{slug || category.slug}</small>
              </div>
            </div>
            <div className="admin-field" style={{ marginTop: '0.85rem' }}>
              <label>Category Content / Description *</label>
              <textarea rows={5} value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <div className="admin-field" style={{ marginTop: '0.85rem' }}>
              <label>Popular Tasks / Workflows (comma separated)</label>
              <input value={popularTasksText} onChange={e => setPopularTasksText(e.target.value)} placeholder="Code generation, Bug fixing, API docs" />
            </div>
            <div className="admin-form-grid" style={{ marginTop: '0.85rem' }}>
              <div className="admin-field">
                <label>Accent Color</label>
                <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ height: '40px', padding: '4px' }} />
              </div>
              <div className="admin-field">
                <label>Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="HIDDEN">HIDDEN</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        <div className="admin-editor-col">
          <section className="admin-card">
            <div className="admin-card-head"><div><h2>SEO Metadata</h2></div></div>
            <div className="admin-field">
              <label>Meta Title ({metaTitle.length} chars)</label>
              <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} />
            </div>
            <div className="admin-field" style={{ marginTop: '0.75rem' }}>
              <label>Meta Description ({metaDescription.length} chars)</label>
              <textarea rows={4} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} />
            </div>
            <div className="admin-field" style={{ marginTop: '0.75rem' }}>
              <label>Meta Keywords</label>
              <input value={metaKeywords} onChange={e => setMetaKeywords(e.target.value)} />
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}

function SubmissionsFullView({ rows, onUpdate, onDelete }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [reviewId, setReviewId] = useState(null);

  const reviewingItem = useMemo(
    () => (reviewId ? rows.find(r => r.id === reviewId) || null : null),
    [rows, reviewId]
  );

  const filtered = useMemo(() => {
    return rows.filter(item => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      return `${item.tool_name || ''} ${item.primary_category || ''} ${item.founder_email || ''}`.toLowerCase().includes(query.toLowerCase());
    });
  }, [rows, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  if (reviewingItem) {
    return (
      <SubmissionReviewEditor
        item={reviewingItem}
        onBack={() => setReviewId(null)}
        onSave={async (nextStatus, details) => {
          const res = await onUpdate(reviewingItem.id, nextStatus, details);
          if (res && nextStatus === 'Approved') {
            setReviewId(null);
          }
        }}
        onDelete={async (id, toolName) => {
          const ok = await onDelete(id, toolName);
          if (ok) setReviewId(null);
        }}
      />
    );
  }

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>User Tools / Submissions</h2>
          <p>Review details, edit fields, and approve tools to publish them live.</p>
        </div>
        <label className="admin-entries-select">
          Show
          <select value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          entries
        </label>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="Search Tools..." />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="All">All Status</option>
          <option value="Pending review">Pending review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <SubmissionsTable rows={paged} onUpdate={onUpdate} onDelete={onDelete} onReview={item => setReviewId(item.id)} />

      {filtered.length > 0 && (
        <div className="admin-pagination">
          <span>Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> · Showing {paged.length} of {filtered.length} entries</span>
          <div className="admin-page-btns">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button type="button" key={n} className={n === safePage ? 'active' : ''} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
          </div>
        </div>
      )}
    </section>
  );
}

function SubmissionReviewEditor({ item, onBack, onSave, onDelete }) {
  const payloadObj = item.tasks && !Array.isArray(item.tasks) && typeof item.tasks === 'object' ? item.tasks : {};
  const socialObj = payloadObj.socialLinks && typeof payloadObj.socialLinks === 'object' ? payloadObj.socialLinks : {};
  const seoObj = payloadObj.seo && typeof payloadObj.seo === 'object' ? payloadObj.seo : {};
  const flagsObj = payloadObj.featureFlags && typeof payloadObj.featureFlags === 'object' ? payloadObj.featureFlags : {};
  const [busy, setBusy] = useState(false);

  const slug = String(item.tool_name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'submitted-tool';

  const catObj = categories.find(c => c.slug === item.primary_category);
  const splitLines = (v) => String(v || '').split(/\r?\n|,/).map(s => s.trim()).filter(Boolean);
  const featureTitles = splitLines(item.key_features);
  const mappedAccessTags = Array.isArray(payloadObj.accessTags)
    ? payloadObj.accessTags
    : [
        flagsObj.waitlist && 'Waitlist',
        flagsObj.mobileApp && 'Mobile App',
        flagsObj.api && 'API',
        flagsObj.browserExtension && 'Browser Extension',
        flagsObj.openSource && 'Open Source',
        flagsObj.noSignupRequired && 'No Signup Required'
      ].filter(Boolean);

  const mappedTool = {
    id: slug,
    slug,
    name: item.tool_name || '',
    tagline: item.tagline || item.short_desc || '',
    shortDescription: item.short_desc || '',
    fullDescription: payloadObj.toolDescription || item.short_desc || '',
    websiteUrl: item.website_url || '',
    logo: item.logo_url || '',
    screenshot: item.screenshot_url || '',
    categorySlug: item.primary_category || categories[0]?.slug || '',
    category: catObj?.name || item.primary_category || 'Productivity & Search',
    pricingType: item.pricing_model || 'Freemium',
    startingPrice: item.starting_price || '',
    rating: payloadObj.rating ?? 4.8,
    reviewsCount: payloadObj.reviewsCount ?? 1,
    features: featureTitles,
    tasks: Array.isArray(item.tasks) ? item.tasks : splitLines(payloadObj.commonUseCases),
    pros: splitLines(payloadObj.pros),
    cons: splitLines(payloadObj.cons),
    bestFor: item.best_for || '',
    notIdealFor: item.not_ideal_for || ''
  };

  const mappedOverride = {
    tool_id: slug,
    name: mappedTool.name,
    tagline: mappedTool.tagline,
    short_description: mappedTool.shortDescription,
    full_description: mappedTool.fullDescription,
    meta_title: seoObj.metaTitle || `${mappedTool.name}: Features, Pricing and Alternatives`,
    meta_description: seoObj.metaDescription || mappedTool.shortDescription,
    extra_json: {
      slug,
      logo: mappedTool.logo,
      screenshot: mappedTool.screenshot,
      websiteUrl: mappedTool.websiteUrl,
      categorySlug: mappedTool.categorySlug,
      category: mappedTool.category,
      relatedCategory: payloadObj.relatedCategory || '',
      industrySlug: payloadObj.industry || industriesMeta[0]?.slug || '',
      startingPrice: mappedTool.startingPrice,
      couponDeals: payloadObj.couponDeals || '',
      pricing: mappedTool.pricingType,
      followType: payloadObj.followType || 'No-follow',
      accessTags: mappedAccessTags,
      pros: mappedTool.pros,
      cons: mappedTool.cons,
      keyFeatures: Array.isArray(payloadObj.keyFeatures) && payloadObj.keyFeatures.length > 0
        ? payloadObj.keyFeatures
        : featureTitles.map(t => ({ title: t, description: '' })),
      faqs: Array.isArray(payloadObj.faqs) ? payloadObj.faqs : [],
      tasks: mappedTool.tasks,
      bestFor: mappedTool.bestFor,
      notIdealFor: mappedTool.notIdealFor,
      metaKeywords: seoObj.metaKeywords || `${mappedTool.name}, ${mappedTool.category}`,
      socialLinks: {
        youtube: socialObj.youtube || item.video_url || '',
        instagram: socialObj.instagram || '',
        facebook: socialObj.facebook || '',
        twitter: socialObj.twitter || '',
        linkedin: socialObj.linkedin || ''
      },
      addedBy: item.founder_name || 'User',
      requireWebp: false
    }
  };

  const mappedFlags = {
    published: item.status === 'Approved',
    verified: false,
    featured: false,
    sponsored: false
  };

  const handleAction = async (nextStatus, editorPayload) => {
    setBusy(true);
    try {
      await onSave(nextStatus, editorPayload);
    } finally {
      setBusy(false);
    }
  };

  return (
    <UpdateToolView
      key={`sub-${item.id}`}
      tool={mappedTool}
      override={mappedOverride}
      flags={mappedFlags}
      saving={busy}
      onSave={(payload) => handleAction('Approved', payload)}
      submissionMode={{ item, onBack, onAction: handleAction, onDelete }}
    />
  );
}

function formatSubmissionPlanPrice(plan) {
  const raw = String(plan || '').trim();
  if (!raw) return '$0';
  if (/^\$/.test(raw)) return raw;
  const key = raw.toLowerCase();
  if (key === 'free' || key === 'free-listing') return '$0';
  const matched = founderPricingPlans.find(
    p => p.id.toLowerCase() === key || p.name.toLowerCase() === key
  );
  return matched?.price || raw;
}

function SubmissionsTable({ rows, onUpdate, onDelete, onReview, compact = false }) {
  if (rows.length === 0) {
    return <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No submissions in Neon database yet.</p>;
  }
  return (
    <div className="table-scroll">
      <table className="admin-table">
        <thead>
          <tr><th>Tool Name</th><th>Category</th>{!compact && <th>Founder</th>}<th>Plan</th><th>Status</th>{!compact && <th>Created Date</th>}{!compact && <th>Action</th>}</tr>
        </thead>
        <tbody>
          {rows.map(item => {
            const categoryName =
              categories.find(c => c.slug === item.primary_category || c.id === item.primary_category)?.name ||
              String(item.primary_category || '')
                .split('-')
                .filter(Boolean)
                .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                .join(' ');
            return (
            <tr key={item.id}>
              <td><strong>{item.tool_name}</strong><small>{item.website_url}</small></td>
              <td>{categoryName}</td>
              {!compact && <td>{item.founder_name}<small>{item.founder_email}</small></td>}
              <td title={item.selected_plan}><strong>{formatSubmissionPlanPrice(item.selected_plan)}</strong></td>
              <td><Status value={item.status} /></td>
              {!compact && <td>{new Date(item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>}
              {!compact && (
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'nowrap' }}>
                    {onReview && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onReview(item)}
                      >
                        <Pencil size={13} /> Review &amp; Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#e11d48', borderColor: 'rgba(225, 29, 72, 0.3)' }}
                        onClick={() => onDelete(item.id, item.tool_name)}
                        title={`Delete ${item.tool_name}`}
                        aria-label={`Delete ${item.tool_name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MessagesAdmin({ rows, onDelete }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>Contact inquiries</h2><p>Messages submitted via the public /contact form.</p></div></div>
      {rows.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No contact messages yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead><tr><th>Sender</th><th>Subject</th><th>Message</th><th>Date</th><th>Action</th></tr></thead>
            <tbody>
              {rows.map(m => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong><small>{m.email}</small></td>
                  <td>{m.subject}</td>
                  <td>{m.message}</td>
                  <td>{new Date(m.created_at).toLocaleDateString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ color: '#e11d48', borderColor: 'rgba(225, 29, 72, 0.3)' }}
                      onClick={() => onDelete?.(m)}
                      title={`Delete message from ${m.name || m.email}`}
                      aria-label={`Delete message from ${m.name || m.email}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function UsersAdmin({ rows, currentUserId, onNotice, onDelete }) {
  const [resetUserId, setResetUserId] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleReset = async (u) => {
    if (newPassword.length < 6) {
      onNotice?.('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      await apiFetch('/api/admin/overview', {
        method: 'PATCH',
        body: JSON.stringify({ userId: u.id, newPassword })
      });
      onNotice?.(`Password updated for ${u.email}.`);
      setResetUserId(null);
      setNewPassword('');
    } catch (err) {
      onNotice?.(err.message || 'Failed to reset user password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>Users and founders</h2><p>Registered accounts stored in Neon PostgreSQL.</p></div></div>
      {rows.length === 0 ? (
        <div className="empty-admin"><Users size={32} /><h3>No registered users yet</h3><p>Users who sign up at /signup will appear here.</p></div>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Action</th></tr></thead>
            <tbody>
              {rows.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td><span className="status-pill">{u.role}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    {resetUserId === u.id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <input
                          type="password"
                          placeholder="New password (min 6)"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', border: '1px solid var(--border-medium)', fontSize: '0.8rem', minWidth: '150px' }}
                        />
                        <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => handleReset(u)}>
                          {busy ? 'Saving...' : 'Save'}
                        </button>
                        <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => { setResetUserId(null); setNewPassword(''); }}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setResetUserId(u.id); setNewPassword(''); }}>
                          <Lock size={13} /> Reset Password
                        </button>
                        {onDelete && u.id !== currentUserId && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ color: '#e11d48', borderColor: 'rgba(225, 29, 72, 0.3)' }}
                            onClick={() => onDelete(u)}
                            title={`Delete ${u.email}`}
                            aria-label={`Delete ${u.email}`}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function PlansAdmin({ plans = founderPricingPlans, saving, onSavePlan }) {
  const [editingPlan, setEditingPlan] = useState(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [period, setPeriod] = useState('');
  const [badge, setBadge] = useState('');
  const [cta, setCta] = useState('');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [popular, setPopular] = useState(false);
  const [active, setActive] = useState(true);

  const openEditor = (plan) => {
    setEditingPlan(plan);
    setName(plan.name || '');
    setPrice(plan.price || '');
    setPeriod(plan.period || '');
    setBadge(plan.badge || '');
    setCta(plan.cta || '');
    setDescription(plan.description || '');
    setFeaturesText(Array.isArray(plan.features) ? plan.features.join('\n') : '');
    setPopular(Boolean(plan.popular));
    setActive(plan.active !== false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;
    const features = featuresText.split('\n').map(l => l.trim()).filter(Boolean);
    const ok = await onSavePlan?.({
      planId: editingPlan.id,
      name,
      price,
      period,
      badge,
      cta,
      description,
      features,
      popular,
      active
    });
    if (ok) setEditingPlan(null);
  };

  const activeCount = plans.filter(p => p.active !== false).length;

  return (
    <div className="admin-stack">
      <section className="admin-stats">
        <Stat icon={CreditCard} label="Payment gateway" value="Manual" detail="Connect Stripe/Razorpay webhook when ready" tone="amber" />
        <Stat icon={BadgeDollarSign} label="Plans configured" value={activeCount} detail={`${plans.length} total founder tiers`} tone="green" />
      </section>

      {editingPlan && (
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Manage Plan · {editingPlan.name}</h2>
              <p>Changes save to Neon PostgreSQL and update /pricing &amp; /submit live.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingPlan(null)}>
              Cancel
            </button>
          </div>

          <form onSubmit={handleSave} className="admin-stack">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Plan Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="admin-field">
                <label>Price *</label>
                <input value={price} onChange={e => setPrice(e.target.value)} placeholder="e.g. $19" required />
              </div>
              <div className="admin-field">
                <label>Billing Period *</label>
                <input value={period} onChange={e => setPeriod(e.target.value)} placeholder="e.g. One-time fee" required />
              </div>
              <div className="admin-field">
                <label>Badge</label>
                <input value={badge} onChange={e => setBadge(e.target.value)} placeholder="e.g. Most Popular" />
              </div>
              <div className="admin-field">
                <label>Button CTA</label>
                <input value={cta} onChange={e => setCta(e.target.value)} placeholder="e.g. Get Fast Track" />
              </div>
            </div>

            <div className="admin-field">
              <label>Description</label>
              <textarea rows={2} value={description} onChange={e => setDescription(e.target.value)} />
            </div>

            <div className="admin-field">
              <label>Features (one per line)</label>
              <textarea rows={4} value={featuresText} onChange={e => setFeaturesText(e.target.value)} />
            </div>

            <div className="admin-check-grid">
              <label>
                <input type="checkbox" checked={popular} onChange={e => setPopular(e.target.checked)} />
                Mark as Popular
              </label>
              <label>
                <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />
                Active (visible on site)
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving...' : 'Save Plan'}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingPlan(null)}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Founder plans</h2>
            <p>Published pricing configuration. Payment does not influence organic ranking.</p>
          </div>
        </div>
        <div className="admin-taxonomy">
          {plans.map(plan => (
            <div key={plan.id}>
              <div>
                <strong>
                  {plan.name}{' '}
                  {plan.active === false && (
                    <span className="admin-status-badge is-draft" style={{ marginLeft: '0.4rem' }}>Hidden</span>
                  )}
                </strong>
                <p>{plan.description}</p>
              </div>
              <span>{plan.price} · {plan.period}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditor(plan)}>
                Manage
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function MediaDetailsModal({ title, src, meta, onClose, onReplace, onDelete, onFinish }) {
  const [fileName, setFileName] = useState(meta?.fileName || 'asset.webp');
  const [alt, setAlt] = useState(meta?.alt || '');
  const [showResize, setShowResize] = useState(false);
  const [resizeWidth, setResizeWidth] = useState('');
  const [copied, setCopied] = useState(false);
  const replaceInputRef = useRef(null);

  const handleCopy = () => {
    if (!src) return;
    navigator.clipboard?.writeText(src).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };

  const handleDownload = () => {
    if (!src) return;
    const a = document.createElement('a');
    a.href = src;
    a.download = fileName.endsWith('.webp') ? fileName : `${fileName}.webp`;
    a.click();
  };

  const handleSave = () => {
    const cleanName = fileName.trim() || 'image.webp';
    const nextMeta = { ...meta, fileName: cleanName, alt: alt.trim() };
    const targetW = Number(resizeWidth);
    if (showResize && targetW >= 32 && src) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const scale = targetW / (img.width || targetW);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(targetW);
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          const nextSrc = encodeCanvasWebp(canvas, 95000);
          onFinish({
            ...nextMeta,
            sizeText: `${Math.max(1, Math.round((nextSrc.length * 0.75) / 1024))}KB`,
            dimensions: `${canvas.width}×${canvas.height}`
          }, nextSrc);
        } catch {
          onFinish(nextMeta, null);
        }
      };
      img.onerror = () => onFinish(nextMeta, null);
      img.src = src;
      return;
    }
    onFinish(nextMeta, null);
  };

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="admin-media-modal">
        <div className="admin-media-modal-head">
          <h2 id="media-modal-title">{title}</h2>
          <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="admin-media-modal-body">
          <div className="admin-media-stage">
            <div className="admin-media-actions">
              <button type="button" onClick={onDelete} title="Delete"><Trash2 size={14} /></button>
              <button type="button" onClick={handleDownload} title="Download .webp"><Download size={14} /></button>
              <button type="button" onClick={handleCopy} title={copied ? 'Copied!' : 'Copy URL'}><Copy size={14} /></button>
              <button type="button" className={showResize ? 'active' : ''} onClick={() => setShowResize(v => !v)} title="Resize width"><Crop size={14} /></button>
            </div>
            <div className="admin-media-checkered">
              {src ? <img src={src} alt={alt || fileName} /> : <span>No .webp image</span>}
            </div>
            {showResize && (
              <div className="admin-media-resize-bar">
                <label>Resize Width (px): <input type="number" min="32" max="2520" value={resizeWidth} onChange={e => setResizeWidth(e.target.value)} placeholder="e.g. 800" /></label>
              </div>
            )}
          </div>

          <div className="admin-media-meta-col">
            <div className="admin-media-info-grid">
              <div><span>SIZE</span><strong>{meta?.sizeText || '—'}</strong></div>
              <div><span>DIMENSIONS</span><strong>{meta?.dimensions || '—'}</strong></div>
              <div><span>DATE</span><strong>{meta?.date || '—'}</strong></div>
              <div><span>EXTENSION</span><strong>webp</strong></div>
            </div>

            <div className="admin-field">
              <label>File name</label>
              <input value={fileName} onChange={e => setFileName(e.target.value)} placeholder="tool-name.webp" />
            </div>

            <div className="admin-field">
              <label>Alternative text</label>
              <input value={alt} onChange={e => setAlt(e.target.value)} placeholder="Describe this image for SEO & accessibility" />
              <small className="admin-media-hint">This text will be displayed if the asset can&apos;t be shown.</small>
            </div>
          </div>
        </div>

        <div className="admin-media-modal-foot">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
          <div style={{ display: 'flex', gap: '0.55rem' }}>
            <input
              ref={replaceInputRef}
              type="file"
              accept=".webp,image/webp"
              hidden
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) onReplace(file);
                e.target.value = '';
              }}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => replaceInputRef.current?.click()}>
              Replace Media (.webp)
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
              Finish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RichMarkdownEditor({ value, onChange, inlineImages = {}, onInlineImagesChange, placeholder, rows = 9 }) {
  const [mode, setMode] = useState('rich');
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState('');
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [linkDraft, setLinkDraft] = useState(null);
  const [imageDraft, setImageDraft] = useState(null);
  const textareaRef = useRef(null);
  const richRef = useRef(null);
  const richSyncingRef = useRef(false);
  const savedRangeRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    if (expanded || mode !== 'rich' || !richRef.current) return;
    if (richSyncingRef.current) {
      richSyncingRef.current = false;
      return;
    }
    richRef.current.innerHTML = markdownToEditableHtml(value, { inlineImages });
  }, [mode, expanded, value, inlineImages]);

  const syncFromRich = () => {
    if (!richRef.current) return;
    richSyncingRef.current = true;
    const nextMd = htmlToMarkdown(richRef.current);
    setHistory(prev => [...prev.slice(-24), value]);
    setRedoStack([]);
    onChange(nextMd);
  };

  const saveRichSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && richRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreRichSelection = () => {
    if (!richRef.current) return;
    richRef.current.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const execRich = (cmd, arg = null) => {
    if (!richRef.current) return;
    restoreRichSelection();
    document.execCommand(cmd, false, arg);
    syncFromRich();
  };

  const commitValue = (next) => {
    setHistory(prev => [...prev.slice(-24), value]);
    setRedoStack([]);
    onChange(next);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setRedoStack(r => [...r, value]);
    onChange(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(r => r.slice(0, -1));
    setHistory(h => [...h, value]);
    onChange(next);
  };

  const insertAtCursor = (snippet) => {
    if (!expanded && mode === 'rich' && richRef.current) {
      restoreRichSelection();
      const html = markdownToEditableHtml(snippet.trim(), { inlineImages }) || `<p>${snippet}</p>`;
      document.execCommand('insertHTML', false, html);
      syncFromRich();
      return;
    }
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + snippet + value.slice(end);
    commitValue(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const applyFormat = (before, after = '', fallbackText = 'text') => {
    if (!expanded && mode === 'rich' && richRef.current) {
      if (before === '**') return execRich('bold');
      if (before === '*') return execRich('italic');
      if (before === '<u>') return execRich('underline');
      if (before === '~~') return execRich('strikeThrough');
      if (before === '`') {
        restoreRichSelection();
        const selText = window.getSelection()?.toString() || fallbackText;
        document.execCommand('insertHTML', false, `<code>${selText}</code>`);
        syncFromRich();
        return;
      }
      if (before.trim() === '>') return execRich('formatBlock', 'blockquote');
      if (before.trim() === '-') return execRich('insertUnorderedList');
      if (before.trim() === '1.') return execRich('insertOrderedList');
      if (before.trim() === 'p') return execRich('formatBlock', 'p');
      if (/^#{2,6}$/.test(before.trim())) return execRich('formatBlock', `h${before.trim().length}`);
    }
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallbackText;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    commitValue(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  const openLinkBar = () => {
    if (linkDraft) {
      setLinkDraft(null);
      return;
    }
    if (!expanded && mode === 'rich' && richRef.current) {
      saveRichSelection();
      const selectedText = window.getSelection()?.toString() || '';
      setLinkDraft({ text: selectedText, url: '', rel: 'dofollow', rich: true });
      return;
    }
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    setLinkDraft({
      text: value.slice(start, end),
      url: '',
      rel: 'dofollow',
      start,
      end,
    });
  };

  const handleInsertLink = () => {
    if (!linkDraft) return;
    const url = linkDraft.url.trim() || 'https://example.com';
    const label = linkDraft.text.trim() || url;
    if (linkDraft.rich && !expanded && mode === 'rich' && richRef.current) {
      restoreRichSelection();
      const relAttr = linkDraft.rel === 'nofollow' ? ' data-rel="nofollow"' : '';
      document.execCommand('insertHTML', false, `<a href="${url}"${relAttr}>${label}</a>`);
      syncFromRich();
      setLinkDraft(null);
      return;
    }
    const snippet = linkDraft.rel === 'nofollow'
      ? `[${label}](${url} "nofollow")`
      : `[${label}](${url})`;
    const { start, end } = linkDraft;
    const next = value.slice(0, start) + snippet + value.slice(end);
    commitValue(next);
    setLinkDraft(null);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleInsertImage = (file) => {
    saveRichSelection();
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    compressWebpUpload(file, {
      label: 'Inline Image',
      maxWidth: 960,
      targetMaxChars: 65000,
      onError: setImgError,
      onSuccess: (dataUrl, metaInfo) => {
        setImgError('');
        const defaultAlt = String(metaInfo.fileName || '')
          .replace(/\.webp$/i, '')
          .replace(/[-_]+/g, ' ')
          .trim();
        setImageDraft({
          dataUrl,
          fileName: metaInfo.fileName,
          alt: defaultAlt,
          start,
          end
        });
      }
    });
  };

  const confirmInsertImage = () => {
    if (!imageDraft) return;
    const cleanAlt = (imageDraft.alt || imageDraft.fileName || 'image').trim();
    let snippet;
    if (onInlineImagesChange) {
      const mediaId = `img-${Date.now().toString(36)}`;
      onInlineImagesChange(prev => ({ ...(prev || {}), [mediaId]: imageDraft.dataUrl }));
      snippet = `\n\n![${cleanAlt}](media://${mediaId})\n\n`;
    } else {
      snippet = `\n\n![${cleanAlt}](${imageDraft.dataUrl})\n\n`;
    }
    if (!expanded && mode === 'rich' && richRef.current) {
      insertAtCursor(snippet);
    } else {
      const { start, end } = imageDraft;
      const next = value.slice(0, start) + snippet + value.slice(end);
      commitValue(next);
      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.focus();
        const pos = start + snippet.length;
        el.setSelectionRange(pos, pos);
      });
    }
    setImageDraft(null);
  };

  return (
    <div className={`admin-rte${expanded ? ' is-expanded' : ''}`}>
      <div className="admin-rte-bar">
        {(mode !== 'preview' || expanded) && (
          <div className="admin-rte-tools">
            <select
              className="admin-rte-heading-select"
              value=""
              onChange={e => {
                const val = e.target.value;
                if (!val) return;
                if (val === 'p') applyFormat('\n', '', 'Paragraph');
                else applyFormat(`\n${val} `, '', 'Heading');
              }}
              aria-label="Add a title"
            >
              <option value="">Add a title</option>
              <option value="##">Heading 2 (H2)</option>
              <option value="###">Heading 3 (H3)</option>
              <option value="####">Heading 4 (H4)</option>
              <option value="#####">Heading 5 (H5)</option>
              <option value="######">Heading 6 (H6)</option>
              <option value="p">Paragraph</option>
            </select>
            <button type="button" onClick={() => applyFormat('**', '**', 'bold text')} title="Bold"><Bold size={15} /></button>
            <button type="button" onClick={() => applyFormat('*', '*', 'italic text')} title="Italic"><Italic size={15} /></button>
            <button type="button" onClick={() => applyFormat('<u>', '</u>', 'underlined text')} title="Underline"><Underline size={15} /></button>
            <button type="button" onClick={() => applyFormat('~~', '~~', 'strikethrough')} title="Strikethrough"><Strikethrough size={15} /></button>
            <button type="button" onClick={() => applyFormat('`', '`', 'code')} title="Inline Code"><Code size={15} /></button>
            <button type="button" className={linkDraft ? 'is-active' : ''} onClick={openLinkBar} title="Insert Link (Dofollow / Nofollow)"><Link2 size={15} /></button>
            <button type="button" onClick={() => imageInputRef.current?.click()} title="Insert .webp Image"><ImageIcon size={15} /></button>
            <button type="button" onClick={() => insertAtCursor('\n| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |\n')} title="Insert Table"><Table size={15} /></button>
            <button type="button" onClick={() => insertAtCursor('\n---\n')} title="Horizontal Divider"><Minus size={15} /></button>
            <button type="button" onClick={() => applyFormat('\n> ', '', 'Quote')} title="Quote"><Quote size={15} /></button>
            <button type="button" onClick={() => applyFormat('\n- ', '', 'List item')} title="Bullet List"><List size={15} /></button>
            <button type="button" onClick={() => applyFormat('\n1. ', '', 'Numbered item')} title="Numbered List"><ListOrdered size={15} /></button>
            <button type="button" onClick={handleUndo} disabled={history.length === 0} title="Undo"><Undo2 size={15} /></button>
            <button type="button" onClick={handleRedo} disabled={redoStack.length === 0} title="Redo"><Redo2 size={15} /></button>
            <input
              ref={imageInputRef}
              type="file"
              accept=".webp,image/webp"
              hidden
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) handleInsertImage(file);
                e.target.value = '';
              }}
            />
          </div>
        )}
        {!expanded && (
          <div className="admin-rte-modes">
            <button type="button" className={mode === 'rich' ? 'active' : ''} onClick={() => setMode('rich')}>Editor</button>
            <button type="button" className={mode === 'markdown' ? 'active' : ''} onClick={() => setMode('markdown')}>Markdown</button>
            <button type="button" className={mode === 'preview' ? 'active' : ''} onClick={() => setMode('preview')}><Eye size={13} /> Preview mode</button>
          </div>
        )}
      </div>

      {linkDraft && (
        <div className="admin-rte-linkbar">
          <input
            type="text"
            value={linkDraft.text}
            onChange={e => setLinkDraft(d => ({ ...d, text: e.target.value }))}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); handleInsertLink(); }
              if (e.key === 'Escape') setLinkDraft(null);
            }}
            placeholder="Anchor text (e.g. AI Checker)"
          />
          <input
            type="text"
            value={linkDraft.url}
            onChange={e => setLinkDraft(d => ({ ...d, url: e.target.value }))}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); handleInsertLink(); }
              if (e.key === 'Escape') setLinkDraft(null);
            }}
            placeholder="https://... or /blog/slug"
            autoFocus
          />
          <div className="admin-rte-linkbar-rel" role="group" aria-label="Link rel">
            <button
              type="button"
              className={linkDraft.rel === 'dofollow' ? 'active' : ''}
              onClick={() => setLinkDraft(d => ({ ...d, rel: 'dofollow' }))}
            >
              Dofollow
            </button>
            <button
              type="button"
              className={linkDraft.rel === 'nofollow' ? 'active' : ''}
              onClick={() => setLinkDraft(d => ({ ...d, rel: 'nofollow' }))}
            >
              Nofollow
            </button>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleInsertLink}>
            Insert
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLinkDraft(null)}>
            Cancel
          </button>
        </div>
      )}

      {imageDraft && (
        <div className="admin-rte-linkbar">
          <img
            src={imageDraft.dataUrl}
            alt={imageDraft.alt || 'Blog media'}
            style={{ width: '44px', height: '32px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1', flexShrink: 0 }}
          />
          <input
            type="text"
            value={imageDraft.alt}
            onChange={e => setImageDraft(d => ({ ...d, alt: e.target.value }))}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); confirmInsertImage(); }
              if (e.key === 'Escape') setImageDraft(null);
            }}
            placeholder="Enter image Alt text (for SEO & accessibility)..."
            autoFocus
          />
          <button type="button" className="btn btn-primary btn-sm" onClick={confirmInsertImage}>
            Insert Image
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setImageDraft(null)}>
            Cancel
          </button>
        </div>
      )}

      {imgError && <div className="admin-notice is-error" style={{ margin: '0.5rem 0.75rem 0' }}>{imgError}</div>}

      {expanded ? (
        <div className="admin-rte-split">
          <textarea
            ref={textareaRef}
            className="admin-rte-input is-mono"
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
          />
          <div className="admin-rte-preview tool-profile-markdown blog-markdown-prose">
            {value?.trim() ? renderMarkdown(value, { inlineImages }) : <p style={{ color: '#94a3b8' }}>Nothing to preview yet.</p>}
          </div>
        </div>
      ) : mode === 'preview' ? (
        <div className="admin-rte-preview tool-profile-markdown blog-markdown-prose">
          {value?.trim() ? renderMarkdown(value, { inlineImages }) : <p style={{ color: '#94a3b8' }}>Nothing to preview yet.</p>}
        </div>
      ) : mode === 'markdown' ? (
        <textarea
          ref={textareaRef}
          className="admin-rte-input is-mono"
          rows={rows}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <div
          ref={richRef}
          className="admin-rte-visual tool-profile-markdown blog-markdown-prose"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          data-placeholder={placeholder}
          onInput={syncFromRich}
          onKeyUp={saveRichSelection}
          onMouseUp={saveRichSelection}
          onBlur={saveRichSelection}
        />
      )}

      <div className="admin-rte-foot" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="admin-rte-counts">
          Words: {value?.trim() ? value.trim().split(/\s+/).length : 0} · Characters: {(value || '').length}
        </span>
        <button type="button" className="admin-rte-expand" onClick={() => setExpanded(v => !v)}>
          {expanded ? <><Minimize2 size={13} /> Collapse</> : <><Maximize2 size={13} /> Expand</>}
        </button>
      </div>
    </div>
  );
}

function BlogsTableView({ blogs, blogCategoriesList = [], onTogglePublished, onDelete }) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [openMenuId, setOpenMenuId] = useState(null);
  const categoryOptions = blogCategoriesList.map(c => c.name);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter(b => {
      const isLive = b.published !== false;
      if (statusFilter === 'LIVE' && !isLive) return false;
      if (statusFilter === 'DRAFT' && isLive) return false;
      if (categoryFilter !== 'All' && b.category !== categoryFilter) return false;
      return `${b.title} ${b.category} ${b.author || ''}`.toLowerCase().includes(q);
    });
  }, [blogs, query, categoryFilter, statusFilter]);

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Blogs</h2>
          <p>{filtered.length === blogs.length ? `${blogs.length} ${blogs.length === 1 ? 'entry' : 'entries'} found` : `${filtered.length} of ${blogs.length} entries`}</p>
        </div>
        <Link to="/blogs/new" className="btn btn-primary btn-sm">
          <Plus size={14} /> Add New Blog
        </Link>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Blogs..." />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="All">All Status</option>
          <option value="LIVE">LIVE</option>
          <option value="DRAFT">DRAFT</option>
        </select>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {categoryOptions.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Author</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No blog posts found.
                </td>
              </tr>
            ) : filtered.map(blog => {
              const id = blog.id || blog.slug;
              const isLive = blog.published !== false;
              return (
                <tr key={id}>
                  <td>
                    <Link to={`/blogs/${blog.slug}/edit`} className="admin-table-link">
                      <strong>{blog.title}</strong>
                    </Link>
                  </td>
                  <td>{blog.category}</td>
                  <td>
                    <button
                      type="button"
                      className={`admin-status-text ${isLive ? 'is-live' : 'is-offline'}`}
                      onClick={() => onTogglePublished(blog)}
                    >
                      {isLive ? 'LIVE' : 'DRAFT'}
                    </button>
                  </td>
                  <td>{blog.featured ? 'Featured' : '—'}</td>
                  <td>{blog.author || 'Editorial'}</td>
                  <td>{blog.date || '—'}</td>
                  <td>
                    <div className="admin-action-wrap">
                      <button
                        type="button"
                        className="admin-dots-btn"
                        onClick={() => setOpenMenuId(openMenuId === id ? null : id)}
                        aria-label={`Actions for ${blog.title}`}
                      >
                        <MoreHorizontal size={16} />
                      </button>
                      {openMenuId === id && (
                        <div className="admin-action-menu">
                          <Link to={`/blogs/${blog.slug}/edit`} onClick={() => setOpenMenuId(null)}>
                            <Pencil size={13} /> Edit Blog &amp; SEO
                          </Link>
                          <button type="button" onClick={() => { setOpenMenuId(null); onTogglePublished(blog); }}>
                            <CheckCircle2 size={13} /> {isLive ? 'Set Draft' : 'Set Live'}
                          </button>
                          <a href={`${MAIN_SITE_URL}/blog/${blog.slug}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpenMenuId(null)}>
                            <ExternalLink size={13} /> View Live Blog
                          </a>
                          <button type="button" onClick={() => { setOpenMenuId(null); onDelete(blog); }} style={{ color: '#dc2626' }}>
                            <Trash2 size={13} /> Delete Blog
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function UpdateBlogView({ blog, authors = [], blogCategoryOptions = [], saving, onSave, isNew = false }) {
  const categoryOptions = blogCategoryOptions.length > 0
    ? blogCategoryOptions
    : blogCategories.filter(c => c !== 'All guides');
  const [title, setTitle] = useState(blog.title || '');
  const [slug, setSlug] = useState(blog.slug || '');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [category, setCategory] = useState(blog.category || categoryOptions[0] || 'Buying guides');
  const [excerpt, setExcerpt] = useState(blog.excerpt || '');
  const [authorId, setAuthorId] = useState(
    () => blog.authorId || authors.find(a => a.name === blog.author)?.author_id || ''
  );
  const [author, setAuthor] = useState(blog.author || 'Online AI Tools Directory Editorial');
  const [authorBio, setAuthorBio] = useState(
    blog.authorBio || 'Independent Online AI Tools Directory editorial team reviewing software workflows, pricing models, and practical tool trade-offs.'
  );
  const [authorAvatar, setAuthorAvatar] = useState(blog.authorAvatar || '');
  const [coverImage, setCoverImage] = useState(blog.coverImage || '');
  const [coverMeta, setCoverMeta] = useState(blog.coverMeta || {
    fileName: `${blog.slug || 'blog-cover'}.webp`,
    alt: blog.title ? `${blog.title} cover` : '',
    sizeText: '—',
    dimensions: '—',
    date: new Date().toLocaleDateString('en-US')
  });
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [coverError, setCoverError] = useState('');

  const [content, setContent] = useState(() => {
    if (blog.content) return blog.content;
    if (Array.isArray(blog.contentBlocks) && blog.contentBlocks.length > 0) {
      return blog.contentBlocks
        .map(b => [b.heading ? `## ${b.heading}` : '', b.markdown, b.image ? `![${b.imageAlt || 'image'}](${b.image})` : ''].filter(Boolean).join('\n\n'))
        .join('\n\n');
    }
    return blog.intro || '';
  });
  const [faqs, setFaqs] = useState(() => (
    Array.isArray(blog.faqs) && blog.faqs.length > 0 ? blog.faqs : [{ q: '', a: '' }]
  ));
  const [inlineImages, setInlineImages] = useState(() => (
    blog.inlineImages && typeof blog.inlineImages === 'object' ? blog.inlineImages : {}
  ));

  const [published, setPublished] = useState(isNew ? false : blog.published !== false);
  const [featured, setFeatured] = useState(Boolean(blog.featured));
  const [seoOpen, setSeoOpen] = useState(Boolean(blog.metaTitle || blog.metaDescription || blog.metaKeywords));
  const [faqOpen, setFaqOpen] = useState(Array.isArray(blog.faqs) && blog.faqs.length > 0);
  const [metaTitle, setMetaTitle] = useState(blog.metaTitle || (blog.title ? `${blog.title} | Online AI Tools Directory` : ''));
  const [metaDescription, setMetaDescription] = useState(blog.metaDescription || blog.excerpt || '');
  const [metaKeywords, setMetaKeywords] = useState(blog.metaKeywords || `${blog.category || 'AI Tools'}, AI Guide`);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const estReadTime = `${Math.max(1, Math.ceil(wordCount / 180))} min read`;

  const handleCoverUpload = (file) => {
    compressWebpUpload(file, {
      label: 'Blog Image',
      maxWidth: 960,
      targetMaxChars: 95000,
      onError: setCoverError,
      onSuccess: (dataUrl, metaInfo) => {
        setCoverError('');
        setCoverImage(dataUrl);
        setCoverMeta(prev => ({ ...prev, ...metaInfo }));
      }
    });
  };

  const submitBlog = (nextPublished) => {
    const rawTitle = title.trim();
    if (nextPublished && !rawTitle) {
      setCoverError('Please enter a Title before publishing. Use "Save" to save an incomplete draft.');
      return;
    }
    setCoverError('');
    const finalTitle = rawTitle || 'Untitled Draft';
    const cleanSlug = slug.trim().replace(/^-+|-+$/g, '')
      || finalTitle.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      || `draft-${Date.now()}`;
    const blogId = blog.id || cleanSlug || `blog-${Date.now()}`;
    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
    const autoReadTime = `${Math.max(1, Math.ceil(wordCount / 180))} min read`;
    const prunedInlineImages = Object.fromEntries(
      Object.entries(inlineImages || {}).filter(([id]) => content.includes(`media://${id}`))
    );
    setPublished(nextPublished);
    onSave({
      blogId,
      slug: cleanSlug,
      title: finalTitle,
      excerpt: excerpt.trim(),
      category,
      author,
      published: nextPublished,
      featured,
      metaTitle: metaTitle.trim() || `${finalTitle} | Online AI Tools Directory`,
      metaDescription: metaDescription.trim() || excerpt.trim(),
      extra: {
        slug: cleanSlug,
        date: blog.date || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        readTime: blog.readTime || autoReadTime,
        authorId,
        authorBio,
        authorAvatar,
        accent: blog.accent || 'indigo',
        icon: blog.icon || 'sparkles',
        logos: blog.logos || [],
        coverImage,
        coverMeta,
        inlineImages: prunedInlineImages,
        content,
        contentBlocks: [],
        faqs: faqs.map(f => ({ q: f.q.trim(), a: f.a.trim() })).filter(f => f.q && f.a),
        metaKeywords
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitBlog(false);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="admin-editor-wrap blog-studio-wrap">
      <div className="blog-studio-topbar">
        <div>
          <span className="blog-studio-kicker">BLOG STUDIO</span>
          <h2 className="blog-studio-title">{isNew ? 'Add New Blog' : (title || 'Edit Blog')}</h2>
          <small className="strapi-entry-api-id">/blog/{slug || blog.slug || 'article-title'}</small>
        </div>
        <div className="admin-editor-actions">
          <Link to="/blogs" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Back to blogs
          </Link>
          {!isNew && published && (
            <a href={`${MAIN_SITE_URL}/blog/${slug || blog.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} /> View Live
            </a>
          )}
          <button type="button" className="btn btn-secondary btn-sm" disabled={saving} onClick={() => submitBlog(false)}>
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={() => submitBlog(true)}>
            <CheckCircle2 size={14} /> {saving ? 'Publishing...' : published ? 'Update & Publish' : 'Publish'}
          </button>
        </div>
      </div>

      {coverError && <div className="admin-notice is-error" role="alert" style={{ marginBottom: '1rem' }}>{coverError}</div>}

      <div className="blog-studio-grid">
        <div className="blog-studio-main">
          {/* Card 1: Article Details */}
          <section className="blog-studio-card">
            <div className="blog-studio-card-head">
              <h3>Article details</h3>
            </div>
            <div className="blog-studio-card-body">
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Article title *</label>
                  <input
                    value={title}
                    onChange={e => {
                      const val = e.target.value;
                      setTitle(val);
                      if (!slugTouched) {
                        setSlug(val.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
                      }
                    }}
                    placeholder="Enter article title..."
                  />
                </div>
                <div className="admin-field">
                  <label>Slug *</label>
                  <div className="strapi-slug-wrap">
                    <input
                      value={slug}
                      onChange={e => {
                        setSlugTouched(true);
                        setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
                      }}
                      placeholder="article-title"
                    />
                    <button
                      type="button"
                      className="strapi-slug-regen"
                      title="Regenerate slug from title"
                      onClick={() => {
                        setSlugTouched(true);
                        setSlug(title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
                      }}
                    >↻</button>
                  </div>
                </div>
              </div>

              <div className="admin-form-grid" style={{ marginTop: '0.9rem' }}>
                <div className="admin-field">
                  <div className="strapi-subbox-head" style={{ marginBottom: '0.35rem' }}>
                    <label style={{ margin: 0 }}>Blog Category *</label>
                    <Link to="/blog-categories/new" className="strapi-inline-link">+ Add Category</Link>
                  </div>
                  <div className="admin-select-wrap">
                    <select value={category} onChange={e => setCategory(e.target.value)}>
                      {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown size={16} className="admin-select-chevron" aria-hidden="true" />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Short Description *</label>
                  <textarea rows={3} value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Short summary shown on /blog..." />
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Cover Image */}
          <section className="blog-studio-card">
            <div className="blog-studio-card-head">
              <h3>Cover image</h3>
            </div>
            <div className="blog-studio-card-body">
              <button
                type="button"
                className={`blog-studio-dropzone${coverImage ? ' has-image' : ''}`}
                onClick={() => setShowCoverModal(true)}
              >
                {coverImage ? (
                  <img src={coverImage} alt={coverMeta.alt || title || 'Blog cover'} />
                ) : (
                  <div className="blog-studio-dropzone-empty">
                    <span className="blog-studio-upload-circle"><ImageIcon size={18} /></span>
                    <strong>Choose a cover image</strong>
                    <small>.WEBP · Recommended 960×621</small>
                  </div>
                )}
              </button>
              <p className="blog-studio-hint">Uploaded images are compressed to .webp and synced to Neon PostgreSQL.</p>
            </div>
          </section>

          {/* Card 3: Article Content */}
          <section className="blog-studio-card">
            <div className="blog-studio-card-head">
              <div>
                <h3>Article content</h3>
                <p>Write using Rich Text or Markdown. H2 and H3 headings automatically build the public table of contents.</p>
              </div>
            </div>
            <div className="blog-studio-card-body">
              <RichMarkdownEditor
                value={content}
                onChange={setContent}
                inlineImages={inlineImages}
                onInlineImagesChange={setInlineImages}
                rows={16}
                placeholder="Write the article here..."
              />
            </div>
          </section>

          {/* Card 4: Frequently Asked Questions */}
          <section className="blog-studio-card">
            <div className="blog-studio-card-head">
              <h3>Frequently Asked Questions</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFaqs([...faqs, { q: '', a: '' }])}
              >
                <Plus size={14} /> Add FAQ
              </button>
            </div>
            <div className="blog-studio-card-body">
              <div className="blog-studio-faq-list">
                {faqs.map((faq, idx) => (
                  <div className="blog-studio-faq-row" key={idx}>
                    <span className="blog-studio-faq-num">{idx + 1}</span>
                    <div className="blog-studio-faq-fields">
                      <div className="admin-field">
                        <label>Question</label>
                        <input
                          value={faq.q}
                          onChange={e => setFaqs(faqs.map((item, i) => i === idx ? { ...item, q: e.target.value } : item))}
                          placeholder="e.g. How does this work?"
                        />
                      </div>
                      <div className="admin-field">
                        <label>Answer</label>
                        <textarea
                          rows={2}
                          value={faq.a}
                          onChange={e => setFaqs(faqs.map((item, i) => i === idx ? { ...item, a: e.target.value } : item))}
                          placeholder="Write a clear and useful answer."
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="blog-studio-faq-remove"
                      onClick={() => {
                        const next = faqs.filter((_, i) => i !== idx);
                        setFaqs(next.length > 0 ? next : [{ q: '', a: '' }]);
                      }}
                      aria-label="Remove FAQ"
                      title="Remove FAQ"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <aside className="blog-studio-side">
          {/* Side Card 1: Publish */}
          <section className="blog-studio-card">
            <div className="blog-studio-card-head">
              <h3>Publish</h3>
            </div>
            <div className="blog-studio-card-body">
              <div className="admin-field">
                <label>Status</label>
                <div className="admin-select-wrap">
                  <select value={published ? 'published' : 'draft'} onChange={e => setPublished(e.target.value === 'published')}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                  <ChevronDown size={16} className="admin-select-chevron" aria-hidden="true" />
                </div>
              </div>

              <label className="strapi-featured-check" style={{ marginTop: '0.85rem' }}>
                <input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} />
                <span>Featured Guide</span>
              </label>

              <dl className="strapi-info-dl" style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid #f1f5f9' }}>
                <div><dt>Published</dt><dd>{published ? 'Live' : 'Not published'}</dd></div>
                <div><dt>Date</dt><dd>{blog.date || 'New article'}</dd></div>
                <div><dt>Read time</dt><dd>{estReadTime}</dd></div>
                <div><dt>Words</dt><dd>{wordCount}</dd></div>
              </dl>

              <div className="blog-studio-side-actions">
                <button type="button" className="btn btn-secondary btn-sm" disabled={saving} onClick={() => submitBlog(false)}>
                  {saving ? 'Saving...' : 'Save Draft'}
                </button>
                <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={() => submitBlog(true)}>
                  {saving ? 'Saving...' : published ? 'Update' : 'Publish'}
                </button>
              </div>
            </div>
          </section>

          {/* Side Card 2: SEO */}
          <section className="blog-studio-card">
            <div className="blog-studio-card-head">
              <h3>SEO</h3>
            </div>
            <div className="blog-studio-card-body">
              <div className="admin-field">
                <div className="blog-studio-label-row">
                  <label>SEO title</label>
                  <span>{metaTitle.length}/60</span>
                </div>
                <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} placeholder="SEO title..." />
              </div>

              <div className="admin-field" style={{ marginTop: '0.85rem' }}>
                <div className="blog-studio-label-row">
                  <label>SEO description</label>
                  <span>{metaDescription.length}/160</span>
                </div>
                <textarea rows={4} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} placeholder="SEO description..." />
              </div>

              <div className="admin-field" style={{ marginTop: '0.85rem' }}>
                <label>Meta keywords</label>
                <input value={metaKeywords} onChange={e => setMetaKeywords(e.target.value)} placeholder="keyword 1, keyword 2" />
              </div>
            </div>
          </section>

          {/* Side Card 3: Author */}
          <section className="blog-studio-card">
            <div className="blog-studio-card-head">
              <h3>Author</h3>
              <Link to="/authors/new" className="strapi-inline-link">+ Add Author</Link>
            </div>
            <div className="blog-studio-card-body">
              <div className="admin-field">
                <div className="admin-select-wrap">
                  <select
                    value={authorId}
                    onChange={e => {
                      const id = e.target.value;
                      setAuthorId(id);
                      const found = authors.find(a => a.author_id === id);
                      if (found) {
                        setAuthor(found.name);
                        setAuthorBio(found.bio || '');
                        setAuthorAvatar(found.avatar || '');
                      }
                    }}
                  >
                    <option value="">Select Author</option>
                    {authors.map(a => (
                      <option key={a.author_id} value={a.author_id}>{a.name}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="admin-select-chevron" aria-hidden="true" />
                </div>
              </div>
              {!authorId && (
                <div style={{ display: 'grid', gap: '0.7rem', marginTop: '0.75rem' }}>
                  <div className="admin-field">
                    <label>Author Name</label>
                    <input value={author} onChange={e => setAuthor(e.target.value)} placeholder="Author name" />
                  </div>
                  <div className="admin-field">
                    <label>Author Bio</label>
                    <textarea rows={2} value={authorBio} onChange={e => setAuthorBio(e.target.value)} placeholder="Short author bio..." />
                  </div>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>

      {showCoverModal && (
        <MediaDetailsModal
          title="Blog Cover Details"
          src={coverImage}
          meta={coverMeta}
          onClose={() => setShowCoverModal(false)}
          onReplace={handleCoverUpload}
          onDelete={() => {
            setCoverImage('');
            setShowCoverModal(false);
          }}
          onFinish={(updatedMeta, resizedSrc) => {
            setCoverMeta(updatedMeta);
            if (resizedSrc) setCoverImage(resizedSrc);
            setShowCoverModal(false);
          }}
        />
      )}
    </form>
  );
}

function BlogCategoriesTableView({ categories, onDelete }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Blog Categories</h2>
          <p>{categories.length} {categories.length === 1 ? 'entry' : 'entries'} found</p>
        </div>
        <Link to="/blog-categories/new" className="btn btn-primary btn-sm">
          <Plus size={14} /> Create new entry
        </Link>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug / ID</th>
              <th>Created At</th>
              <th>State</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No blog categories found. Click &quot;+ Create new entry&quot; to add one.
                </td>
              </tr>
            ) : categories.map(c => (
              <tr key={c.category_id}>
                <td>
                  <Link to={`/blog-categories/${c.category_id}/edit`} className="admin-table-link">
                    <strong>{c.name}</strong>
                  </Link>
                </td>
                <td><code>{c.category_id}</code></td>
                <td>{formatAdminDate(c.created_at)}</td>
                <td><span className="admin-status-badge is-live">Published</span></td>
                <td>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <Link to={`/blog-categories/${c.category_id}/edit`} className="btn btn-secondary btn-sm">Edit</Link>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onDelete(c)} style={{ color: '#dc2626' }}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function UpdateBlogCategoryView({ category, saving, onSave, isNew = false }) {
  const [name, setName] = useState(category.name || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const categoryId = category.category_id || name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `cat-${Date.now()}`;
    onSave({ categoryId, name });
  };

  return (
    <form onSubmit={handleSubmit} className="admin-editor-wrap">
      <div className="admin-editor-head">
        <Link to="/blog-categories" className="btn btn-secondary btn-sm">
          <ArrowLeft size={14} /> Back to BlogCategory
        </Link>
        <div className="admin-editor-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? 'Saving...' : isNew ? 'Save Category' : 'Update Category'}
          </button>
          <Link to="/blog-categories" className="btn btn-secondary btn-sm">Cancel</Link>
        </div>
      </div>

      <section className="admin-card" style={{ maxWidth: '680px' }}>
        <div className="admin-field">
          <label>Title *</label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. AI Agents"
            required
          />
        </div>
      </section>
    </form>
  );
}

function AuthorsTableView({ authors, onDelete }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Authors</h2>
          <p>{authors.length} {authors.length === 1 ? 'entry' : 'entries'} found</p>
        </div>
        <Link to="/authors/new" className="btn btn-primary btn-sm">
          <Plus size={14} /> Add Author
        </Link>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Avatar</th>
              <th>Author Name</th>
              <th>Bio</th>
              <th>Updated</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {authors.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No authors added yet. Click &quot;+ Add Author&quot; to create one.
                </td>
              </tr>
            ) : authors.map(a => (
              <tr key={a.author_id}>
                <td>
                  {a.avatar ? (
                    <img src={a.avatar} alt={a.name} className="admin-table-logo" />
                  ) : (
                    <span className="admin-table-logo" style={{ display: 'inline-grid', placeItems: 'center', background: '#eef2ff', color: '#4f46e5', fontWeight: 700 }}>
                      {(a.name || 'A').charAt(0).toUpperCase()}
                    </span>
                  )}
                </td>
                <td>
                  <Link to={`/authors/${a.author_id}/edit`} className="admin-table-link">
                    <strong>{a.name}</strong>
                  </Link>
                </td>
                <td style={{ maxWidth: '340px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.bio || '—'}</td>
                <td>{formatAdminDate(a.updated_at)}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <Link to={`/authors/${a.author_id}/edit`} className="btn btn-secondary btn-sm">Edit</Link>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onDelete(a)} style={{ color: '#dc2626' }}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function UpdateAuthorView({ author, saving, onSave, isNew = false }) {
  const [name, setName] = useState(author.name || '');
  const [bio, setBio] = useState(author.bio || '');
  const [avatar, setAvatar] = useState(author.avatar || '');
  const [avatarError, setAvatarError] = useState('');

  const handleAvatarUpload = (file) => {
    compressWebpUpload(file, {
      label: 'Author Avatar',
      maxWidth: 256,
      targetMaxChars: 24000,
      onError: setAvatarError,
      onSuccess: (dataUrl) => {
        setAvatarError('');
        setAvatar(dataUrl);
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const authorId = author.author_id || name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || `author-${Date.now()}`;
    onSave({ authorId, name, bio, avatar });
  };

  return (
    <form onSubmit={handleSubmit} className="admin-editor-wrap">
      <div className="admin-editor-head">
        <Link to="/authors" className="btn btn-secondary btn-sm">
          <ArrowLeft size={14} /> Back to AddAuthor
        </Link>
        <div className="admin-editor-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? 'Saving...' : isNew ? 'Save Author' : 'Update Author'}
          </button>
          <Link to="/authors" className="btn btn-secondary btn-sm">Cancel</Link>
        </div>
      </div>

      <section className="admin-card" style={{ maxWidth: '680px' }}>
        <div className="admin-card-head"><div><h2>Author Details</h2></div></div>
        {avatarError && <div className="admin-notice is-error" role="alert">{avatarError}</div>}

        <div className="admin-field">
          <label>Author Name *</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Harshil Barvaliya" required />
        </div>

        <div className="admin-field" style={{ marginTop: '0.85rem' }}>
          <label>Author Bio</label>
          <textarea rows={3} value={bio} onChange={e => setBio(e.target.value)} placeholder="Short bio shown on blog articles..." />
        </div>

        <div className="admin-field" style={{ marginTop: '0.85rem' }}>
          <label>Author Avatar (.webp — optional)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {avatar && <img src={avatar} alt={name} className="admin-table-logo" style={{ width: '48px', height: '48px', borderRadius: '50%' }} />}
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              {avatar ? 'Replace .webp Avatar' : 'Upload .webp Avatar'}
              <input
                type="file"
                accept=".webp,image/webp"
                hidden
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) handleAvatarUpload(file);
                  e.target.value = '';
                }}
              />
            </label>
            {avatar && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAvatar('')}>
                Remove
              </button>
            )}
          </div>
        </div>
      </section>
    </form>
  );
}

function BulletListEditor({ label, tone, items, onChange, placeholder, addLabel }) {
  const updateItem = (idx, value) => {
    onChange(items.map((item, i) => (i === idx ? value : item)));
  };
  const removeItem = (idx) => {
    const next = items.filter((_, i) => i !== idx);
    onChange(next.length > 0 ? next : ['']);
  };
  const addItem = () => onChange([...items, '']);

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className="admin-bullet-list">
        {items.map((item, idx) => (
          <div className="admin-bullet-row" key={idx}>
            <span className={`admin-bullet-dot ${tone}`} aria-hidden="true">•</span>
            <input
              value={item}
              onChange={e => updateItem(idx, e.target.value)}
              placeholder={placeholder}
            />
            <button type="button" className="admin-bullet-remove" onClick={() => removeItem(idx)} aria-label={`Remove ${label} item`}>
              ×
            </button>
          </div>
        ))}
        <button type="button" className="admin-bullet-add" onClick={addItem}>{addLabel}</button>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, detail, tone }) { return <div className="admin-stat"><div className={`admin-stat-icon ${tone}`}><Icon size={19} /></div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>; }
function Status({ value }) { return <span className={`status-pill ${String(value || '').toLowerCase().replaceAll(' ', '-')}`}>{value}</span>; }
function encodeCanvasWebp(canvas, targetMaxChars = 95000) {
  let dataUrl = canvas.toDataURL('image/webp', 0.76);
  if (dataUrl.length > targetMaxChars) dataUrl = canvas.toDataURL('image/webp', 0.65);
  if (dataUrl.length > targetMaxChars) dataUrl = canvas.toDataURL('image/webp', 0.54);
  if (dataUrl.length > targetMaxChars) dataUrl = canvas.toDataURL('image/webp', 0.42);
  return dataUrl;
}

function compressWebpUpload(file, { label, maxWidth, targetMaxChars, onSuccess, onError }) {
  const effectiveMaxWidth = Math.min(maxWidth || 800, 800);
  const effectiveTargetChars = Math.min(targetMaxChars || 45000, 45000);
  if (!file) return;
  const isWebp = file.type === 'image/webp' || file.name.toLowerCase().endsWith('.webp');
  if (!isWebp) {
    onError?.(`${label}: "${file.name}" rejected. Only .webp format is allowed.`);
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, effectiveMaxWidth / (img.width || effectiveMaxWidth));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = encodeCanvasWebp(canvas, effectiveTargetChars);
      const savedKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
      onSuccess(dataUrl, {
        fileName: file.name,
        sizeText: `${savedKb}KB`,
        dimensions: `${canvas.width}×${canvas.height}`,
        date: new Date().toLocaleDateString('en-US')
      });
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}

function formatAdminDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function PaymentHistoryAdmin({ logs }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const fromTs = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTs = toDate ? new Date(`${toDate}T23:59:59`).getTime() : null;
    return (logs || []).filter((item) => {
      if (statusFilter !== 'All' && String(item.status || '').toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      if (fromTs || toTs) {
        const ts = item.created_at ? new Date(item.created_at).getTime() : 0;
        if (fromTs && ts < fromTs) return false;
        if (toTs && ts > toTs) return false;
      }
      if (q) {
        const hay = `${item.user_name || ''} ${item.user_email || ''} ${item.plan_name || ''} ${item.order_id || ''} ${item.tool_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [logs, query, statusFilter, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRows = filtered.slice(startIdx, startIdx + pageSize);

  const statusColor = (status) => {
    const s = String(status || '').toLowerCase();
    if (s === 'success') return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' };
    if (s === 'failed') return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)' };
    if (s === 'cancelled') return { color: '#64748b', bg: 'rgba(100, 116, 139, 0.12)' };
    return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' };
  };

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Payment History</h2>
          <p>{filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} found</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <span>Show</span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            style={{
              padding: '0.38rem 0.65rem',
              borderRadius: '8px',
              border: '1px solid var(--border-medium)',
              background: '#ffffff',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
              fontWeight: 600
            }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span>entries</span>
        </div>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search by name, email, plan, or order ID..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="All">All Status</option>
          <option value="Success">Success</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => { setFromDate(e.target.value); setPage(1); }}
          title="From Date"
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: '10px',
            border: '1px solid var(--border-medium)',
            background: '#ffffff',
            color: 'var(--text-primary)',
            fontSize: '0.85rem'
          }}
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => { setToDate(e.target.value); setPage(1); }}
          title="To Date"
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: '10px',
            border: '1px solid var(--border-medium)',
            background: '#ffffff',
            color: 'var(--text-primary)',
            fontSize: '0.85rem'
          }}
        />
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Transaction Date</th>
              <th>Plan Name</th>
              <th>Plan Price</th>
              <th>Amount</th>
              <th>Currency</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                  No payment records found yet.
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const badge = statusColor(row.status);
                return (
                  <tr key={row.order_id || row.id}>
                    <td><strong>{row.user_name || '—'}</strong></td>
                    <td>{row.user_email || '—'}</td>
                    <td>{formatAdminDate(row.created_at)}</td>
                    <td>{row.plan_name || row.plan_id || '—'}</td>
                    <td>${Number(row.plan_price || 0).toFixed(2)}</td>
                    <td>${Number(row.amount || 0).toFixed(2)}</td>
                    <td>{row.currency || 'USD'}</td>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '0.22rem 0.65rem',
                          borderRadius: '999px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: badge.color,
                          background: badge.bg
                        }}
                      >
                        {row.status || 'Pending'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        title="View payment details"
                        onClick={() => setSelectedLog(row)}
                      >
                        <MoreHorizontal size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <span>
            Showing {startIdx + 1} to {Math.min(startIdx + pageSize, filtered.length)} of {filtered.length} entries
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <span style={{ padding: '0 0.5rem', fontWeight: 600 }}>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {selectedLog && (
        <div className="admin-confirm-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedLog(null)}>
          <div className="admin-confirm-modal" style={{ maxWidth: '480px', textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>Payment Details</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedLog(null)}><X size={15} /></button>
            </div>
            <div style={{ display: 'grid', gap: '0.6rem', fontSize: '0.9rem' }}>
              <div><strong>User:</strong> {selectedLog.user_name || '—'} ({selectedLog.user_email || '—'})</div>
              <div><strong>Order ID:</strong> <code>{selectedLog.order_id}</code></div>
              <div><strong>Plan:</strong> {selectedLog.plan_name || selectedLog.plan_id} (${Number(selectedLog.plan_price || 0).toFixed(2)})</div>
              <div><strong>Amount Charged:</strong> ${Number(selectedLog.amount || 0).toFixed(2)} {selectedLog.currency || 'USD'}</div>
              <div><strong>Status:</strong> {selectedLog.status}</div>
              <div><strong>Provider:</strong> {selectedLog.provider || 'paypal'}</div>
              <div><strong>Tool Submitted:</strong> {selectedLog.tool_name || 'Not submitted yet'}</div>
              <div><strong>Date:</strong> {formatAdminDate(selectedLog.created_at)}</div>
              {selectedLog.error_message && (
                <div style={{ color: '#ef4444' }}><strong>Error / Note:</strong> {selectedLog.error_message}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
