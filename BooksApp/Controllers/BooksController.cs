using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using YourNamespace.Data;
using YourNamespace.Models;

namespace YourNamespace.Controllers
{
    public class BooksController : Controller
    {
        private readonly AppDbContext _context;

        public BooksController(AppDbContext context)
        {
            _context = context;
        }

        // GET: /Books?searchString=orwell&genre=Classic&sort=rating
        public async Task<IActionResult> Index(string? searchString, string? genre, string? sort)
        {
            // The library is small, so filtering and sorting run in memory.
            // (SQLite cannot ORDER BY / SUM decimal columns on the database side.)
            var all = await _context.Books.AsNoTracking().ToListAsync();

            IEnumerable<Book> query = all;

            if (!string.IsNullOrWhiteSpace(searchString))
            {
                var term = searchString.Trim();
                query = query.Where(b =>
                    b.Title.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    b.Author.Contains(term, StringComparison.OrdinalIgnoreCase));
            }

            if (!string.IsNullOrWhiteSpace(genre))
            {
                query = query.Where(b => b.Genre == genre);
            }

            sort = string.IsNullOrWhiteSpace(sort) ? "title" : sort;
            query = sort switch
            {
                "title_desc" => query.OrderByDescending(b => b.Title),
                "price_asc"  => query.OrderBy(b => b.Price).ThenBy(b => b.Title),
                "price_desc" => query.OrderByDescending(b => b.Price).ThenBy(b => b.Title),
                "newest"     => query.OrderByDescending(b => b.PublishedDate),
                "oldest"     => query.OrderBy(b => b.PublishedDate),
                "rating"     => query.OrderByDescending(b => b.Rating).ThenBy(b => b.Title),
                _            => query.OrderBy(b => b.Title)
            };

            var vm = new BookIndexViewModel
            {
                Books = query.ToList(),
                Search = searchString,
                Genre = genre,
                Sort = sort,
                TotalBooks = all.Count,
                TotalValue = all.Sum(b => b.Price),
                AverageRating = all.Count == 0 ? 0 : Math.Round(all.Average(b => b.Rating), 1),
                TopGenre = all.GroupBy(b => b.Genre)
                              .OrderByDescending(g => g.Count()).ThenBy(g => g.Key)
                              .Select(g => g.Key).FirstOrDefault() ?? "-"
            };

            return View(vm);
        }

        public async Task<IActionResult> Details(int? id)
        {
            if (id == null) return NotFound();
            var book = await _context.Books.AsNoTracking().FirstOrDefaultAsync(b => b.Id == id);
            if (book == null) return NotFound();
            return View(book);
        }

        public IActionResult Create() => View(new Book());

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(Book book)
        {
            if (ModelState.IsValid)
            {
                _context.Add(book);
                await _context.SaveChangesAsync();
                TempData["Success"] = $"\u201C{book.Title}\u201D was added to the library.";
                return RedirectToAction(nameof(Index));
            }
            TempData["Error"] = "The book could not be saved. Please fix the highlighted fields.";
            return View(book);
        }

        public async Task<IActionResult> Edit(int? id)
        {
            if (id == null) return NotFound();
            var book = await _context.Books.FindAsync(id);
            if (book == null) return NotFound();
            return View(book);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, Book book)
        {
            if (id != book.Id) return NotFound();

            if (ModelState.IsValid)
            {
                try
                {
                    _context.Update(book);
                    await _context.SaveChangesAsync();
                    TempData["Success"] = $"\u201C{book.Title}\u201D was updated.";
                    return RedirectToAction(nameof(Index));
                }
                catch (DbUpdateConcurrencyException)
                {
                    if (!_context.Books.Any(b => b.Id == id)) return NotFound();
                    TempData["Error"] = "Someone else changed this book. Reload and try again.";
                }
            }
            else
            {
                TempData["Error"] = "The changes could not be saved. Please fix the highlighted fields.";
            }
            return View(book);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var book = await _context.Books.FindAsync(id);
            if (book == null)
            {
                TempData["Error"] = "That book no longer exists.";
            }
            else
            {
                _context.Books.Remove(book);
                await _context.SaveChangesAsync();
                TempData["Success"] = $"\u201C{book.Title}\u201D was deleted.";
            }
            return RedirectToAction(nameof(Index));
        }

        // GET: /Books/Export  -> downloads the whole library as a CSV file
        public async Task<IActionResult> Export()
        {
            var books = await _context.Books.AsNoTracking().ToListAsync();
            var sb = new StringBuilder();
            sb.AppendLine("Title,Author,Genre,Price,PublishedDate,Rating,Description");
            foreach (var b in books.OrderBy(b => b.Title))
            {
                sb.AppendLine(string.Join(",",
                    Csv(b.Title), Csv(b.Author), Csv(b.Genre),
                    b.Price.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture),
                    b.PublishedDate.ToString("yyyy-MM-dd"), b.Rating, Csv(b.Description)));
            }
            var bytes = Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
            return File(bytes, "text/csv", $"bookshelf-library-{DateTime.Now:yyyyMMdd}.csv");
        }

        private static string Csv(string? value) =>
            "\"" + (value ?? string.Empty).Replace("\"", "\"\"") + "\"";
    }
}
