


//using Microsoft.AspNetCore.Mvc;
//using Pandit.Services.Interfaces;
//using Pandit.Models.ViewModels;
//using Pandit.Models;

//namespace Pandit.Controllers
//{
//    [Route("Product")]
//    public class ProductController : Controller
//    {
//        private readonly IProductService _productService;

//        public ProductController(IProductService productService)
//        {
//            _productService = productService;
//        }

//        // ================================
//        // GET: /Product
//        // GET: /Product/Index
//        //// ================================
//        [HttpGet("")]
//        [HttpGet("Index")]
//        public async Task<IActionResult> Index()
//        {
//            var products = await _productService.GetAllAsync();

//            var model = products
//                .Where(p => p.IsActive)
//                .Select(p => new ProductUserVM
//                {
//                    Id = p.Id,
//                    Name = p.Name,
//                    ImageUrl = p.ImageUrl,
//                    Price = p.Price,
//                    DiscountedPrice = p.DiscountedPrice,
//                    IsOnSale = p.IsOnSale,
//                    CategoryName = p.Category?.Name ?? ""
//                })
//                .ToList();

//            return View(model); // Views/Product/Index.cshtml
//        }

//        // ================================
//        // GET: /Product/Details/10
//        // ================================
//        [HttpGet("Details/{id:int}")]
//        public async Task<IActionResult> Details(int id)
//        {
//            if (id <= 0)
//                return BadRequest();

//            var p = await _productService.GetByIdAsync(id);

//            if (p == null || !p.IsActive)
//                return NotFound();

//            var model = new ProductUserVM
//            {
//                Id = p.Id,
//                Name = p.Name,
//                Description = p.Description,
//                ImageUrl = p.ImageUrl,
//                Price = p.Price,
//                DiscountedPrice = p.DiscountedPrice,
//                IsOnSale = p.IsOnSale,
//                CategoryName = p.Category?.Name ?? "",
//                Brand = p.Brand,
//                Size = p.Size,
//                Color = p.Color
//            };

//            return View(model); // Views/Product/Details.cshtml
//        }

//        // ================================
//        // GET: /Product/Category/Men
//        // ================================
//        [HttpGet("Category/{category}")]
//        public IActionResult Category(string category)
//        {
//            ViewBag.Category = category;
//            return View("Category"); // Views/Product/Category.cshtml
//        }


//        // ================================
//        // ✅ FIXED: /Product/Category/Women
//        // ================================
//        [HttpGet("Category/{category}")]
//        public async Task<IActionResult> Category(string category)
//        {
//            if (string.IsNullOrWhiteSpace(category))
//                return NotFound();

//            var products = await _productService.GetAllAsync();

//            var model = products
//                .Where(p =>
//                    p.IsActive &&
//                    p.Category != null &&
//                    p.Category.Name.Equals(category,
//                        StringComparison.OrdinalIgnoreCase)
//                )
//                .Select(p => new ProductUserVM
//                {
//                    Id = p.Id,
//                    Name = p.Name,
//                    ImageUrl = p.ImageUrl,
//                    Price = p.Price,
//                    DiscountedPrice = p.DiscountedPrice,
//                    IsOnSale = p.IsOnSale,
//                    CategoryName = p.Category.Name
//                })
//                .ToList();

//            ViewBag.Category = category;

//            return View("Category", model);
//        }
//    }
//}

//// ================================
//// SHORT ROUTES
//// ================================
//[HttpGet("Men")]
//public IActionResult Men()
//{
//    return RedirectToAction(nameof(Category), new { category = "Men" });
//}

//[HttpGet("Women")]
//public IActionResult Women()
//{
//    return RedirectToAction(nameof(Category), new { category = "Women" });
//}

//[HttpGet("Kids")]
//public IActionResult Kids()
//{
//    return RedirectToAction(nameof(Category), new { category = "Kids" });
//}
//    }
//}





//using Microsoft.AspNetCore.Mvc;
//using Pandit.Services.Interfaces;
//using Pandit.Models.ViewModels;

//namespace Pandit.Controllers
//{
//    [Route("Product")]
//    public class ProductController : Controller
//    {
//        private readonly IProductService _productService;

//        public ProductController(IProductService productService)
//        {
//            _productService = productService;
//        }

//        // ================================
//        // GET: /Product
//        // GET: /Product/Index
//        // ================================
//        [HttpGet("")]
//        [HttpGet("Index")]
//        public async Task<IActionResult> Index()
//        {
//            var products = await _productService.GetAllAsync();

//            var model = products
//                .Where(p => p.IsActive)
//                .Select(p => new ProductUserVM
//                {
//                    Id = p.Id,
//                    Name = p.Name,
//                    ImageUrl = p.ImageUrl,
//                    Price = p.Price,
//                    DiscountedPrice = p.DiscountedPrice,
//                    IsOnSale = p.IsOnSale,
//                    CategoryName = p.Category?.Name ?? ""
//                })
//                .ToList();

//            return View(model);
//        }

//        // ================================
//        // GET: /Product/Details/10
//        // ================================
//        [HttpGet("Details/{id:int}")]
//        public async Task<IActionResult> Details(int id)
//        {
//            if (id <= 0)
//                return BadRequest();

//            var p = await _productService.GetByIdAsync(id);

//            if (p == null || !p.IsActive)
//                return NotFound();

//            var model = new ProductUserVM
//            {
//                Id = p.Id,
//                Name = p.Name,
//                Description = p.Description,
//                ImageUrl = p.ImageUrl,
//                Price = p.Price,
//                DiscountedPrice = p.DiscountedPrice,
//                IsOnSale = p.IsOnSale,
//                CategoryName = p.Category?.Name ?? "",
//                Brand = p.Brand,
//                Sizes = p.Sizes,
//                Colors = p.Colors
//            };

//            return View(model);
//        }

//        // ================================
//        // ✅ FINAL & ONLY Category ACTION
//        // GET: /Product/Category/Women
//        // ================================
//        [HttpGet("Category/{category}")]
//        public async Task<IActionResult> Category(string category)
//        {
//            if (string.IsNullOrWhiteSpace(category))
//                return NotFound();

//            var products = await _productService.GetAllAsync();

//            var model = products
//                .Where(p =>
//                    p.IsActive &&
//                    p.Category != null &&
//                    p.Category.Name.Equals(category,
//                        StringComparison.OrdinalIgnoreCase)
//                )
//                .Select(p => new ProductUserVM
//                {
//                    Id = p.Id,
//                    Name = p.Name,
//                    ImageUrl = p.ImageUrl,
//                    Price = p.Price,
//                    DiscountedPrice = p.DiscountedPrice,
//                    IsOnSale = p.IsOnSale,
//                    CategoryName = p.Category.Name
//                })
//                .ToList();

//            ViewBag.Category = category;
//            return View("Category", model);
//        }

//        // ================================
//        // SHORT ROUTES (INSIDE CONTROLLER)
//        // ================================
//        [HttpGet("Men")]
//        public IActionResult Men()
//        {
//            return RedirectToAction(nameof(Category), new { category = "Men" });
//        }

//        [HttpGet("Women")]
//        public IActionResult Women()
//        {
//            return RedirectToAction(nameof(Category), new { category = "Women" });
//        }

//        [HttpGet("Kids")]
//        public IActionResult Kids()
//        {
//            return RedirectToAction(nameof(Category), new { category = "Kids" });
//        }
//    }
//}




using Microsoft.AspNetCore.Mvc;
using Pandit.Services.Interfaces;
using Pandit.Models.ViewModels;
using Pandit.Models;

namespace Pandit.Controllers
{
    [Route("Product")]
    public class ProductController : Controller
    {
        private readonly IProductService _productService;

        public ProductController(IProductService productService)
        {
            _productService = productService;
        }

        // ================================
        // GET: /Product
        // GET: /Product/Index
        // ================================
        [HttpGet("")]
        [HttpGet("Index")]
        public async Task<IActionResult> Index()
        {
            var products = await _productService.GetAllAsync();

            var model = products
                .Where(p => p.IsActive && p.Price > 0 && (p.Category == null || p.Category.IsActive))
                .Select(p => new ProductUserVM
                {
                    Id = p.Id,
                    Name = p.Name,
                    ImageUrl = p.ImageUrl,
                    Price = p.Price,
                    DiscountedPrice = p.DiscountedPrice,
                    IsOnSale = p.IsOnSale,
                    CategoryName = p.Category?.Name ?? "",
                    StockQuantity = p.StockQuantity,
                    Variants = p.Variants?.ToList() ?? new List<ProductVariant>(),
                    Colors = (p.Variants != null && p.Variants.Any()) 
                        ? p.Variants.Select(v => v.Color).Distinct().ToList()
                        : (p.Colors ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(c => c.Trim()).ToList(),
                    Sizes = (p.Variants != null && p.Variants.Any())
                        ? p.Variants.Select(v => v.Size).Distinct().ToList()
                        : (p.Sizes ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList()
                })
                .ToList();

            return View(model);
        }

        // ================================
        // GET: /Product/Details/10
        // ================================
        [HttpGet("Details/{id:int}")]
        public async Task<IActionResult> Details(int id)
        {
            if (id <= 0)
                return BadRequest();

            var p = await _productService.GetByIdAsync(id);

            if (p == null || !p.IsActive || p.Price <= 0)
                return NotFound();

            var model = new ProductUserVM
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                ImageUrl = p.ImageUrl,
                ThumbnailUrl = p.ThumbnailUrl,
                Price = p.Price,
                DiscountedPrice = p.DiscountedPrice,
                IsOnSale = p.IsOnSale,
                CategoryName = p.Category?.Name ?? "",
                Brand = p.Brand,
                StockQuantity = p.StockQuantity,

                // ✅ ENSURE COLORS: Red, White, Blue
                Colors = string.IsNullOrWhiteSpace(p.Colors)
                    ? new List<string> { "Red", "White", "Blue" }
                    : p.Colors
                        .Split(',', StringSplitOptions.RemoveEmptyEntries)
                        .Select(c => c.Trim())
                        .Union(new[] { "Red", "White", "Blue" })
                        .Distinct()
                        .ToList(),

                // ✅ ENSURE SIZES: M, L, XL
                Sizes = string.IsNullOrWhiteSpace(p.Sizes)
                    ? new List<string> { "M", "L", "XL" }
                    : p.Sizes
                        .Split(',', StringSplitOptions.RemoveEmptyEntries)
                        .Select(s => s.Trim())
                        .Union(new[] { "M", "L", "XL" })
                        .Distinct()
                        .ToList(),

                Variants = p.Variants?.ToList() ?? new List<ProductVariant>()
            };

            return View(model);
        }

        // ================================
        // GET: /Product/Category/Women
        // ================================
        [HttpGet("Category/{category}")]
        public async Task<IActionResult> Category(string category)
        {
            if (string.IsNullOrWhiteSpace(category))
                return NotFound();

            var products = await _productService.GetAllAsync();

            var model = products
                .Where(p =>
                    p.IsActive &&
                    p.Price > 0 &&
                    p.Category != null &&
                    p.Category.IsActive &&
                    p.Category.Name.Equals(category, StringComparison.OrdinalIgnoreCase)
                )
                .Select(p => new ProductUserVM
                {
                    Id = p.Id,
                    Name = p.Name,
                    ImageUrl = p.ImageUrl,
                    Price = p.Price,
                    DiscountedPrice = p.DiscountedPrice,
                    IsOnSale = p.IsOnSale,
                    CategoryName = p.Category.Name,
                    StockQuantity = p.StockQuantity,
                    Variants = p.Variants?.ToList() ?? new List<ProductVariant>(),
                    Colors = (p.Variants != null && p.Variants.Any()) 
                        ? p.Variants.Select(v => v.Color).Distinct().ToList()
                        : (p.Colors ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(c => c.Trim()).ToList(),
                    Sizes = (p.Variants != null && p.Variants.Any())
                        ? p.Variants.Select(v => v.Size).Distinct().ToList()
                        : (p.Sizes ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList()
                })
                .ToList();

            ViewBag.Category = category;
            return View("Category", model);
        }

        // ================================
        // SHORT ROUTES
        // ================================
        [HttpGet("Men")]
        public IActionResult Men()
        {
            return RedirectToAction(nameof(Category), new { category = "Men" });
        }

        [HttpGet("Women")]
        public IActionResult Women()
        {
            return RedirectToAction(nameof(Category), new { category = "Women" });
        }

        [HttpGet("Kids")]
        public IActionResult Kids()
        {
            return RedirectToAction(nameof(Category), new { category = "Kids" });
        }
    }
}
