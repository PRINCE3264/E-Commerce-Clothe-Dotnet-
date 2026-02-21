

using Microsoft.AspNetCore.Mvc;
using Pandit.Models;
using Pandit.Models.ViewModels;
using Pandit.Services.Interfaces;

namespace Pandit.Controllers.Api
{
    [ApiController]
    [Route("api/public/products")]
    public class PublicProductsApiController : ControllerBase
    {
        private readonly IProductService _productService;

        public PublicProductsApiController(IProductService productService)
        {
            _productService = productService;
        }

        // =====================================================
        // GET ALL PRODUCTS (PUBLIC)
        // GET: /api/public/products
        // =====================================================
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var products = await _productService.GetAllAsync();

            var result = products
                .Where(p => p.IsActive && p.Price > 0 && (p.Category == null || p.Category.IsActive))
                .OrderByDescending(p => p.Id)
                .Select(p => MapProduct(p))
                .ToList();

            return Ok(result);
        }

        // =====================================================
        // GET PRODUCTS BY CATEGORY ID
        // GET: /api/public/products/category/id/3
        // =====================================================
        [HttpGet("category/id/{categoryId:int}")]
        public async Task<IActionResult> GetByCategoryId(int categoryId)
        {
            var products = await _productService.GetAllAsync();

            var result = products
                .Where(p => p.IsActive && p.Price > 0 && p.CategoryId == categoryId && (p.Category == null || p.Category.IsActive))
                .OrderByDescending(p => p.Id)
                .Select(p => MapProduct(p))
                .ToList();

            return Ok(result);
        }

        // =====================================================
        // GET PRODUCTS BY CATEGORY NAME (SEO FRIENDLY)
        // GET: /api/public/products/category/name/Women
        // =====================================================
        [HttpGet("category/name/{categoryName}")]
        public async Task<IActionResult> GetByCategoryName(string categoryName)
        {
            if (string.IsNullOrWhiteSpace(categoryName))
                return BadRequest("Category name is required");

            var normalized = categoryName.Trim().ToLower();

            var products = await _productService.GetAllAsync();

            var result = products
                .Where(p =>
                    p.IsActive &&
                    p.Price > 0 &&
                    p.Category != null &&
                    p.Category.IsActive &&
                    p.Category.Name.ToLower() == normalized
                )
                .OrderByDescending(p => p.Id)
                .Select(p => MapProduct(p))
                .ToList();

            return Ok(result);
        }

        // =====================================================
        // GET PRODUCT BY ID
        // GET: /api/public/products/10
        // =====================================================
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var product = await _productService.GetByIdAsync(id);

            if (product == null || !product.IsActive || product.Price <= 0)
                return NotFound();

            return Ok(MapProduct(product));
        }


        

        // =====================================================
        // PRODUCT MAPPER (SAFE & UI READY)
        // =====================================================
        private static object MapProduct(Product p)
        {
            return new
            {
                p.Id,
                p.Name,
                p.Description,
                p.ImageUrl,
                p.Price,
                p.DiscountedPrice,
                p.IsOnSale,
                p.Brand,
                p.StockQuantity,
                InStock = p.StockQuantity > 0,

                CategoryId = p.CategoryId,
                CategoryName = p.Category?.Name ?? "",

                // Compute Colors
                Colors = (p.Variants != null && p.Variants.Any())
                    ? p.Variants.Select(v => v.Color).Where(c => !string.IsNullOrEmpty(c)).Distinct().ToList()
                    : (p.Colors ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(c => c.Trim()).ToList(),

                // Compute Sizes
                Sizes = (p.Variants != null && p.Variants.Any())
                    ? p.Variants.Select(v => v.Size).Where(s => !string.IsNullOrEmpty(s)).Distinct().ToList()
                    : (p.Sizes ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList(),

                Variants = p.Variants.Select(v => new
                {
                    v.Id,
                    v.Color,
                    v.Size,
                    v.StockQuantity,
                    v.PriceOverride,
                    v.ImageUrl
                }).ToList()
            };
        }
    }
}
