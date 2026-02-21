using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pandit.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Route("Admin/Users")]
    [Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application")]
    public class UserController : Controller
    {
        [HttpGet]
        [Route("")]
        [Route("Index")]
        [Route("/Admin/User")]
        [Route("/Admin/User/Index")]
        public IActionResult Index()
        {
            return View();
        }
    }
}
