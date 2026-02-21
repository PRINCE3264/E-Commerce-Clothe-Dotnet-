using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pandit.Controllers
{

    public class CartController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
