



using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pandit.Controllers
{
    public class ProfileController : Controller
    {
        // GET: /Profile
        public IActionResult Index()
        {
            return RedirectToAction("Dashboard");
        }

        // GET: /Profile/Dashboard
        public IActionResult Dashboard()
        {
            return View(); // → Views/Profile/Dashboard.cshtml
        }

        // GET: /Profile/Create

        public IActionResult Create()
        {
            return View();
        }
        [HttpGet]
        public IActionResult Edit()
        {
            return View();
        }
    }
}






//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;

//namespace Pandit.Controllers
//{
//    [Authorize] // optional but recommended
//    public class ProfileController : Controller
//    {
//        // GET: /Profile
//        public IActionResult Index()
//        {
//            return View(); // Views/Profile/Index.cshtml
//        }

//        // GET: /Profile/Dashboard
//        public IActionResult Dashboard()
//        {
//            return View(); // Views/Profile/Dashboard.cshtml
//        }

//        // GET: /Profile/Create
//        public IActionResult Create()
//        {
//            return View(); // Views/Profile/Create.cshtml
//        }

//        // ✅ THIS IS WHAT YOUR URL NEEDS
//        // GET: /Profile/Edit
//        [HttpGet]
//        public IActionResult Edit()
//        {
//            return View(); // Views/Profile/Edit.cshtml
//        }
//    }
//}
