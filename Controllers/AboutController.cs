using Microsoft.AspNetCore.Mvc;

namespace Pandit.Controllers
{
    public class AboutController : Controller
    {
        // GET: /about
        public IActionResult Index()
        {
            return View();
        }

        // GET: /about/company
        public IActionResult Company()
        {
            ViewData["Title"] = "About Our Company";
            ViewData["Message"] = "Learn more about our mission and vision.";
            return View();
        }

        // GET: /about/team
        public IActionResult Team()
        {
            ViewData["Title"] = "Our Team";
            ViewData["Message"] = "Meet our dedicated team members.";
            return View();
        }

        // GET: /about/mission
        public IActionResult Mission()
        {
            ViewData["Title"] = "Our Mission";
            ViewData["Message"] = "Our commitment to excellence.";
            return View();
        }

        // GET: /about/contact
        public IActionResult Contact()
        {
            ViewData["Title"] = "Contact Us";
            ViewData["Message"] = "Get in touch with us.";
            return View();
        }
    }
}