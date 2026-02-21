using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pandit.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Route("Admin/Products")]
    [Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application")]
    public class ProductController : Controller
    {
        [HttpGet]
        [Route("")]
        [Route("Index")]
        [Route("/Admin/Product")]
        [Route("/Admin/Product/Index")]
        public IActionResult Index()
        {
            return View();
        }
    }
}
