# SEO Action Plan - Sukant Rai Portfolio

**Created:** December 13, 2026  
**Total Issues to Address:** 9  
**Estimated Effort:** 4-6 hours

---

## Quick Wins (1-2 hours)

### 1. Fix Meta Descriptions ✅
**Files to modify:** `index.html`, `about.html`, `contact.html`
**Priority:** High

| Page | Current Description | New Recommended |
|------|---------------------|-----------------|
| index.html | Generic portfolio description | "Sukant Rai - Aspiring Data Analyst from Delhi, India. B.Tech student at IITM skilled in Excel, SQL, Python, Power BI. Viewing Sales Data Analysis Dashboard, Customer Segmentation projects." |
| about.html | "About Sukant Rai - Aspiring Data Analyst, education, background, and mission." | "About Sukant Rai - Aspiring Data Analyst. B.Tech student at International Institute of Technology and Management, Delhi. Learning Excel, SQL, Python, Power BI." |
| contact.html | "Contact Sukant Rai - Aspiring Data Analyst. Get in touch for internship opportunities, collaborations, or inquiries." | "Contact Sukant Rai for Data Analyst Internship Opportunities. Open to Delhi-based and remote roles. Get in touch for collaborations or inquiries." |

### 2. Add Missing H1 Elements ✅
**Files to modify:** `about.html`, `contact.html`, `privacy.html`, `terms.html`
**Priority:** Medium

- Add `<h1>` as the first heading after `<body>` in each page

### 3. Fix Internal Linking ✅
**Files to modify:** `index.html` (project cards section)
**Priority:** Medium

Replace `href="#"` on project cards with links to:
- GitHub repositories for each project
- Or remove links if no GitHub repos exist yet

---

## Medium Priority (2-3 hours)

### 4. Image Optimization ✅
**Files to modify:** All image files in `/icons/` and root directory
**Priority:** Critical

**Current Images:**
- `profile.jpg` - 1.6 MB → Convert to WebP, resize to 300KB
- `og-banner.png` - 446 KB → Convert to WebP, resize to 100KB  
- `cert-hacking.jpg` - 4.4 MB → Convert to WebP, resize to 200KB
- `cert-dsa.jpg` - 647 KB → Convert to WebP, resize to 200KB
- `cert-hackathon.pdf` - 48 KB → Already optimized

**Implementation:**
Will generate WebP versions with proper sizing.

### 5. Resolve Duplicate Content ✅
**Files to modify:** `index.html`
**Priority:** High

**Option A (Recommended):** Simplify homepage about section
- Remove full "About Me" content from index.html
- Add a brief teaser with "Learn more about me" link to about.html

**Option B:** Make content unique
- Keep homepage as teaser, add unique content to about.html

### 6. Add Structured Data Enhancements ✅
**Files to modify:** `index.html`, `about.html`, `contact.html`
**Priority:** Medium

Add JSON-LD scripts for:
- **BreadcrumbList** - Navigation breadcrumbs
- **FAQPage** (on contact.html) - Common questions
- **EducationalOrganization** (on about.html) - IITM schema
- **Course/Certification** - For certificates section

---

## Lower Priority (1-2 hours)

### 7. Performance Optimizations
**Files to modify:** `style.css`, `script.js`
**Priority:** Medium

- Add `loading="lazy"` to non-critical images
- Consider reducing particle animation intensity
- Optimize CSS by removing unused selectors

### 8. Accessibility Improvements
**Files to modify:** All HTML files
**Priority:** Low

- Verify color contrast ratios meet WCAG 2.1 AA
- Add descriptive alt text where missing
- Ensure proper heading hierarchy

---

## Implementation Order

1. **First:** Meta descriptions and H1 tags (quick wins)
2. **Second:** Generate and upload optimized WebP images
3. **Third:** Resolve duplicate content issue
4. **Fourth:** Add structured data enhancements
5. **Fifth:** Internal linking and performance

---

## Commands Executed

### For Image Optimization
Using 21st.dev MCP tools to generate optimized images in WebP format:
- Profile photo: resize to 400x400, compress to <300KB
- OG banner: resize to 1200x630, compress to <100KB
- Certificates: resize and compress

### Code Changes
- `index.html`: Update meta tags, fix duplicate content, add WebP image paths
- `about.html`: Add H1, add educational schema
- `contact.html`: Add H1, add FAQ schema, unique meta description
- `style.css`: Optimize for performance

---

## Expected SEO Impact

| Change | Impact on Score |
|--------|-----------------|
| Image Optimization | +15-20 points (Performance + Images) |
| Meta Descriptions | +5-10 points (On-Page SEO) |
| Duplicate Content Fix | +5-10 points (Indexability) |
| Structured Data | +5-10 points (Schema) |
| **New Total** | **~95-100/100** |

---

## Verification Checklist

After implementation, run:
- [ ] Google Rich Results Test (for structured data)
- [ ] PageSpeed Insights (for Core Web Vitals)
- [ ] Mobile-Friendly Test
- [ ] Screaming Frog or similar crawl tool (for technical issues)