using Microsoft.AspNetCore.Mvc;

namespace YourNamespace.Controllers
{
    /// <summary>
    /// Serves the Login and Signup pages. Authentication itself runs in the browser
    /// (wwwroot/js/bookshelf.js) and stores accounts and the session in localStorage.
    /// </summary>
    public class AccountController : Controller
    {
        public IActionResult Login() => View();

        public IActionResult Signup() => View();
    }
}
