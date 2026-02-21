using Microsoft.AspNetCore.Mvc;

namespace Pandit.Controllers;

public class BlogController : Controller
{
    public IActionResult Index()
    {
        return View();
    }

    public IActionResult Details(int id)
    {
        ViewBag.BlogId = id;
        return View();
    }
}
