

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pandit.Data;
using Pandit.Models;
using Pandit.Models.DTOs;
using Pandit.Services.Interfaces;
using System.Text.RegularExpressions;

namespace Pandit.Controllers.Api
{
    [ApiController]
    [Route("api/products")]
    [Authorize(Roles = "Admin")]
    public class ProductApiController : ControllerBase
    {
        private readonly IProductService _productService;
        private readonly IWebHostEnvironment _env;
        private readonly ApplicationDbContext _context;

        public ProductApiController(IProductService productService, IWebHostEnvironment env, ApplicationDbContext context)
        {
            _productService = productService;
            _env = env;
            _context = context;
        }

        // =========================
        // GET: api/products
        // =========================
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var products = await _productService.GetAllAsync();

            var result = products.Select(p => new ProductResponseDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                DiscountedPrice = p.DiscountedPrice,
                StockQuantity = p.StockQuantity,
                IsOnSale = p.IsOnSale,
                IsActive = p.IsActive,
                Brand = p.Brand,
                Material = p.Material,
                ImageUrl = p.ImageUrl,
                ThumbnailUrl = p.ThumbnailUrl,
                CategoryId = p.CategoryId,
                CategoryName = p.Category?.Name,
                Sizes = (p.Variants != null && p.Variants.Any())
                    ? p.Variants.Select(v => v.Size).Where(s => !string.IsNullOrEmpty(s)).Distinct().ToList()
                    : (p.Sizes ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList(),
                Colors = (p.Variants != null && p.Variants.Any())
                    ? p.Variants.Select(v => v.Color).Where(c => !string.IsNullOrEmpty(c)).Distinct().ToList()
                    : (p.Colors ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).Select(c => c.Trim()).ToList()
            }).ToList();

            return Ok(result);
        }

        // =========================
        // GET: api/products/{id}
        // =========================
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var p = await _productService.GetByIdAsync(id);
            if (p == null)
                return NotFound("Product not found");

            return Ok(new ProductResponseDto
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                DiscountedPrice = p.DiscountedPrice,
                StockQuantity = p.StockQuantity,
                IsOnSale = p.IsOnSale,
                IsActive = p.IsActive,
                Brand = p.Brand,
                Material = p.Material,
                ImageUrl = p.ImageUrl,
                ThumbnailUrl = p.ThumbnailUrl,
                CategoryId = p.CategoryId,
                CategoryName = p.Category?.Name,
                Sizes = (p.Sizes ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).ToList(),
                Colors = (p.Colors ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries).ToList(),
                Variants = p.Variants?.Select(v => new ProductVariantDto
                {
                    Id = v.Id,
                    Color = v.Color,
                    Size = v.Size,
                    StockQuantity = v.StockQuantity,
                    PriceOverride = v.PriceOverride,
                    ImageUrl = v.ImageUrl
                }).ToList() ?? new List<ProductVariantDto>()
            });
        }


       

        // =========================
        // POST: api/products
        // =========================
        [HttpPost]
        public async Task<IActionResult> Create([FromForm] ProductApiDto model)
        {
            string imageUrl = "/images/products/default.png";
            string thumbnailUrl = "/images/products/default.png";

            if (model.Image != null && model.Image.Length > 0)
            {
                imageUrl = await SaveImage(model.Image);
                thumbnailUrl = imageUrl;
            }
            else if (!string.IsNullOrWhiteSpace(model.ImageUrl))
            {
                imageUrl = model.ImageUrl;
                thumbnailUrl = model.ImageUrl;
            }

            var product = new Product
            {
                Name = model.Name,
                Slug = GenerateSlug(model.Name),

                // 🔥 SEO FIX (NO NULLS)
                MetaTitle = GenerateMetaTitle(model.Name),
                MetaDescription = GenerateMetaDescription(model.Description, model.Name),

                Description = model.Description,
                SKU = model.SKU ?? string.Empty,
                Price = model.Price,
                DiscountedPrice = model.DiscountedPrice,
                StockQuantity = model.StockQuantity,

                Sizes = string.Join(",", model.Sizes ?? new()),
                Colors = string.Join(",", model.Colors ?? new()),

                Brand = model.Brand,
                Material = model.Material,
                IsActive = model.IsActive,
                IsOnSale = model.IsOnSale,
                CategoryId = model.CategoryId,

                ImageUrl = imageUrl,
                ThumbnailUrl = thumbnailUrl,
                
                // Map Variants
                Variants = model.Variants?.Select(v => new ProductVariant
                {
                    Color = v.Color,
                    Size = v.Size,
                    StockQuantity = v.StockQuantity,
                    PriceOverride = v.PriceOverride,
                    ImageUrl = v.ImageUrl
                }).ToList() ?? new List<ProductVariant>()
            };

            // Calculate initial stock from variants if provided
            if (product.Variants != null && product.Variants.Any())
            {
                product.StockQuantity = product.Variants.Sum(v => v.StockQuantity);
            }
            else
            {
                product.StockQuantity = model.StockQuantity;
            }

            await _productService.CreateAsync(product);
            return Ok("Product created successfully");
        }

        // =========================
        // PUT: api/products/{id}
        // =========================
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromForm] ProductApiDto model)
        {
            var product = await _productService.GetByIdAsync(id);
            if (product == null)
                return NotFound("Product not found");

            if (model.Image != null && model.Image.Length > 0)
            {
                var img = await SaveImage(model.Image);
                product.ImageUrl = img;
                product.ThumbnailUrl = img;
            }
            else if (!string.IsNullOrWhiteSpace(model.ImageUrl))
            {
                product.ImageUrl = model.ImageUrl;
                product.ThumbnailUrl = model.ImageUrl;
            }

            product.Name = model.Name;
            product.Slug = GenerateSlug(model.Name);
            product.MetaTitle = GenerateMetaTitle(model.Name);
            product.MetaDescription = GenerateMetaDescription(model.Description, model.Name);

            product.Description = model.Description;
            
            // Only update SKU if provided
            if (!string.IsNullOrWhiteSpace(model.SKU))
            {
                product.SKU = model.SKU;
            }
            product.Price = model.Price;
            product.DiscountedPrice = model.DiscountedPrice;
            product.StockQuantity = model.StockQuantity;
            product.Sizes = string.Join(",", model.Sizes ?? new());
            product.Colors = string.Join(",", model.Colors ?? new());
            product.Brand = model.Brand;
            product.Material = model.Material;
            product.IsActive = model.IsActive;
            product.IsOnSale = model.IsOnSale;
            product.CategoryId = model.CategoryId;

            // Update Variants: Synchronize only if variants are provided in the request
            // This prevents accidental deletion of all variants if the modal fails to send them
            if (model.Variants != null && model.Variants.Any())
            {
                var updatedVariants = new List<ProductVariant>();
                foreach (var vDto in model.Variants)
                {
                    // Try to find existing variant to update (by ID or color/size)
                    ProductVariant? existingV = null; 
                    if (vDto.Id > 0)
                    {
                        existingV = product.Variants.FirstOrDefault(v => v.Id == vDto.Id);
                    }
                    
                    if (existingV == null)
                    {
                        existingV = product.Variants.FirstOrDefault(v => 
                            v.Color.Equals(vDto.Color, StringComparison.OrdinalIgnoreCase) && 
                            v.Size.Equals(vDto.Size, StringComparison.OrdinalIgnoreCase));
                    }

                    if (existingV != null)
                    {
                        // Update existing
                        existingV.StockQuantity = vDto.StockQuantity;
                        existingV.PriceOverride = vDto.PriceOverride;
                        existingV.ImageUrl = vDto.ImageUrl;
                        updatedVariants.Add(existingV);
                    }
                    else
                    {
                        // Add new
                        var newV = new ProductVariant
                        {
                            ProductId = product.Id,
                            Color = vDto.Color,
                            Size = vDto.Size,
                            StockQuantity = vDto.StockQuantity,
                            PriceOverride = vDto.PriceOverride,
                            ImageUrl = vDto.ImageUrl
                        };
                        updatedVariants.Add(newV);
                    }
                }

                // Find variants that were removed in the UI
                var existingVariants = product.Variants.ToList();
                var variantsToRemove = existingVariants.Where(v => !updatedVariants.Contains(v)).ToList();
                
                if (variantsToRemove.Any())
                {
                    // Explicitly remove from the database context
                    _context.ProductVariants.RemoveRange(variantsToRemove);
                }

                // Add or update items in the product collection
                foreach (var v in updatedVariants)
                {
                    if (!product.Variants.Contains(v))
                    {
                        product.Variants.Add(v);
                    }
                }

                // Calculate total stock from variants
                product.StockQuantity = updatedVariants.Sum(v => v.StockQuantity);
            }
            else
            {
                // No variants provided in request - PROTECT existing data.
                // We do NOT clear the variants here to prevent accidental data loss.
                if (product.Variants != null && product.Variants.Any())
                {
                    // Preserve existing stock total from variants
                    product.StockQuantity = product.Variants.Sum(v => v.StockQuantity);
                }
                else
                {
                    // No variants exist anyway, use the base stock quantity from form
                    product.StockQuantity = model.StockQuantity;
                }
            }

            await _productService.UpdateAsync(product);
            return Ok("Product updated successfully");
        }

        // =========================
        // DELETE: api/products/{id}
        // =========================
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _productService.DeleteAsync(id);
            return Ok("Product deleted permanently");
        }

        // =========================
        // IMAGE SAVE
        // =========================
        private async Task<string> SaveImage(IFormFile image)
        {
            var folder = Path.Combine(_env.WebRootPath, "images", "products");
            Directory.CreateDirectory(folder);

            var fileName = Guid.NewGuid() + Path.GetExtension(image.FileName);
            var path = Path.Combine(folder, fileName);

            using var stream = new FileStream(path, FileMode.Create);
            await image.CopyToAsync(stream);

            return "/images/products/" + fileName;
        }

        // =========================
        // SLUG
        // =========================
        private static string GenerateSlug(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return Guid.NewGuid().ToString();

            text = text.ToLower().Trim();
            text = Regex.Replace(text, @"[^a-z0-9\s-]", "");
            text = Regex.Replace(text, @"\s+", "-");
            return text;
        }

        // =========================
        // SEO HELPERS
        // =========================
        private static string GenerateMetaTitle(string name)
        {
            return string.IsNullOrWhiteSpace(name)
                ? "Product"
                : name.Length > 200 ? name[..200] : name;
        }

        private static string GenerateMetaDescription(string description, string name)
        {
            if (!string.IsNullOrWhiteSpace(description))
                return description.Length > 500 ? description[..500] : description;

            return $"Buy {name} online at best price.";
        }
    }
}



