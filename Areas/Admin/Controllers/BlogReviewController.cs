using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pandit.Areas.Admin.Controllers;

[Area("Admin")]
[Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application," + JwtBearerDefaults.AuthenticationScheme)]
public class BlogReviewController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
