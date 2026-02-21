using Microsoft.AspNetCore.Mvc;
using Pandit.Models;
using Pandit.Services.Interfaces;

namespace Pandit.Controllers.Api
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductVariantsController : ControllerBase
    {
        private readonly IProductVariantService _variantService;

        public ProductVariantsController(IProductVariantService variantService)
        {
            _variantService = variantService;
        }

        // GET: api/ProductVariants/product/5
        [HttpGet("product/{productId}")]
        public async Task<ActionResult<IEnumerable<ProductVariant>>> GetByProduct(int productId)
        {
            var variants = await _variantService.GetVariantsByProductIdAsync(productId);
            return Ok(variants);
        }

        // GET: api/ProductVariants/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ProductVariant>> GetById(int id)
        {
            var variant = await _variantService.GetByIdAsync(id);
            if (variant == null) return NotFound();
            return Ok(variant);
        }

        // POST: api/ProductVariants
        [HttpPost]
        public async Task<ActionResult<ProductVariant>> Create(ProductVariant variant)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            
            await _variantService.CreateAsync(variant);
            return CreatedAtAction(nameof(GetById), new { id = variant.Id }, variant);
        }

        // PUT: api/ProductVariants/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, ProductVariant variant)
        {
            if (id != variant.Id) return BadRequest();
            if (!ModelState.IsValid) return BadRequest(ModelState);

            await _variantService.UpdateAsync(variant);
            return NoContent();
        }

        // DELETE: api/ProductVariants/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _variantService.DeleteAsync(id);
            return NoContent();
        }
    }
}
