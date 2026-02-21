using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;

namespace Pandit.Areas.Admin.Controllers
{
    [Area("Admin")]
    [Route("Admin/ProductVariant")]
    [AllowAnonymous]
    //[Authorize(Roles = "Admin", AuthenticationSchemes = "Identity.Application,Bearer")] 
    public class ProductVariantController : Controller
    {
        private readonly IProductService _productService;

        public ProductVariantController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpGet]
        [Route("Index")]
        public async Task<IActionResult> Index(int productId)
        {
            var product = await _productService.GetByIdAsync(productId);
            if (product == null)
            {
                return NotFound();
            }

            ViewBag.ProductId = productId;
            ViewBag.ProductName = product.Name;
            ViewBag.ProductImage = product.ImageUrl;
            return View();
        }
    }
}
