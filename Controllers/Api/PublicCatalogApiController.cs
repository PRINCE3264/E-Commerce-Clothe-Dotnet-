using Microsoft.AspNetCore.Mvc;
using Pandit.Repository.Interfaces;

namespace Pandit.Controllers.Api
{
    [ApiController]
    [Route("api/public")]
    public class PublicCatalogApiController : ControllerBase
    {
        private readonly ICategoryRepository _categoryRepo;

        public PublicCatalogApiController(ICategoryRepository categoryRepo)
        {
            _categoryRepo = categoryRepo;
        }

        // ============================
        // GET: api/public/categories
        // ============================
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _categoryRepo.GetAllAsync();

            var result = categories
                .Where(c => c.IsActive)
                .Select(c => new
                {
                    c.Id,
                    c.Name,
                    c.Slug
                });

            return Ok(result);
        }

        // ============================
        // GET: api/public/products/by-category/men
        // ============================
        [HttpGet("products/by-category/{slug}")]
        public async Task<IActionResult> GetProductsByCategory(string slug)
        {
            var categories = await _categoryRepo.GetAllAsync();

            var category = categories.FirstOrDefault(c =>
                c.Slug == slug && c.IsActive);

            if (category == null)
                return NotFound();

            var products = category.Products
                .Where(p => p.IsActive && p.Price > 0 && (p.Category == null || p.Category.IsActive))
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.ImageUrl,
                    p.Price,
                    p.DiscountedPrice
                });

            return Ok(products);
        }
    }
}


