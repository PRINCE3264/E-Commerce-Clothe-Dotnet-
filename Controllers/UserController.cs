using Microsoft.AspNetCore.Mvc;

namespace Pandit.Controllers
{
    public class UserController : Controller
    {
        // ================= LOGIN PAGE =================
        [HttpGet]
        public IActionResult Login()
        {
            return View();
        }

        // ================= REGISTER PAGE =================
        [HttpGet]
        public IActionResult Register()
        {
            return View();
        }

        // ================= LOGOUT PAGE REDIRECT =================
        [HttpGet]
        public IActionResult Logout()
        {
            return RedirectToAction("Login");
        }
    }
}
