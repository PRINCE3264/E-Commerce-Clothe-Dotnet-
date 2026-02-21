using Microsoft.AspNetCore.Mvc;

public class OrdersController : Controller
{
    public IActionResult Index()
    {
        return RedirectToAction("MyOrders");
    }

    public IActionResult MyOrders()
    {
        return View();
    }

    public IActionResult Details(int id)
    {
        ViewBag.OrderId = id;
        return View();
    }
}
