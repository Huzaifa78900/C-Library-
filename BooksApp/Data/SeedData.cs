using YourNamespace.Models;

namespace YourNamespace.Data
{
    public static class SeedData
    {
        /// <summary>Adds sample books the first time the app runs (only if the table is empty).</summary>
        public static void Initialize(AppDbContext db)
        {
            if (db.Books.Any()) return;

            db.Books.AddRange(
                new Book
                {
                    Title = "Animal Farm", Author = "George Orwell", Genre = "Classic",
                    Price = 9.99m, PublishedDate = new DateTime(1945, 8, 17), Rating = 5,
                    Description = "A farmyard revolution slowly turns into the very tyranny it set out to overthrow. A short, sharp political fable."
                },
                new Book
                {
                    Title = "Pride and Prejudice", Author = "Jane Austen", Genre = "Classic",
                    Price = 7.99m, PublishedDate = new DateTime(1813, 1, 28), Rating = 5,
                    Description = "Elizabeth Bennet and Mr Darcy navigate class, manners and first impressions in Regency England."
                },
                new Book
                {
                    Title = "The Alchemist", Author = "Paulo Coelho", Genre = "Fiction",
                    Price = 12.50m, PublishedDate = new DateTime(1988, 1, 1), Rating = 4,
                    Description = "A young shepherd travels toward the Egyptian pyramids in search of treasure and learns to follow his personal legend."
                },
                new Book
                {
                    Title = "Atomic Habits", Author = "James Clear", Genre = "Self-Help",
                    Price = 18.00m, PublishedDate = new DateTime(2018, 10, 16), Rating = 5,
                    Description = "A practical guide to building good habits and breaking bad ones through small, consistent changes."
                },
                new Book
                {
                    Title = "The Pragmatic Programmer", Author = "Andrew Hunt & David Thomas", Genre = "Technology",
                    Price = 42.50m, PublishedDate = new DateTime(1999, 10, 20), Rating = 5,
                    Description = "Timeless advice on craftsmanship, tooling and thinking like a professional software developer."
                },
                new Book
                {
                    Title = "Clean Code", Author = "Robert C. Martin", Genre = "Technology",
                    Price = 39.99m, PublishedDate = new DateTime(2008, 8, 1), Rating = 4,
                    Description = "Principles and examples for writing readable, maintainable code, with refactoring case studies."
                },
                new Book
                {
                    Title = "A Brief History of Time", Author = "Stephen Hawking", Genre = "Science",
                    Price = 15.00m, PublishedDate = new DateTime(1988, 3, 1), Rating = 4,
                    Description = "From the Big Bang to black holes: an accessible tour of modern cosmology for general readers."
                },
                new Book
                {
                    Title = "Sapiens", Author = "Yuval Noah Harari", Genre = "History",
                    Price = 21.00m, PublishedDate = new DateTime(2011, 1, 1), Rating = 4,
                    Description = "A sweeping history of humankind, from early hunter-gatherers to the modern age of technology."
                }
            );
            db.SaveChanges();
        }
    }
}
