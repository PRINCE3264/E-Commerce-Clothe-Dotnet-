//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;
//using Pandit.Services.Interfaces;
//using System.Security.Claims;

//namespace Pandit.Controllers
//{

//    [Authorize]
//    public class CheckoutController : Controller
//    {
//        private readonly ICheckoutService _service;

//        public CheckoutController(ICheckoutService service)
//        {
//            _service = service;
//        }

//        public IActionResult Index() => View();

//        [HttpPost]
//        public async Task<IActionResult> Index(CheckoutVM vm)
//        {
//            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//            await _service.SaveAddressAsync(userId, vm.ShippingAddress);
//            return RedirectToAction("Create", "Orders");
//        }
//    }

//}


using Microsoft.AspNetCore.Mvc;

namespace Pandit.Controllers
{
    public class CheckoutController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
