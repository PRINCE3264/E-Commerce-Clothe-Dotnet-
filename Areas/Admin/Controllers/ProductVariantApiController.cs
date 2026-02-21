using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;

namespace Pandit.Areas.Admin.Controllers
{
    [ApiController]
    [Route("api/admin/variants")]
    [Authorize(Roles = "Admin")]
    public class ProductVariantApiController : ControllerBase
    {
        private readonly IProductVariantService _variantService;
        private readonly IProductService _productService;
        private readonly IWebHostEnvironment _env;

        public ProductVariantApiController(IProductVariantService variantService, IProductService productService, IWebHostEnvironment env)
        {
            _variantService = variantService;
            _productService = productService;
            _env = env;
        }

        private async Task UpdateProductStock(int productId)
        {
            var product = await _productService.GetByIdAsync(productId);
            if (product != null && product.Variants != null)
            {
                product.StockQuantity = product.Variants.Sum(v => v.StockQuantity);
                await _productService.UpdateAsync(product);
            }
        }

        // GET: api/admin/variants/product/5
        [HttpGet("product/{productId}")]
        public async Task<IActionResult> GetByProduct(int productId)
        {
            try
            {
                var variants = await _variantService.GetVariantsByProductIdAsync(productId);
                return Ok(variants);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message, details = ex.ToString() });
            }
        }

        // GET: api/admin/variants/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var variant = await _variantService.GetByIdAsync(id);
            if (variant == null) return NotFound();
            return Ok(variant);
        }

        // POST: api/admin/variants
        [HttpPost]
        public async Task<IActionResult> Create([FromForm] ProductVariantCreateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            
            try
            {
                string imageUrl = "/images/products/default.png";
                if (dto.Image != null && dto.Image.Length > 0)
                {
                    imageUrl = await SaveImage(dto.Image);
                }
                else if (!string.IsNullOrWhiteSpace(dto.ImageUrl))
                {
                    imageUrl = dto.ImageUrl;
                }

                var variant = new ProductVariant
                {
                    ProductId = dto.ProductId,
                    Color = dto.Color,
                    Size = dto.Size,
                    StockQuantity = dto.StockQuantity,
                    PriceOverride = dto.PriceOverride,
                    ImageUrl = imageUrl
                };

                await _variantService.CreateAsync(variant);
                await UpdateProductStock(variant.ProductId); // Sync Total Stock
                return CreatedAtAction(nameof(GetById), new { id = variant.Id }, variant);
            }
            catch (Exception ex)
            {
                var message = ex.InnerException != null ? ex.InnerException.Message : ex.Message;
                return BadRequest(new { error = message, details = ex.ToString() });
            }
        }

        // PUT: api/admin/variants/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromForm] ProductVariantCreateDto dto)
        {
            if (id != dto.Id) return BadRequest("ID mismatch");

            try
            {
                var existingVariant = await _variantService.GetByIdAsync(id);
                if (existingVariant == null) return NotFound("Variant not found");

                if (dto.Image != null && dto.Image.Length > 0)
                {
                    existingVariant.ImageUrl = await SaveImage(dto.Image);
                }
                else if (!string.IsNullOrWhiteSpace(dto.ImageUrl))
                {
                    existingVariant.ImageUrl = dto.ImageUrl;
                }

                existingVariant.Color = dto.Color;
                existingVariant.Size = dto.Size;
                existingVariant.StockQuantity = dto.StockQuantity;
                existingVariant.PriceOverride = dto.PriceOverride;
                
                // Do not update ProductId technically, or ensure it's same

                await _variantService.UpdateAsync(existingVariant);
                await UpdateProductStock(existingVariant.ProductId); // Sync Total Stock
                return Ok(existingVariant);
            }
            catch (Exception ex)
            {
                var message = ex.InnerException != null ? ex.InnerException.Message : ex.Message;
                return BadRequest(new { error = message, details = ex.ToString() });
            }
        }

        // DELETE: api/admin/variants/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var variant = await _variantService.GetByIdAsync(id);
            if (variant == null) return NotFound();

            var productId = variant.ProductId;
            await _variantService.DeleteAsync(id);
            await UpdateProductStock(productId); // Sync Total Stock
            return Ok(new { message = "Variant deleted successfully" });
        }

        private async Task<string> SaveImage(IFormFile image)
        {
            var folder = Path.Combine(_env.WebRootPath, "images", "variants");
            Directory.CreateDirectory(folder);

            var fileName = Guid.NewGuid() + Path.GetExtension(image.FileName);
            var path = Path.Combine(folder, fileName);

            using var stream = new FileStream(path, FileMode.Create);
            await image.CopyToAsync(stream);

            return "/images/variants/" + fileName;
        }
    }
}
