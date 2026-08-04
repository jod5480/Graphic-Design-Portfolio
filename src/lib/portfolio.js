import fs from 'fs';
import path from 'path';

// ── Supported image extensions ────────────────────────────────────────────────
const IMAGE_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif',
]);

function isImageFile(filename) {
  return IMAGE_EXTENSIONS.has(path.extname(filename).toLowerCase());
}

// ── Slug helper ───────────────────────────────────────────────────────────────
function generateSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ── Parse "01-Name" folder conventions ────────────────────────────────────────
function parseName(folderName) {
  const match = folderName.match(/^(\d+)-(.+)$/);
  if (match) return { order: parseInt(match[1], 10), name: match[2].trim() };
  return { order: 999, name: folderName };
}

// ── Module-level cache (lives for the lifetime of the server process) ─────────
// In dev (next dev) the module re-evaluates on every code change, so the cache
// stays fresh. In production the data is computed once at startup / build time.
let _cachedData = null;

/**
 * getPortfolioData()
 *
 * Reads public/portfolio/ on the server filesystem and returns a flat data
 * structure of { categories, subcategories, works }.
 *
 * Results are memoised so repeated calls (e.g. multiple Server Components on
 * the same request) are free.
 */
export function getPortfolioData() {
  if (_cachedData) return _cachedData;

  const baseDir = path.join(process.cwd(), 'public', 'portfolio');

  const categories = [];
  const subcategories = [];
  const works = [];

  // Gracefully handle missing portfolio directory
  if (!fs.existsSync(baseDir)) {
    console.warn('[portfolio] public/portfolio directory not found — no works loaded.');
    _cachedData = { categories, subcategories, works };
    return _cachedData;
  }

  let catFolders;
  try {
    catFolders = fs
      .readdirSync(baseDir, { withFileTypes: true })
      .filter((d) => d.isDirectory());
  } catch (err) {
    console.error('[portfolio] Failed to read portfolio base directory:', err.message);
    _cachedData = { categories, subcategories, works };
    return _cachedData;
  }

  for (const catDir of catFolders) {
    const catParsed = parseName(catDir.name);
    const catSlug = generateSlug(catParsed.name);
    const catId = `cat_${catSlug}`;
    const fullCatPath = path.join(baseDir, catDir.name);

    let items;
    try {
      items = fs.readdirSync(fullCatPath, { withFileTypes: true });
    } catch (err) {
      console.warn(`[portfolio] Skipping unreadable category folder "${catDir.name}":`, err.message);
      continue;
    }

    const catFiles = items.filter((f) => f.isFile() && isImageFile(f.name));
    const subcatFolders = items.filter((d) => d.isDirectory());
    const hasDirectWorks = subcatFolders.length === 0 && catFiles.length > 0;

    // Prefer an explicit cover.* file; fall back to the first image found later.
    let coverImagePath = findCoverImage(catDir.name, catFiles, fullCatPath, null);

    // ── Subcategories ─────────────────────────────────────────────────────────
    for (const subcatDir of subcatFolders) {
      const subcatParsed = parseName(subcatDir.name);
      const subcatSlug = generateSlug(subcatParsed.name);
      const subcatId = `subcat_${catSlug}_${subcatSlug}`;
      const fullSubcatPath = path.join(fullCatPath, subcatDir.name);

      let subcatItems;
      try {
        subcatItems = fs.readdirSync(fullSubcatPath, { withFileTypes: true });
      } catch (err) {
        console.warn(`[portfolio] Skipping unreadable subcategory "${subcatDir.name}":`, err.message);
        continue;
      }

      const subcatFiles = subcatItems.filter((f) => f.isFile() && isImageFile(f.name));
      let subcatCoverPath = findCoverImage(
        catDir.name,
        subcatFiles,
        fullSubcatPath,
        subcatDir.name,
      );

      for (const workFile of subcatFiles) {
        if (isCoverFilename(workFile.name)) continue;

        const workSlug = generateSlug(path.parse(workFile.name).name);
        const workId = `work_${subcatId}_${workSlug}`;
        const workPath = buildPublicPath(catDir.name, subcatDir.name, workFile.name);

        works.push({
          id: workId,
          category_id: catId,
          subcategory_id: subcatId,
          title: path.parse(workFile.name).name,
          image_path: workPath,
          order: works.length + 1,
        });

        // Use first work image as subcat cover if no explicit cover found
        if (!subcatCoverPath) subcatCoverPath = workPath;
      }

      subcategories.push({
        id: subcatId,
        category_id: catId,
        name: subcatParsed.name,
        slug: subcatSlug,
        cover_image_path: subcatCoverPath || '/assets/page_5.jpg',
        order: subcatParsed.order,
      });

      // Bubble subcat cover up to the parent category if needed
      if (!coverImagePath && subcatCoverPath) coverImagePath = subcatCoverPath;
    }

    // ── Direct works (no subcategories) ──────────────────────────────────────
    if (hasDirectWorks) {
      for (const workFile of catFiles) {
        if (isCoverFilename(workFile.name)) continue;

        const workSlug = generateSlug(path.parse(workFile.name).name);
        const workId = `work_${catId}_${workSlug}`;
        const workPath = buildPublicPath(catDir.name, null, workFile.name);

        works.push({
          id: workId,
          category_id: catId,
          subcategory_id: null,
          title: path.parse(workFile.name).name,
          image_path: workPath,
          order: works.length + 1,
        });

        if (!coverImagePath) coverImagePath = workPath;
      }
    }

    categories.push({
      id: catId,
      name: catParsed.name,
      slug: catSlug,
      cover_image_path: coverImagePath || '/assets/page_4.jpg',
      thumbnail_path: coverImagePath || '/assets/page_4.jpg',
      order: catParsed.order,
    });
  }

  _cachedData = {
    categories: categories.sort((a, b) => a.order - b.order),
    subcategories: subcategories.sort((a, b) => a.order - b.order),
    works,
  };

  return _cachedData;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function isCoverFilename(filename) {
  const lower = filename.toLowerCase();
  return lower === 'cover.jpg' || lower === 'cover.png' || lower === 'cover.webp';
}

/**
 * Looks for an explicit cover.* file in `fileList`; returns a /public URL or null.
 * `subcatName` may be null for top-level category covers.
 */
function findCoverImage(catName, fileList, _fullPath, subcatName) {
  const coverFile = fileList.find((f) => isCoverFilename(f.name));
  if (!coverFile) return null;
  return buildPublicPath(catName, subcatName, coverFile.name);
}

/** Build a URL-safe path relative to /public. */
function buildPublicPath(catName, subcatName, filename) {
  const parts = ['/portfolio', encodeURIComponent(catName)];
  if (subcatName) parts.push(encodeURIComponent(subcatName));
  parts.push(encodeURIComponent(filename));
  return parts.join('/');
}
