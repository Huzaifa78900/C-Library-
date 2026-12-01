# Bookshelf - VP Lab 13 (professional version)

## Setup
1. Replace `YourNamespace` with your project's namespace in every file.
2. Copy the folders over your project (Models, Data, Helpers, Controllers, Views, wwwroot, Program.cs).
3. Because `Book` has new columns (Genre, Rating, Description) the database must be rebuilt:
   - Delete the old `Migrations` folder and `BooksDb.db`.
   - Package Manager Console:
        Add-Migration InitialCreate
        Update-Database      (optional - the app also runs Migrate() on startup)
4. Press F5. The 8 sample books are added automatically the first time the app starts.
5. You land on the Sign in page. Click "Try the demo account", or create your own account.
   Demo login: demo@bookshelf.com / Demo@123

## Notes
- Accounts, the session, theme, view mode and favourites are all kept in the browser's localStorage.
  This is fine for a lab demo but is NOT secure; production apps should use ASP.NET Core Identity.
- Bootstrap, icons, jQuery and fonts load from CDNs, so an internet connection is needed.
