using Pandit.Data;
using Pandit.Models;
using Microsoft.EntityFrameworkCore;

namespace Pandit.Data
{
    public static class SeedVariants
    {
        public static async Task Seed(ApplicationDbContext context)
        {
            // Seed variants for products if none exist
            var products = await context.Products.Include(p => p.Variants).ToListAsync();

            foreach (var product in products)
            {
                if (!product.Variants.Any())
                {
                    // Add standard variants: Red, White, Blue
                    var standardVariants = new List<ProductVariant>
                    {
                        new ProductVariant
                        {
                            ProductId = product.Id,
                            Color = "Red",
                            Size = "M",
                            StockQuantity = 10,
                            ImageUrl = product.ImageUrl
                        },
                        new ProductVariant
                        {
                            ProductId = product.Id,
                            Color = "White",
                            Size = "L",
                            StockQuantity = 15,
                            ImageUrl = product.ImageUrl
                        },
                        new ProductVariant
                        {
                            ProductId = product.Id,
                            Color = "Blue",
                            Size = "XL",
                            StockQuantity = 5,
                            ImageUrl = product.ImageUrl
                        }
                    };

                    context.ProductVariants.AddRange(standardVariants);
                }
            }

            await context.SaveChangesAsync();
        }
    }
}
